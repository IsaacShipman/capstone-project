from sqlalchemy import Column, Integer, String
from app.database import Base

class Config(Base):
    __tablename__ = "config"
    
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String, unique=True, nullable=False)
    value = Column(Integer, nullable=False)
    