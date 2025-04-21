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
    type: str
    status: str
