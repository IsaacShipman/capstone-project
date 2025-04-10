# app/api/routes/team_data.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import datetime
from app.api.dependancies import get_db
from app.models.team_data import TeamData
from app.models.race import Race
from app.models.team import Team
from app.schemas.team_data import TeamDataCreate, TeamDataUpdate, TeamData as TeamDataSchema

router = APIRouter()


@router.post("/", response_model=TeamDataSchema, status_code=status.HTTP_201_CREATED)
def create_team_data(team_data: TeamDataCreate, db: Session = Depends(get_db)):
    # Check if race exists
    race = db.query(Race).filter(Race.id == team_data.race_id).first()
    if not race:
        raise HTTPException(status_code=404, detail="Race not found")
    
    # Check if team exists
    team = db.query(Team).filter(Team.id == team_data.team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    # Check if team is registered for the race
    if team not in race.teams:
        raise HTTPException(status_code=400, detail="Team is not registered for this race")
    
    # Check if team data already exists for this team and race
    existing_data = db.query(TeamData).filter(
        TeamData.race_id == team_data.race_id,
        TeamData.team_id == team_data.team_id
    ).first()
    
    if existing_data:
        raise HTTPException(status_code=400, detail="Team data already exists for this team and race")
    
    db_team_data = TeamData(**team_data.dict())
    db.add(db_team_data)
    db.commit()
    db.refresh(db_team_data)
    return db_team_data


# Get team data with optional filters
@router.get("/", response_model=List[TeamDataSchema])
def read_team_data(
    skip: int = 0, 
    limit: int = 100, 
    race_id: Optional[int] = None, 
    team_id: Optional[int] = None, 
    start_time: Optional[datetime] = None,  # Added start_time filter
    end_time: Optional[datetime] = None,    # Added end_time filter
    db: Session = Depends(get_db)
):
    query = db.query(TeamData)
    if race_id:
        query = query.filter(TeamData.race_id == race_id)
    if team_id:
        query = query.filter(TeamData.team_id == team_id)
    if start_time:
        query = query.filter(TeamData.time >= start_time)
    if end_time:
        query = query.filter(TeamData.time <= end_time)
    
    team_data = query.offset(skip).limit(limit).all()
    return team_data

# Get aggregated team data
@router.get("/aggregate", response_model=dict)
def aggregate_team_data(
    race_id: Optional[int] = None,
    team_id: Optional[int] = None,
    start_time: Optional[datetime] = None,
    end_time: Optional[datetime] = None,
    db: Session = Depends(get_db)
):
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
    return {
        "avg_voltage": result.avg_voltage,
        "avg_current": result.avg_current,
        "avg_power": result.avg_power,
        "min_voltage": result.min_voltage,
        "max_voltage": result.max_voltage,
        "min_current": result.min_current,
        "max_current": result.max_current,
        "min_power": result.min_power,
        "max_power": result.max_power,
    }

# Bulk create team data
@router.post("/bulk", status_code=status.HTTP_201_CREATED)
def bulk_create_team_data(team_data_list: List[TeamDataCreate], db: Session = Depends(get_db)):
    db_team_data = [TeamData(**data.dict()) for data in team_data_list]
    db.bulk_save_objects(db_team_data)
    db.commit()
    return {"message": f"{len(db_team_data)} records inserted successfully"}

# Get team data by ID
@router.get("/{team_data_id}", response_model=TeamDataSchema)
def read_single_team_data(team_data_id: int, db: Session = Depends(get_db)):
    team_data = db.query(TeamData).filter(TeamData.id == team_data_id).first()
    if team_data is None:
        raise HTTPException(status_code=404, detail="Team data not found")
    return team_data

# Update team data
@router.put("/{team_data_id}", response_model=TeamDataSchema)
def update_team_data(team_data_id: int, team_data: TeamDataUpdate, db: Session = Depends(get_db)):
    db_team_data = db.query(TeamData).filter(TeamData.id == team_data_id).first()
    if db_team_data is None:
        raise HTTPException(status_code=404, detail="Team data not found")
    
    for key, value in team_data.dict(exclude_unset=True).items():
        setattr(db_team_data, key, value)
    
    db.commit()
    db.refresh(db_team_data)
    return db_team_data

# Delete team data
@router.delete("/{team_data_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_team_data(team_data_id: int, db: Session = Depends(get_db)):
    db_team_data = db.query(TeamData).filter(TeamData.id == team_data_id).first()
    if db_team_data is None:
        raise HTTPException(status_code=404, detail="Team data not found")
    
    db.delete(db_team_data)
    db.commit()
    return None