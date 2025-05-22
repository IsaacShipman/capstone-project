# app/schemas/team_data.py
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# TeamData schemas
class TeamDataBase(BaseModel):
    race_id: int
    team_id: int
    time: float  
    voltage: float
    current: float
    power: float
    energy: float  

class TeamDataCreate(TeamDataBase):
    pass

class TeamDataUpdate(BaseModel):
    time: Optional[float] = None  
    voltage: Optional[float] = None
    current: Optional[float] = None
    power: Optional[float] = None
    energy: Optional[float] = None 

class TeamData(TeamDataBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True