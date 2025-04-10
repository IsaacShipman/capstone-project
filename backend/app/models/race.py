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

# Define the many-to-many relationship tables
race_team = Table(
    'race_team',
    Base.metadata,
    Column('race_id', Integer, ForeignKey('races.id'), primary_key=True),
    Column('team_id', Integer, ForeignKey('teams.id'), primary_key=True)
)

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
    
    # Relationships
    event = relationship("Event", back_populates="races")
    teams = relationship("Team", secondary=race_team, back_populates="races")
    team_data = relationship("TeamData", back_populates="race")