# app/schemas/team_data.py
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# TeamData schemas
class TeamDataBase(BaseModel):
    race_id: int
    team_id: int
    power: Optional[float] = None
    current: Optional[float] = None
    lap_time: Optional[float] = None
    position: Optional[int] = None

class TeamDataCreate(TeamDataBase):
    pass

class TeamDataUpdate(BaseModel):
    power: Optional[float] = None
    current: Optional[float] = None
    lap_time: Optional[float] = None
    position: Optional[int] = None

class TeamData(TeamDataBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True