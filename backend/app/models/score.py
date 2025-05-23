from sqlalchemy import Column, Integer, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Score(Base):
    __tablename__ = "scores"

    team_id = Column(Integer, ForeignKey("teams.id"), primary_key=True)
    race_id = Column(Integer, ForeignKey("races.id"), primary_key=True)
    max_energy_consumption = Column(Float, nullable=False)
    total_time = Column(Float, nullable=False)
    max_power = Column(Float, nullable=False)


