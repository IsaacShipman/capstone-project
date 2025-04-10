# app/models/team_data.py
from sqlalchemy import Column, Integer, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class TeamData(Base):
    __tablename__ = "team_data"
    
    id = Column(Integer, primary_key=True, index=True)
    race_id = Column(Integer, ForeignKey("races.id"), nullable=False)
    team_id = Column(Integer, ForeignKey("teams.id"), nullable=False)
    power = Column(Float, nullable=True)
    current = Column(Float, nullable=True)
    lap_time = Column(Float, nullable=True)
    position = Column(Integer, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    race = relationship("Race", back_populates="team_data")
    team = relationship("Team", back_populates="team_data")
    
    # Define composite primary key
    __table_args__ = (
        # This ensures race_id and team_id are unique together
        {'sqlite_autoincrement': True},
    )