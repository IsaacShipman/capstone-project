# app/api/routes/team_data.py
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from collections import defaultdict
from datetime import datetime
import csv
import io
from app.api.dependancies import get_db
from app.models.team_data import TeamData
from app.models.race import Race
from app.models.team import Team
from app.schemas.team_data import TeamDataCreate, TeamDataUpdate, TeamData as TeamDataSchema

router = APIRouter()

async def send_success_notification(message):
    """
    Send a success notification to the frontend via WebSocket
    """
    try:
        from app.main import manager
        
        active_connections = len(manager.active_connections)
        if active_connections == 0:
            print("Warning: No active WebSocket connections to send notifications to")
        
        notification = {
            "type": "success",
            "message": message
        }
        
        print(f"Sending success notification: {notification}")
        await manager.send_json(notification)
        print("Success notification sent")
    except Exception as e:
        print(f"Error sending notification: {str(e)}")

async def send_error_notification(message):

    try:
        from app.main import manager
        
        active_connections = len(manager.active_connections)
        if active_connections == 0:
            print("Warning: No active WebSocket connections to send notifications to")
        
        notification = {
            "type": "error",
            "message": message
        }
        
        print(f"Sending error notification: {notification}")
        await manager.send_json(notification)
        print("Error notification sent")
    except Exception as e:
        print(f"Error sending notification: {str(e)}")

@router.post("/csv/{team_id}/{race_id}", status_code=status.HTTP_201_CREATED)
async def upload_csv_data(
    team_id: int, 
    race_id: int, 
    file: UploadFile = File(...), 
    db: Session = Depends(get_db)
):
    try:
        race = db.query(Race).filter(Race.id == race_id).first()
        if not race:
            error_msg = f"Race with ID {race_id} not found"
            await send_error_notification(error_msg)
            raise HTTPException(status_code=404, detail=error_msg)
        
        team = db.query(Team).filter(Team.id == team_id).first()
        if not team:
            error_msg = f"Team with ID {team_id} not found"
            await send_error_notification(error_msg)
            raise HTTPException(status_code=404, detail=error_msg)
        
        # Delete existing data for the team/race combination
        try:
            db.query(TeamData).filter(
                TeamData.team_id == team_id,
                TeamData.race_id == race_id
            ).delete(synchronize_session=False)
            db.commit()
        except Exception as e:
            error_msg = f"Error deleting existing data: {str(e)}"
            await send_error_notification(error_msg)
            raise HTTPException(status_code=500, detail=error_msg)
        
        # Process CSV file
        content = await file.read()
        csv_file = io.StringIO(content.decode('utf-8'))

        # Print the first line of the CSV for debugging
        csv_file_copy = io.StringIO(content.decode('utf-8'))
        first_line = csv_file_copy.readline().strip()
        print(f"First line of CSV: '{first_line}'")

        # Parse CSV
        csv_reader = csv.DictReader(csv_file)
        required_headers = ["time", "voltage", "current", "energy"]  # Required headers

        # Normalize headers to lowercase
        headers = [header.lower().strip() for header in csv_reader.fieldnames] if csv_reader.fieldnames else []

        # Validate headers
        if not headers or not all(header in headers for header in required_headers):
            error_msg = f"CSV must contain all required columns: {', '.join(required_headers)}"
            await send_error_notification(error_msg)
            raise HTTPException(status_code=400, detail=error_msg)
        
        # Process each row in the CSV
        team_data_objects = []
        new_records = 0
        error_records = 0
        
        for row in csv_reader:
            # Normalize row keys to lowercase
            row = {key.lower().strip(): value for key, value in row.items()}
            try:
                # Parse time as milliseconds
                try:
                    time_ms = int(row["time"])
                except ValueError:
                    error_msg = f"Invalid time format: {row['time']}. Expected milliseconds as integer."
                    await send_error_notification(error_msg)
                    raise HTTPException(status_code=400, detail=error_msg)
                
                # Create team data object
                voltage = float(row["voltage"])
                current = float(row["current"])
                team_data_obj = TeamData(
                    team_id=team_id,
                    race_id=race_id,
                    time=time_ms,
                    voltage=voltage,
                    current=current,
                    # Calculate power as V*I
                    power=voltage * current,
                    # Read energy directly from CSV
                    energy=float(row["energy"])
                )
                
                team_data_objects.append(team_data_obj)
                new_records += 1
                
            except (ValueError, KeyError) as e:
                error_records += 1
                continue
        
        # Bulk save all objects
        if team_data_objects:
            db.bulk_save_objects(team_data_objects)
            db.commit()
        
        # Send success notification
        team_name = team.name if hasattr(team, 'name') else f"Team {team_id}"
        race_name = race.name if hasattr(race, 'name') else f"Race {race_id}"
        success_message = f"Data for {team_name} in {race_name} uploaded successfully: {new_records} records processed with {error_records} errors"
        await send_success_notification(success_message)
        
        return {
            "message": "CSV processed successfully",
            "new_records": new_records,
            "error_records": error_records
        }
    
    except HTTPException as he:
        # HTTPExceptions are already handled with notifications above
        raise he
    except Exception as e:
        error_msg = f"Error processing CSV file: {str(e)}"
        await send_error_notification(error_msg)
        raise HTTPException(status_code=500, detail=error_msg)
    


# Get aggregated team data
@router.get("/aggregate", response_model=dict)
def aggregate_team_data(
    race_id: Optional[int] = None,
    team_id: Optional[int] = None,
    start_time: Optional[datetime] = None,
    end_time: Optional[datetime] = None,
    db: Session = Depends(get_db)
):
    """Get statistical aggregations of team data with optional filters."""
    query = db.query(
        func.avg(TeamData.voltage).label("avg_voltage"),
        func.avg(TeamData.current).label("avg_current"),
        func.avg(TeamData.power).label("avg_power"),
        func.min(TeamData.voltage).label("min_voltage"),
        func.max(TeamData.voltage).label("max_voltage"),
        func.min(TeamData.current).label("min_current"),
        func.max(TeamData.current).label("max_current"),
        func.min(TeamData.power).label("min_power"),
        func.max(TeamData.power).label("max_power"),
        func.count(TeamData.id).label("total_records")
    )
    
    if race_id:
        query = query.filter(TeamData.race_id == race_id)
    if team_id:
        query = query.filter(TeamData.team_id == team_id)
    if start_time:
        query = query.filter(TeamData.time >= start_time)
    if end_time:
        query = query.filter(TeamData.time <= end_time)
    
    result = query.first()
    
    # Handle case where no data is found
    if not result or result.total_records == 0:
        return {
            "avg_voltage": None,
            "avg_current": None,
            "avg_power": None,
            "min_voltage": None,
            "max_voltage": None,
            "min_current": None,
            "max_current": None,
            "min_power": None,
            "max_power": None,
            "total_records": 0
        }
    
    return {
        "avg_voltage": float(result.avg_voltage) if result.avg_voltage else None,
        "avg_current": float(result.avg_current) if result.avg_current else None,
        "avg_power": float(result.avg_power) if result.avg_power else None,
        "min_voltage": float(result.min_voltage) if result.min_voltage else None,
        "max_voltage": float(result.max_voltage) if result.max_voltage else None,
        "min_current": float(result.min_current) if result.min_current else None,
        "max_current": float(result.max_current) if result.max_current else None,
        "min_power": float(result.min_power) if result.min_power else None,
        "max_power": float(result.max_power) if result.max_power else None,
        "total_records": result.total_records
    }

# Get all data for specific race
@router.get("/race/{race_id}/data", response_model=dict)
def get_race_data(
    race_id: int,
    db: Session = Depends(get_db)
):
    """Get all data for a specific race."""
    race_data = db.query(TeamData).filter(TeamData.race_id == race_id).all()

    if not race_data:
        raise HTTPException(status_code=404, detail="No data found for this race")
    
    data_by_team = defaultdict(list)
    for record in race_data:
        data_by_team[record.team_id].append(TeamDataSchema.from_orm(record).dict())
    return data_by_team

# Get all data for specific team
@router.get("/team/{team_id}/data", response_model=dict)
def get_team_data(
    team_id: int,
    db: Session = Depends(get_db)
):
    """Get all data for a specific team."""
    team_data = db.query(TeamData).filter(TeamData.team_id == team_id).all()
    
    if not team_data:
        raise HTTPException(status_code=404, detail="No data found for this team")
    
    data_by_race = defaultdict(list)
    for record in team_data:
        data_by_race[record.race_id].append(TeamDataSchema.from_orm(record).dict())
    return data_by_race

# Update the get_complete_team_data function to handle millisecond timestamps
@router.get("/{team_id}/{race_id}/data", response_model=dict)
def get_complete_team_data(
    team_id: int,
    race_id: int,
    db: Session = Depends(get_db)
):
    """Get all data (times, voltages, currents, powers, energies) for a specific team/race combination."""
    # First check if data exists for this combination
    data_count = db.query(func.count(TeamData.id)).filter(
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).scalar()
    
    if data_count == 0:
        raise HTTPException(
            status_code=404, 
            detail=f"No data found for team_id={team_id}, race_id={race_id}"
        )
    
    # Get all data in one query to improve performance
    results = db.query(
        TeamData.time,
        TeamData.voltage,
        TeamData.current,
        TeamData.power,
        TeamData.energy
    ).filter(
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).order_by(TeamData.time).all()
    
    # Format the data - times are now milliseconds, not datetime objects
    times = [result[0] for result in results]  # Already integers, no need for conversion
    voltages = [float(result[1]) for result in results]
    currents = [float(result[2]) for result in results]
    powers = [float(result[3]) for result in results]
    energies = [float(result[4]) for result in results]
    
    return {
        "times": times,
        "voltages": voltages,
        "currents": currents,
        "powers": powers,
        "energies": energies,
        "count": len(results)
    }

# Update the get_times function to handle millisecond timestamps
@router.get("/{team_id}/{race_id}/time", response_model=List[int])
def get_times(
    team_id: int,
    race_id: int,
    db: Session = Depends(get_db)
):
    """Get all time values in milliseconds for a specific team/race combination."""
    times = db.query(TeamData.time).filter(
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).order_by(TeamData.time).all()
    
    if not times:
        raise HTTPException(
            status_code=404, 
            detail=f"No data found for team_id={team_id}, race_id={race_id}"
        )
    
    return [time[0] for time in times]  # Already integers, no conversion needed


@router.get("/{team_id}/{race_id}/voltage", response_model=List[float])
def get_voltages(
    team_id: int,
    race_id: int,
    db: Session = Depends(get_db)
):
    """Get all voltage values for a specific team/race combination."""
    voltages = db.query(TeamData.voltage).filter(
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).order_by(TeamData.time).all()
    
    if not voltages:
        raise HTTPException(
            status_code=404, 
            detail=f"No data found for team_id={team_id}, race_id={race_id}"
        )
    
    return [float(voltage[0]) for voltage in voltages]


@router.get("/{team_id}/{race_id}/current", response_model=List[float])
def get_currents(
    team_id: int,
    race_id: int,
    db: Session = Depends(get_db)
):
    """Get all current values for a specific team/race combination."""
    currents = db.query(TeamData.current).filter(
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).order_by(TeamData.time).all()
    
    if not currents:
        raise HTTPException(
            status_code=404, 
            detail=f"No data found for team_id={team_id}, race_id={race_id}"
        )
    
    return [float(current[0]) for current in currents]


@router.get("/{team_id}/{race_id}/power", response_model=List[float])
def get_powers(
    team_id: int,
    race_id: int,
    db: Session = Depends(get_db)
):
    """Get all power values for a specific team/race combination."""
    powers = db.query(TeamData.power).filter(
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).order_by(TeamData.time).all()
    
    if not powers:
        raise HTTPException(
            status_code=404, 
            detail=f"No data found for team_id={team_id}, race_id={race_id}"
        )
    
    return [float(power[0]) for power in powers]


@router.delete("/{team_id}/{race_id}", status_code=status.HTTP_200_OK)
def delete_team_data(
    team_id: int,
    race_id: int,
    db: Session = Depends(get_db)
):
    """Delete all team data for a specific team/race combination."""
    result = db.query(TeamData).filter(
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).delete()
    
    if result == 0:
        raise HTTPException(
            status_code=404, 
            detail=f"No data found for team_id={team_id}, race_id={race_id}"
        )
    
    db.commit()
    return {"message": f"Successfully deleted {result} records"}