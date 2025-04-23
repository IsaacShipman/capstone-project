# app/schemas/event.py
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# Event schemas
class EventBase(BaseModel):
    name: str
    date: datetime
    location: str
    description: Optional[str] = None
    is_ongoing: bool = False

class EventCreate(EventBase):
    # Creating an event is the same as the event base hence the pass function, this just makes the wording in the API cleaner and more explicit 
    pass

class EventUpdate(BaseModel):
    name: Optional[str] = None
    date: Optional[datetime] = None
    location: Optional[str] = None
    description: Optional[str] = None
    is_ongoing: Optional[bool] = None  

class Event(EventBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True

# We'll use this to include race information
class EventWithRaces(Event):
    races: List["RaceInEvent"] = []

    class Config:
        orm_mode = True

# This is needed to avoid circular imports
from app.schemas.race import RaceInEvent
EventWithRaces.update_forward_refs()