# app/models/team.py
from sqlalchemy import Column, Integer, String, DateTime, Float, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Team(Base):
    __tablename__ = "teams"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    vehicle_type = Column(String, nullable=False)
    vehicle_class = Column(String, nullable=False)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    position = Column(Integer, nullable=True)
    lap_time = Column(Float, nullable=True)
    
    # Additional fields
    driver1_name = Column(String, nullable=True)
    driver2_name = Column(String, nullable=True)
    contact_email = Column(String, nullable=True)
    contact_phone = Column(String, nullable=True)
    team_manager = Column(String, nullable=True)
    country = Column(String, nullable=True)
    team_logo = Column(String, nullable=True)
    team_description = Column(Text, nullable=True)
    sponsor_info = Column(Text, nullable=True)
    technical_specs = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    race_status = Column(String, nullable=True)  # e.g. "1:0,2:1", race of id 1 is DNS, race of id 2 is DNF
    
    # Relationships
    event = relationship("Event", back_populates="teams")
    team_data = relationship("TeamData", back_populates="team")