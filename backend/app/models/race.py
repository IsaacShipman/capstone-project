# app/models/race.py
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Table, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.database import Base

# Enum for race types
class RaceType(enum.Enum):
    DRAG = "drag"
    AGILITY = "agility"
    ENDURANCE = "endurance"

class RaceMarkOn(enum.Enum):
    TIME = "time"
    EFFICIENCY = "efficiency"

class Race(Base):
    __tablename__ = "races"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    race_type = Column(Enum(RaceType), nullable=False)
    start_time = Column(DateTime, nullable=True)
    end_time = Column(DateTime, nullable=True)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    mark_on = Column(Enum(RaceMarkOn), nullable=True)
    
    # Relationships
    event = relationship("Event", back_populates="races")
    team_data = relationship("TeamData", back_populates="race")