# app/api/routes/teams.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.api.dependancies import get_db
from app.models.team import Team
from app.models.event import Event  # Import Event model
from app.schemas.team import TeamCreate, TeamUpdate, Team as TeamSchema, TeamWithRaces

router = APIRouter()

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
    return db_team

@router.get("/", response_model=List[TeamSchema])
def read_teams(skip: int = 0, limit: int = 100, event_id: int = None, db: Session = Depends(get_db)):
    query = db.query(Team)
    if event_id is not None:
        query = query.filter(Team.event_id == event_id)
    teams = query.offset(skip).limit(limit).all()
    return teams

@router.get("/{team_id}", response_model=TeamWithRaces)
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
    
    for key, value in team.dict(exclude_unset=True).items():
        setattr(db_team, key, value)
    
    db.commit()
    db.refresh(db_team)
    return db_team

@router.delete("/{team_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_team(team_id: int, db: Session = Depends(get_db)):
    db_team = db.query(Team).filter(Team.id == team_id).first()
    if db_team is None:
        raise HTTPException(status_code=404, detail="Team not found")
    
    db.delete(db_team)
    db.commit()
    return None


@router.post("/bulk", response_model=List[TeamSchema], status_code=status.HTTP_201_CREATED)
def create_teams(teams: List[TeamCreate], db: Session = Depends(get_db)):
    # Validate all event_ids
    event_ids = {team.event_id for team in teams}
    valid_events = db.query(Event.id).filter(Event.id.in_(event_ids)).all()
    valid_event_ids = {event.id for event in valid_events}
    
    invalid_event_ids = event_ids - valid_event_ids
    if invalid_event_ids:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid event_ids: {', '.join(map(str, invalid_event_ids))}"
        )
    
    db_teams = [Team(**team.dict()) for team in teams]
    db.add_all(db_teams)
    db.commit()
    for db_team in db_teams:
        db.refresh(db_team)
    return db_teams