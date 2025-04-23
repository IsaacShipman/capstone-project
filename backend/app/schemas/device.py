# app/schemas/event.py
from pydantic import BaseModel
from typing import Dict, List, Optional
from datetime import datetime

class Command(BaseModel):
    command: str
    params: Optional[Dict] = None

class Device(BaseModel):
    ip: str
    name: str
    status: str
    last_seen: float  # Add last_seen field to the schema

    class Config:
        from_attributes = True  # Enable from_orm functionality
