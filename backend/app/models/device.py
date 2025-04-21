
# app/models/event.py
from sqlalchemy import Column, Integer, String, DateTime, Table, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Command(Base):
    command: str
    params: Optional[Dict] = None

class Device(Base):
    ip: str
    name: str
    type: str
    status: str