from sqlalchemy import Column, Integer, Float, String
from app.database import Base

class PowerViolation(Base):
    __tablename__ = "power_violations"
    
    id = Column(Integer, primary_key=True, index=True)
    team_id = Column(String, index=True)
    race_id = Column(Integer, index=True)
    time_sec = Column(Float)
    power = Column(Float)    
    position_percent = Column(Float) 