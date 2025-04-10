# app/api/routes/team_data.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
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

@router.get("/", response_model=List[TeamDataSchema])
def read_team_data(
    skip: int = 0, 
    limit: int = 100, 
    race_id: Optional[int] = None, 
    team_id: Optional[int] = None, 
    db: Session = Depends(get_db)
):
    query = db.query(TeamData)
    if race_id:
        query = query.filter(TeamData.race_id == race_id)
    if team_id:
        query = query.filter(TeamData.team_id == team_id)
    
    team_data = query.offset(skip).limit(limit).all()
    return team_data

@router.get("/{team_data_id}", response_model=TeamDataSchema)
def read_single_team_data(team_data_id: int, db: Session = Depends(get_db)):
    team_data = db.query(TeamData).filter(TeamData.id == team_data_id).first()
    if team_data is None:
        raise HTTPException(status_code=404, detail="Team data not found")
    return team_data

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

@router.delete("/{team_data_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_team_data(team_data_id: int, db: Session = Depends(get_db)):
    db_team_data = db.query(TeamData).filter(TeamData.id == team_data_id).first()
    if db_team_data is None:
        raise HTTPException(status_code=404, detail="Team data not found")
    
    db.delete(db_team_data)
    db.commit()
    return None