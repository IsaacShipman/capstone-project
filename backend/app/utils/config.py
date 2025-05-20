from sqlalchemy.orm import Session
from app.models.config import Config

def get_ongoing_event_id(db: Session) -> int:
    config = db.query(Config).filter(Config.key == "ongoing_event_id").first()
    if not config:
        raise ValueError("Ongoing event ID is not set.")
    return config.value  

def set_ongoing_event_id(db: Session, event_id: int):
    config = db.query(Config).filter(Config.key == "ongoing_event_id").first()
    if config:
        config.value = event_id
    else:
        config = Config(key="ongoing_event_id", value=event_id) 
        db.add(config)
    db.commit()