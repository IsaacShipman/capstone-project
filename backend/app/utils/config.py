from sqlalchemy.orm import Session
from app.models.config import Config

def get_ongoing_event_id(db: Session) -> int | None:
    config = db.query(Config).filter(Config.key == "ongoing_event_id").first()
    if not config:
        return None  
    return config.value  

def set_ongoing_event_id(db: Session, event_id: int):
    config = db.query(Config).filter(Config.key == "ongoing_event_id").first()
    if config:
        config.value = event_id
    else:
        config = Config(key="ongoing_event_id", value=event_id) 
        db.add(config)
    db.commit()

def delete_ongoing_event_id(db: Session):
    config = db.query(Config).filter(Config.key == "ongoing_event_id").first()
    if config:
        db.delete(config)
        db.commit()
