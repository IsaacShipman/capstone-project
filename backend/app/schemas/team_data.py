# app/schemas/team_data.py
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# TeamData schemas
class TeamDataBase(BaseModel):
    event_id: int  # Add event_id
    race_id: int
    team_id: int
    time: datetime
    voltage: float
    current: float
    power: float

class TeamDataCreate(TeamDataBase):
    pass

class TeamDataUpdate(BaseModel):
    time: Optional[datetime] = None
    voltage: Optional[float] = None
    current: Optional[float] = None
    power: Optional[float] = None

class TeamData(TeamDataBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True