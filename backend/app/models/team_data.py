# app/models/team_data.py
from sqlalchemy import Column, Integer, Float, ForeignKey, DateTime, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class TeamData(Base):
    __tablename__ = "team_data"
    
    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, nullable=False)  # Add event_id column
    race_id = Column(Integer, ForeignKey("races.id"), nullable=False)
    team_id = Column(Integer, ForeignKey("teams.id"), nullable=False)
    time = Column(DateTime, nullable=False)
    voltage = Column(Float, nullable=False)
    current = Column(Float, nullable=False)
    power = Column(Float, nullable=False)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    race = relationship("Race", back_populates="team_data")
    team = relationship("Team", back_populates="team_data")
    
