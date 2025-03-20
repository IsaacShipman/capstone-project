# Capstone Project 2025 - Team 27

## Prerequisites
- Poetry (Python package manager)
- npm (Node.js package manager)

## Setting up the Backend

### Install dependencies
```bash
cd backend
pip install poetry  # If you don't have it installed yet
poetry install
```

### Start the FastAPI server
```bash
poetry run uvicorn main:app --reload
```

Run this from backend folder

Backend runs on: http://127.0.0.1:8000


### Setup and Run the Frontend
```bash
cd frontend
npm install  
npm start    
```

Frontend runs on: http://localhost:3000


### Dependancies
Add any other libraries you need using npm install for frontend or poetry add for backend
