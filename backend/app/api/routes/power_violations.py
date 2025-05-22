from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.api.dependancies import get_db
from app.models.power_violation import PowerViolation
from pydantic import BaseModel, ConfigDict

router = APIRouter()

class PowerViolationResponse(BaseModel):
    time_sec: float
    power: float
    position_percent: float
    
    model_config = ConfigDict(from_attributes=True) 
# Make sure the field is named time_sec
@router.get("/{team_id}/{race_id}", response_model=List[PowerViolationResponse])
def get_power_violations(team_id: str, race_id: int, db: Session = Depends(get_db)):
    """Get all power violations for a specific team/race combination."""
    violations = db.query(PowerViolation).filter(
        PowerViolation.team_id == team_id,
        PowerViolation.race_id == race_id
    ).order_by(PowerViolation.time_sec).all()
    
    return [PowerViolationResponse.from_orm(v) for v in violations]