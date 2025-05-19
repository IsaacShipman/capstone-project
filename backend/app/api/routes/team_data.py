# app/api/routes/team_data.py
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import datetime
import csv
import io
from app.api.dependancies import get_db
from app.models.team_data import TeamData
from app.models.race import Race
from app.models.team import Team
from app.models.event import Event
from app.schemas.team_data import TeamDataCreate, TeamDataUpdate, TeamData as TeamDataSchema

router = APIRouter()



@router.post("/csv/{event_id}/{team_id}/{race_id}", status_code=status.HTTP_201_CREATED)
async def upload_csv_data(
    event_id: int, 
    team_id: int, 
    race_id: int, 
    file: UploadFile = File(...), 
    db: Session = Depends(get_db)
):

    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    race = db.query(Race).filter(Race.id == race_id).first()
    if not race:
        raise HTTPException(status_code=404, detail="Race not found")
    
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    # Check if race belongs to event
    if race.event_id != event_id:
        raise HTTPException(status_code=400, detail="Race does not belong to the specified event")
    
    # Check if team is registered for the race
    if team not in race.teams:
        raise HTTPException(status_code=400, detail="Team is not registered for this race")
    
    # Delete existing data for the event/team/race combination
    try:
        db.query(TeamData).filter(
            TeamData.event_id == event_id,
            TeamData.team_id == team_id,
            TeamData.race_id == race_id
        ).delete(synchronize_session=False)  # Use synchronize_session=False for bulk deletes
        db.commit()  # Ensure the deletion is committed
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting existing data: {str(e)}")
    
    # Process CSV file
    content = await file.read()
    csv_file = io.StringIO(content.decode('utf-8'))
    
    try:
        # Parse CSV
        csv_reader = csv.DictReader(csv_file)
        required_headers = ["time", "voltage", "current", "power"]

        # Normalize headers to lowercase
        headers = [header.lower() for header in csv_reader.fieldnames] if csv_reader.fieldnames else []

        # Validate headers
        if not headers or not all(header in headers for header in required_headers):
            raise HTTPException(
                status_code=400,
                detail=f"CSV must contain all required columns: {', '.join(required_headers)}"
            )
        
        # Process each row in the CSV
        team_data_objects = []
        new_records = 0
        error_records = 0
        
        for row in csv_reader:
            # Normalize row keys to lowercase
            row = {key.lower(): value for key, value in row.items()}
            try:
                # Parse time
                try:
                    # Assume the date is today if only time is provided
                    time_value = datetime.strptime(row["time"], "%H:%M").replace(
                        year=datetime.now().year,
                        month=datetime.now().month,
                        day=datetime.now().day
                    )
                except ValueError:
                    raise HTTPException(status_code=400, detail=f"Invalid time format: {row['time']}")
                
                # Create team data object
                team_data_obj = TeamData(
                    event_id=event_id,
                    team_id=team_id,
                    race_id=race_id,
                    time=time_value,
                    voltage=float(row["voltage"]),
                    current=float(row["current"]),
                    power=float(row["power"])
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
        
        return {
            "message": "CSV processed successfully",
            "new_records": new_records,
            "error_records": error_records
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing CSV file: {str(e)}")


# Get aggregated team data
@router.get("/aggregate", response_model=dict)
def aggregate_team_data(
    event_id: Optional[int] = None,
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
    
    if event_id:
        query = query.filter(TeamData.event_id == event_id)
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



@router.get("/{event_id}/{team_id}/{race_id}/data", response_model=dict)
def get_complete_team_data(
    event_id: int,
    team_id: int,
    race_id: int,
    db: Session = Depends(get_db)
):
    """Get all data (times, voltages, currents, powers) for a specific event/team/race combination."""
    # First check if data exists for this combination
    data_count = db.query(func.count(TeamData.id)).filter(
        TeamData.event_id == event_id,
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).scalar()
    
    if data_count == 0:
        raise HTTPException(
            status_code=404, 
            detail=f"No data found for event_id={event_id}, team_id={team_id}, race_id={race_id}"
        )
    
    # Get all data in one query to improve performance
    results = db.query(
        TeamData.time,
        TeamData.voltage,
        TeamData.current,
        TeamData.power
    ).filter(
        TeamData.event_id == event_id,
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).order_by(TeamData.time).all()
    
    # Format the data
    times = [result[0].isoformat() for result in results]
    voltages = [float(result[1]) for result in results]
    currents = [float(result[2]) for result in results]
    powers = [float(result[3]) for result in results]
    
    return {
        "times": times,
        "voltages": voltages,
        "currents": currents,
        "powers": powers,
        "count": len(results)
    }


@router.get("/{event_id}/{team_id}/{race_id}/time", response_model=List[str])
def get_times(
    event_id: int,
    team_id: int,
    race_id: int,
    db: Session = Depends(get_db)
):
    """Get all time values for a specific event/team/race combination."""
    times = db.query(TeamData.time).filter(
        TeamData.event_id == event_id,
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).order_by(TeamData.time).all()
    
    if not times:
        raise HTTPException(
            status_code=404, 
            detail=f"No data found for event_id={event_id}, team_id={team_id}, race_id={race_id}"
        )
    
    return [time[0].isoformat() for time in times]


@router.get("/{event_id}/{team_id}/{race_id}/voltage", response_model=List[float])
def get_voltages(
    event_id: int,
    team_id: int,
    race_id: int,
    db: Session = Depends(get_db)
):
    """Get all voltage values for a specific event/team/race combination."""
    voltages = db.query(TeamData.voltage).filter(
        TeamData.event_id == event_id,
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).order_by(TeamData.time).all()
    
    if not voltages:
        raise HTTPException(
            status_code=404, 
            detail=f"No data found for event_id={event_id}, team_id={team_id}, race_id={race_id}"
        )
    
    return [float(voltage[0]) for voltage in voltages]


@router.get("/{event_id}/{team_id}/{race_id}/current", response_model=List[float])
def get_currents(
    event_id: int,
    team_id: int,
    race_id: int,
    db: Session = Depends(get_db)
):
    """Get all current values for a specific event/team/race combination."""
    currents = db.query(TeamData.current).filter(
        TeamData.event_id == event_id,
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).order_by(TeamData.time).all()
    
    if not currents:
        raise HTTPException(
            status_code=404, 
            detail=f"No data found for event_id={event_id}, team_id={team_id}, race_id={race_id}"
        )
    
    return [float(current[0]) for current in currents]


@router.get("/{event_id}/{team_id}/{race_id}/power", response_model=List[float])
def get_powers(
    event_id: int,
    team_id: int,
    race_id: int,
    db: Session = Depends(get_db)
):
    """Get all power values for a specific event/team/race combination."""
    powers = db.query(TeamData.power).filter(
        TeamData.event_id == event_id,
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).order_by(TeamData.time).all()
    
    if not powers:
        raise HTTPException(
            status_code=404, 
            detail=f"No data found for event_id={event_id}, team_id={team_id}, race_id={race_id}"
        )
    
    return [float(power[0]) for power in powers]


@router.delete("/{event_id}/{team_id}/{race_id}", status_code=status.HTTP_200_OK)
def delete_team_data(
    event_id: int,
    team_id: int,
    race_id: int,
    db: Session = Depends(get_db)
):
    """Delete all team data for a specific event/team/race combination."""
    result = db.query(TeamData).filter(
        TeamData.event_id == event_id,
        TeamData.team_id == team_id,
        TeamData.race_id == race_id
    ).delete()
    
    if result == 0:
        raise HTTPException(
            status_code=404, 
            detail=f"No data found for event_id={event_id}, team_id={team_id}, race_id={race_id}"
        )
    
    db.commit()
    return {"message": f"Successfully deleted {result} records"}