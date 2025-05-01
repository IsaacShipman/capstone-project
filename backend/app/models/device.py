# app/models/event.py
from sqlalchemy import Column, Integer, String, DateTime, Table, ForeignKey, Boolean, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Device(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    ip = Column(String, unique=True, nullable=False)
    mac_address = Column(String, unique=True, nullable=False)  # Add mac_address column
    name = Column(String, nullable=False)
    status = Column(String, nullable=False)
    last_seen = Column(Float, nullable=False)  # Store the last seen time as a timestamp
    assigned_team = Column(Integer, ForeignKey("teams.id"), nullable=True)  # Add assigned_team column
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now())




