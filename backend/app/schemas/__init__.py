# Import all models to make them available when importing from models
from app.models.event import Event
from app.models.race import Race, RaceType
from app.models.team import Team, VehicleType, VehicleClass
from app.models.team_data import TeamData

# Import all schemas to make them available when importing from schemas
from app.schemas.event import Event, EventCreate, EventUpdate, EventWithRaces
from app.schemas.race import Race, RaceCreate, RaceUpdate, RaceWithTeams, RaceInEvent
from app.schemas.team import Team, TeamCreate, TeamUpdate, TeamWithRaces, TeamInRace
from app.schemas.team_data import TeamData, TeamDataCreate, TeamDataUpdate

