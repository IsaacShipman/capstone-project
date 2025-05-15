# app/schemas/event.py
from pydantic import BaseModel
from typing import Dict, List, Optional
from datetime import datetime

class Command(BaseModel):
    command: str
    params: Optional[Dict] = None

class Device(BaseModel):
    id: int
    ip: str
    mac_address: str  # Add mac_address field
    name: str
    status: str
    last_seen: float  # Add last_seen field to the schema
    assigned_team: Optional[int] = None  # Add assigned_team field (nullable)

    class Config:
        from_attributes = True  # Enable from_orm functionality
