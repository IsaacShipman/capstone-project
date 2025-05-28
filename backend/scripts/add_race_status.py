# scripts/update_schema.py
from sqlalchemy import create_engine, text

DATABASE_URL = "sqlite:///./evolocity_app.db"

engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    try:
        conn.execute(text("ALTER TABLE teams ADD COLUMN race_status VARCHAR;"))
        print("Column 'race_status' added successfully.")
    except Exception as e:
        print("Error:", e)
