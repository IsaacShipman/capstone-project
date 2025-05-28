# app/schemas/team.py
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime


# Team schemas
class TeamBase(BaseModel):
    name: str
    vehicle_type: str
    vehicle_class: str
    event_id: int
    position: Optional[int] = None
    lap_time: Optional[float] = None
    driver1_name: Optional[str] = None
    driver2_name: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    team_manager: Optional[str] = None
    country: Optional[str] = None
    team_logo: Optional[str] = None
    team_description: Optional[str] = None
    sponsor_info: Optional[str] = None
    technical_specs: Optional[str] = None
    race_status: Optional[str] = None

class TeamCreate(TeamBase):
    pass

class TeamUpdate(BaseModel):
    name: Optional[str] = None
    vehicle_type: Optional[str] = None
    vehicle_class: Optional[str] = None
    driver1_name: Optional[str] = None
    driver2_name: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    team_manager: Optional[str] = None
    country: Optional[str] = None
    team_logo: Optional[str] = None
    team_description: Optional[str] = None
    sponsor_info: Optional[str] = None
    technical_specs: Optional[str] = None
    position: Optional[int] = None
    lap_time: Optional[float] = None
    race_status: Optional[str] = None

class TeamInRace(BaseModel):
    id: int
    name: str
    vehicle_type: str
    vehicle_class: str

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