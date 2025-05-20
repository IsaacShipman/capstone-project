from sqlalchemy import Column, Integer, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class OngoingEvent(Base):
    __tablename__ = "ongoing_events"

    id = Column(Integer, primary_key=True, index=True)
    ongoing_event_id = Column(Integer, ForeignKey("events.id"), nullable=True)

    ongoing_event = relationship("Event")
