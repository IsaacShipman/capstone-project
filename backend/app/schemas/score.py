from pydantic import BaseModel

class ScoreBase(BaseModel):
    team_id: int
    race_id: int
    max_energy_consumption: float
    total_time: float
    max_power: float

class ScoreCreate(ScoreBase):
    pass

class Score(ScoreBase):
    class Config:
        orm_mode = True