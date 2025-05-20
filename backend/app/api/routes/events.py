from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.api.dependancies import get_db
from app.models.event import Event
from app.models.team import Team
from app.schemas.event import EventCreate, EventUpdate, Event as EventSchema, EventWithRaces
from app.utils.config import get_ongoing_event_id, set_ongoing_event_id
from app.models.ongoing_event import OngoingEvent

router = APIRouter()



@router.get("/getOnGoing", response_model=int)
def get_ongoing_event(db: Session = Depends(get_db)):
    """Get the ID of the ongoing event."""
    ongoing_event_id = get_ongoing_event_id(db)
    if ongoing_event_id is None:
        return 0  
    return ongoing_event_id

@router.post("/setOnGoing/{event_id}", status_code=status.HTTP_200_OK)
def set_ongoing_event(event_id: int, db: Session = Depends(get_db)):
    """Set the ID of the ongoing event."""
    set_ongoing_event_id(db, event_id)
    return {"message": f"Ongoing event set to {event_id}"}


# Create a new event
@router.post("/", response_model=EventSchema, status_code=status.HTTP_201_CREATED)
def create_event(event: EventCreate, db: Session = Depends(get_db)):
    db_event = Event(**event.dict())
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

# Get a list of all events (with optional pagination)
@router.get("/", response_model=List[EventSchema])
def read_events(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    events = db.query(Event).offset(skip).limit(limit).all()
    return events

# Get ongoing event
@router.get("/ongoing", response_model=EventSchema)
def get_ongoing_event(db: Session = Depends(get_db)):
    ongoing = db.query(OngoingEvent).first()
    if not ongoing or not ongoing.ongoing_event_id:
        raise HTTPException(status_code=204, detail="No ongoing event")
    
    event = db.query(Event).filter(Event.id == ongoing.ongoing_event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    return event

# Set an ongoing event
@router.post("/ongoing/{event_id}")
def set_ongoing_event(event_id: int, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    ongoing = db.query(OngoingEvent).first()
    if not ongoing:
        settings = OngoingEvent(ongoing_event_id=event_id)
        db.add(settings)
    else:
        ongoing.ongoing_event_id = event_id

    db.commit()
    return {"message": f"Ongoing event set to event {event_id}"}

# End ongoing event
@router.delete("/ongoing")
def end_ongoing_event(db: Session = Depends(get_db)):
    ongoing = db.query(OngoingEvent).first()
    if not ongoing:
        raise HTTPException(status_code=404, detail="No ongoing event configured")
    
    db.delete(ongoing)
    db.commit()
    return {"message": "Ongoing event ended"}

# Get details for a specific event by ID (including related races)
@router.get("/{event_id}", response_model=EventWithRaces)
def read_event(event_id: int, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    return event

# Update an existing event by ID
@router.put("/{event_id}", response_model=EventSchema)
def update_event(event_id: int, event: EventUpdate, db: Session = Depends(get_db)):

    # Check if the event exists
    db_event = db.query(Event).filter(Event.id  == event_id).first()

    if db_event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    
    for key, value in event.dict(exclude_unset=True).items():
        setattr(db_event, key, value)
    
    db.commit()
    db.refresh(db_event)
    return db_event

# Delete an event by ID
@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(event_id: int, db: Session = Depends(get_db)):
    db_event = db.query(Event).filter(Event.id == event_id).first()
    if db_event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    
    db.delete(db_event)
    db.commit()
    return None

