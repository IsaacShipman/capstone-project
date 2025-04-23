# app/models/event.py
from sqlalchemy import Column, Integer, String, DateTime, Table, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

# Define the many-to-many relationship tables
event_team = Table(
    'event_team',
    Base.metadata,
    Column('event_id', Integer, ForeignKey('events.id'), primary_key=True),
    Column('team_id', Integer, ForeignKey('teams.id'), primary_key=True)
)

class Event(Base):
    __tablename__ = "events"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    date = Column(DateTime, nullable=False)
    location = Column(String, nullable=False)
    description = Column(String, nullable=True)
    is_ongoing = Column(Boolean, default=False)  # New property to indicate if the event is ongoing
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # MAY NOT NEED ALL OF THESE BUT MADE THEM JUST INCASE ^ 
    
    # Relationships
    races = relationship("Race", back_populates="event")
    teams = relationship("Team", secondary=event_team, back_populates="events")