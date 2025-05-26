# app/schemas/race.py
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from app.models.race import RaceType, RaceMarkOn

# Race schemas
class RaceBase(BaseModel):
    name: str
    race_type: RaceType
    start_time: datetime
    end_time: Optional[datetime] = None
    event_id: int
    mark_on: Optional[RaceMarkOn] = RaceMarkOn.TIME

class RaceCreate(RaceBase):
    # Creating an event is the same as the event base hence the pass function, this just makes the wording in the API cleaner and more explicit 
    pass

class RaceUpdate(BaseModel):
    #This allows fields to be null when updating
    name: Optional[str] = None
    race_type: Optional[RaceType] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    event_id: Optional[int] = None
    mark_on: Optional[RaceMarkOn] = RaceMarkOn.TIME

class RaceInEvent(BaseModel):
    id: int
    name: str
    race_type: RaceType
    start_time: datetime
    end_time: Optional[datetime] = None
    event_id: int 
    mark_on: Optional[RaceMarkOn] = RaceMarkOn.TIME

    class Config:
        orm_mode = True

class Race(RaceBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True

# Schema for race with teams information
class RaceWithTeams(Race):
    teams: List["TeamInRace"] = []

    class Config:
        orm_mode = True

class RaceInTeam(BaseModel):
    id: int
    name: str
    race_type: RaceType
    start_time: datetime
    end_time: Optional[datetime] = None
    event_id: int  
    mark_on: Optional[RaceMarkOn] = RaceMarkOn.TIME

    class Config:
        orm_mode = True

# This is needed to avoid circular imports
from app.schemas.team import TeamInRace
RaceWithTeams.update_forward_refs()