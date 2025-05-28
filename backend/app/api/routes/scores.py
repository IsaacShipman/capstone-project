from fastapi import APIRouter, HTTPException, Query
from app.models.score import Score as ScoreModel
from app.schemas.score import Score as ScoreSchema
from app.schemas.score import ScoreCreate
from app.database import SessionLocal
from typing import Dict, List, Any
from sqlalchemy import func

router = APIRouter()

# Create a new score
@router.post("/", response_model=ScoreSchema)
def create_score(score: ScoreCreate):
    db = SessionLocal()
    try:
        # Create the model instance
        db_score = ScoreModel(**score.dict())
        
        # Use merge instead of add - this handles the upsert logic
        db_score = db.merge(db_score)
        db.commit()
        db.refresh(db_score)
        return db_score
    except Exception as e:
        db.rollback()
        raise e
    finally:
        db.close()

# Get all scores for given race
@router.get("/{race_id}", response_model=List[ScoreSchema])
def read_scores(race_id: int, filter_nulls: bool = Query(False)):
    db = SessionLocal()
    scores = db.query(ScoreModel).filter(ScoreModel.race_id == race_id).all()
    db.close()
    if not scores:
        raise HTTPException(status_code=204, detail="No scores found for race")
    if filter_nulls:
        cleaned_scores = []
        for score in scores:
            score_dict = score.__dict__.copy()
            score_dict.pop('_sa_instance_state', None)
            cleaned = {k: v for k, v in score_dict.items() if v is not None}
            cleaned_scores.append(cleaned)
        return cleaned_scores
    return scores

@router.get("/{race_id}/{team_id}", response_model=ScoreSchema)
def read_score(team_id: int, race_id: int):
    db = SessionLocal()
    score = db.query(ScoreModel).filter(ScoreModel.team_id == team_id, ScoreModel.race_id == race_id).first()
    db.close()
    if score is None:
        raise HTTPException(status_code=204, detail="Score not found")
    return score

# Get max and min Energy consumption for a race
@router.get("/energy_min_max/{race_id}", response_model=Dict[str, float])
def read_energy_stats(race_id: int):
    db = SessionLocal()
    stats = db.query(
        func.min(ScoreModel.max_energy_consumption).label("min_energy"),
        func.max(ScoreModel.max_energy_consumption).label("max_energy")
    ).filter(ScoreModel.race_id == race_id).first()
    db.close()
    
    if stats.min_energy is None or stats.max_energy is None:
        raise HTTPException(status_code=204, detail="No scores found for this race")
    
    return {
        "min_energy": stats.min_energy,
        "max_energy": stats.max_energy
    }

# Get max and min Time taken for a race
@router.get("/time_min_max/{race_id}", response_model=Dict[str, float])
def read_time_stats(race_id: int):
    db = SessionLocal()
    stats = db.query(
        func.min(ScoreModel.total_time).label("min_time"),
        func.max(ScoreModel.total_time).label("max_time")
    ).filter(ScoreModel.race_id == race_id).first()
    db.close()
    
    if stats.min_time is None or stats.max_time is None:
        raise HTTPException(status_code=204, detail="No scores found for this race")
    
    return {
        "min_time": stats.min_time,
        "max_time": stats.max_time
    }

# Get energy consumption for all teams in a race
@router.get("/energy_all/{race_id}", response_model=List[Dict[str, Any]])
def read_all_energy(race_id: int, order: str = Query("asc", enum=["asc", "desc"])):
    db = SessionLocal()
    query = db.query(
        ScoreModel.team_id,
        ScoreModel.max_energy_consumption
    ).filter(ScoreModel.race_id == race_id)
    
    if order.lower() == "asc":
        query = query.order_by(ScoreModel.max_energy_consumption.asc())
    else:
        query = query.order_by(ScoreModel.max_energy_consumption.desc())
    
    results = query.all()
    db.close()
    
    if not results:
        raise HTTPException(status_code=404, detail="No scores found for this race")
    
    return [{"team_id": result.team_id, "energy": result.max_energy_consumption} for result in results]

# Get total time for all teams in a race
@router.get("/time_all/{race_id}", response_model=List[Dict[str, Any]])
def read_all_time(race_id: int, order: str = Query("asc", enum=["asc", "desc"])):
    db = SessionLocal()
    query = db.query(
        ScoreModel.team_id,
        ScoreModel.total_time
    ).filter(ScoreModel.race_id == race_id)
    
    if order.lower() == "asc":
        query = query.order_by(ScoreModel.total_time.asc())
    else:
        query = query.order_by(ScoreModel.total_time.desc())
    
    results = query.all()
    db.close()
    
    if not results:
        raise HTTPException(status_code=204, detail="No scores found for this race")
    
    return [{"team_id": result.team_id, "time": result.total_time} for result in results]