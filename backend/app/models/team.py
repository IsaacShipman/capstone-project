# app/models/team.py
from sqlalchemy import Column, Integer, String, DateTime, Enum, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.database import Base
from app.models.event import event_team
from app.models.race import race_team

# Enum for vehicle types
class VehicleType(enum.Enum):
    BIKE = "bike"
    KART = "kart"

# Enum for vehicle classes
class VehicleClass(enum.Enum):
    OPEN = "open"
    STANDARD = "standard"

class Team(Base):
    __tablename__ = "teams"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    vehicle_type = Column(Enum(VehicleType), nullable=False)
    vehicle_class = Column(Enum(VehicleClass), nullable=False)
    position = Column(Integer, nullable=True)  # Added position
    lap_time = Column(Float, nullable=True)   # Added lap_time
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    events = relationship("Event", secondary=event_team, back_populates="teams")
    races = relationship("Race", secondary=race_team, back_populates="teams")
    team_data = relationship("TeamData", back_populates="team")