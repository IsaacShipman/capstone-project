import sqlite3
from fastapi import HTTPException

def get_db_connection():
    conn = sqlite3.connect('database.db') 
    conn.row_factory = sqlite3.Row  # Allow access to columns by name
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    # Create the teams table if it doesn't already exist
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS teams (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        team_name TEXT NOT NULL,
        class TEXT NOT NULL
    )
    ''')
    conn.commit()
    conn.close()

