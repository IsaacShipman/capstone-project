# app/api/routes/races.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.api.dependancies import get_db
from app.models.race import Race
from app.models.event import Event
from app.models.team import Team
from app.schemas.race import RaceCreate, RaceUpdate, Race as RaceSchema, RaceWithTeams

router = APIRouter()


@router.post("/", response_model=RaceSchema, status_code=status.HTTP_201_CREATED)
def create_race(race: RaceCreate, db: Session = Depends(get_db)):
    # Check if event exists
    event = db.query(Event).filter(Event.id == race.event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    db_race = Race(**race.model_dump())
    db.add(db_race)
    db.commit()
    db.refresh(db_race)
    return db_race

@router.get("/", response_model=List[RaceSchema])
def read_races(skip: int = 0, limit: int = 100, event_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(Race)
    if event_id:
        query = query.filter(Race.event_id == event_id)
    
    races = query.offset(skip).limit(limit).all()
    print(f"Filtered races: {races}")
    return races

# Get races by event_id
@router.get("/event/{event_id}", response_model=List[RaceSchema])
def read_races_by_event(event_id: int, db: Session = Depends(get_db)):
    race = db.query(Race).filter(Race.event_id == event_id).all()
    if not race:
        raise HTTPException(status_code=404, detail="Race not found")
    return race


@router.get("/{race_id}", response_model=RaceWithTeams)
def read_race(race_id: int, db: Session = Depends(get_db)):
    race = db.query(Race).filter(Race.id == race_id).first()
    if race is None:
        raise HTTPException(status_code=404, detail="Race not found")
    return race

@router.put("/{race_id}", response_model=RaceSchema)
def update_race(race_id: int, race: RaceUpdate, db: Session = Depends(get_db)):
    db_race = db.query(Race).filter(Race.id == race_id).first()
    if db_race is None:
        raise HTTPException(status_code=404, detail="Race not found")
    
    for key, value in race.dict(exclude_unset=True).items():
        setattr(db_race, key, value)
    
    db.commit()
    db.refresh(db_race)
    return db_race

@router.delete("/{race_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_race(race_id: int, db: Session = Depends(get_db)):
    db_race = db.query(Race).filter(Race.id == race_id).first()
    if db_race is None:
        raise HTTPException(status_code=404, detail="Race not found")
    
    db.delete(db_race)
    db.commit()
    return None

@router.post("/{race_id}/register-team/{team_id}", status_code=status.HTTP_200_OK)
def register_team_to_race(race_id: int, team_id: int, db: Session = Depends(get_db)):
    race = db.query(Race).filter(Race.id == race_id).first()
    if not race:
        raise HTTPException(status_code=404, detail="Race not found")
    
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    if team in race.teams:
        return {"message": "Team already registered to this race"}
    
    race.teams.append(team)
    db.commit()
    return {"message": "Team registered successfully"}