# app/schemas/event.py
from pydantic import BaseModel
from typing import Dict, List, Optional
from datetime import datetime

class Command(BaseModel):
    command: str
    params: Optional[Dict] = None

class Device(BaseModel):
    id: int
    mac_address: str 
    name: str
    status: str
    last_seen: float
    assigned_team: Optional[int] = None

    class Config:
        from_attributes = True
