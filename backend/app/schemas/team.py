# app/schemas/team.py
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from app.models.team import VehicleType, VehicleClass

# Team schemas
class TeamBase(BaseModel):
    name: str
    vehicle_type: VehicleType
    vehicle_class: VehicleClass
    position: Optional[int] = None  # Added position
    lap_time: Optional[float] = None  # Added lap_time

class TeamCreate(TeamBase):
    pass

class TeamUpdate(BaseModel):
    name: Optional[str] = None
    vehicle_type: Optional[VehicleType] = None
    vehicle_class: Optional[VehicleClass] = None

class TeamInRace(BaseModel):
    id: int
    name: str
    vehicle_type: VehicleType
    vehicle_class: VehicleClass

    class Config:
        orm_mode = True

class Team(TeamBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True

class EventInTeam(BaseModel):
    id: int
    name: str
    date: datetime
    
    class Config:
        orm_mode = True

# Schema for team with events and races information
class TeamWithRaces(Team):
    races: List["RaceInEvent"] = []
    events: List[EventInTeam] = [] 

    class Config:
        orm_mode = True

# This is needed to avoid circular imports
from app.schemas.race import RaceInEvent
TeamWithRaces.update_forward_refs()