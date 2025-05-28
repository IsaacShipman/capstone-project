# app/api/routes/teams.py
from app.models.race import Race
from app.models.team_data import TeamData
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.api.dependancies import get_db
from app.models.team import Team
from app.models.event import Event
from app.schemas.team import TeamCreate, TeamUpdate, Team as TeamSchema
from datetime import datetime as Datetime
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/", response_model=TeamSchema, status_code=status.HTTP_201_CREATED)
def create_team(team: TeamCreate, db: Session = Depends(get_db)):
    # Validate event_id
    event = db.query(Event).filter(Event.id == team.event_id).first()
    if event is None:
        raise HTTPException(status_code=400, detail="Invalid event_id")
    
    db_team = Team(**team.dict())
    db.add(db_team)
    db.commit()
    db.refresh(db_team)

    if db_team.event_id:
        races = db.query(Race).filter(Race.event_id == db_team.event_id).all()
        for race in races:
            team_data = TeamData(
                team_id=db_team.id,
                race_id=race.id,
                time=Datetime.now(),
                voltage=-1,
                current=-1,
                power=-1,
                energy=-1,
            )
            db.add(team_data)
        db.commit()

    return db_team

@router.get("/", response_model=List[TeamSchema])
def read_teams(skip: int = 0, limit: int = 100, event_id: Optional[int] = None,  db: Session = Depends(get_db)):
    query = db.query(Team)
    if event_id:
        # Validate event_id
        event = db.query(Event).filter(Event.id == event_id).first()
        if event is None:
            raise HTTPException(status_code=404, detail="Event not found")
        query = query.filter(Team.event_id == event_id)
        if not query.first():
            raise HTTPException(status_code=204, detail="No teams found for this event")
    teams = query.offset(skip).limit(limit).all()
    return teams

@router.get("/{team_id}", response_model=TeamSchema)
def read_team(team_id: int, db: Session = Depends(get_db)):
    team = db.query(Team).filter(Team.id == team_id).first()
    if team is None:
        raise HTTPException(status_code=404, detail="Team not found")
    return team

@router.put("/{team_id}", response_model=TeamSchema)
def update_team(team_id: int, team: TeamUpdate, db: Session = Depends(get_db)):

    db_team = db.query(Team).filter(Team.id == team_id).first()
    if db_team is None:
        raise HTTPException(status_code=404, detail="Team not found")
    
    
    try:
        # Update team with provided fields
        update_data = team.dict(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_team, key, value)
        
        # Update the updated_at timestamp
        db_team.updated_at = Datetime.now()
        
        db.commit()
        db.refresh(db_team)
        
        # Log successful update
        logger.info(f"Successfully updated team {team_id}")
        return db_team
    except Exception as e:
        # Rollback on error
        db.rollback()
        logger.error(f"Error updating team {team_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update team: {str(e)}"
        )

@router.delete("/{team_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_team(team_id: int, db: Session = Depends(get_db)):
    db_team = db.query(Team).filter(Team.id == team_id).first()
    if db_team is None:
        raise HTTPException(status_code=404, detail="Team not found")
    
    db.delete(db_team)
    db.commit()
    return None


@router.post("/bulk", status_code=status.HTTP_201_CREATED)
def create_teams(teams: List[TeamCreate], db: Session = Depends(get_db)):
    print(f"Received teams: {teams}")

    # Validate that all teams have a valid event_id
    event_ids = {team.event_id for team in teams}  
    events = db.query(Event).filter(Event.id.in_(event_ids)).all()
    valid_event_ids = {event.id for event in events}

    if not event_ids.issubset(valid_event_ids):
        invalid_ids = event_ids - valid_event_ids
        raise HTTPException(
            status_code=400,
            detail=f"Invalid event_id(s): {', '.join(map(str, invalid_ids))}"
        )

    # Create Team objects
    db_teams = [
        Team(**team.dict())  # Remove explicit position and lap_time arguments
        for team in teams
    ]
    db.add_all(db_teams)
    db.commit()
    for db_team in db_teams:
        db.refresh(db_team)
    return db_teams