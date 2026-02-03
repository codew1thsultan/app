from fastapi import FastAPI, APIRouter, HTTPException, status
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict
from datetime import datetime
from passlib.context import CryptContext
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Create the main app
app = FastAPI(title="THE CANDIDATE - Nigeria Edition API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Nigerian States
NIGERIAN_STATES = [
    "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", 
    "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "Gombe", "Imo", "Jigawa", 
    "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", 
    "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", 
    "Zamfara", "FCT"
]

# Election Types
ELECTION_TYPES = [
    "Presidential",
    "Governorship",
    "Senate",
    "House of Representatives",
    "House of Assembly",
    "Local Government Chairman",
    "Councillor"
]

# ====================
# PYDANTIC MODELS
# ====================

class UserSignup(BaseModel):
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    password: str
    stateOfOrigin: str
    residentState: str
    hasPVC: bool = False

class UserLogin(BaseModel):
    email: Optional[str] = None
    phone: Optional[str] = None
    password: str

class UserProfile(BaseModel):
    id: str
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    stateOfOrigin: str
    residentState: str
    hasPVC: bool
    createdAt: datetime

class Candidate(BaseModel):
    id: Optional[str] = None
    fullName: str
    age: int
    gender: str
    politicalParty: str
    partyLogo: Optional[str] = None  # base64
    photo: Optional[str] = None  # base64
    position: str  # Presidential, Governorship, etc.
    state: Optional[str] = None  # Required for state-level positions
    biography: str
    education: str
    experience: str
    policies: List[str] = []
    achievements: List[str] = []
    controversies: List[str] = []
    socialMedia: Dict[str, str] = {}  # {twitter: url, facebook: url, etc}
    runningMate: Optional[Dict[str, str]] = None  # {name: str, position: str}
    approvalRating: float = 0.0
    createdAt: Optional[datetime] = None

class CandidateCreate(BaseModel):
    fullName: str
    age: int
    gender: str
    politicalParty: str
    partyLogo: Optional[str] = None
    photo: Optional[str] = None
    position: str
    state: Optional[str] = None
    biography: str
    education: str
    experience: str
    policies: List[str] = []
    achievements: List[str] = []
    controversies: List[str] = []
    socialMedia: Dict[str, str] = {}
    runningMate: Optional[Dict[str, str]] = None

class Election(BaseModel):
    id: Optional[str] = None
    type: str  # Presidential, Governorship, etc.
    state: Optional[str] = None
    electionDate: datetime
    active: bool = True
    createdAt: Optional[datetime] = None

class PollVote(BaseModel):
    candidateId: str
    userId: str
    state: str
    electionType: str

class PollResult(BaseModel):
    candidateId: str
    candidateName: str
    votes: int
    percentage: float

class NewsArticle(BaseModel):
    id: Optional[str] = None
    title: str
    content: str
    source: str
    url: str
    imageUrl: Optional[str] = None
    publishedAt: datetime
    category: str = "politics"

# ====================
# HELPER FUNCTIONS
# ====================

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def serialize_doc(doc):
    """Convert MongoDB document to dict with string ID"""
    if doc and "_id" in doc:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
    return doc

# ====================
# AUTHENTICATION ROUTES
# ====================

@api_router.post("/auth/signup", response_model=UserProfile)
async def signup(user: UserSignup):
    # Check if user exists
    existing = None
    if user.email:
        existing = await db.users.find_one({"email": user.email})
    elif user.phone:
        existing = await db.users.find_one({"phone": user.phone})
    
    if existing:
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Validate state
    if user.stateOfOrigin not in NIGERIAN_STATES:
        raise HTTPException(status_code=400, detail="Invalid state of origin")
    if user.residentState not in NIGERIAN_STATES:
        raise HTTPException(status_code=400, detail="Invalid resident state")
    
    # Create user
    user_dict = {
        "name": user.name,
        "email": user.email,
        "phone": user.phone,
        "password": hash_password(user.password),
        "stateOfOrigin": user.stateOfOrigin,
        "residentState": user.residentState,
        "hasPVC": user.hasPVC,
        "createdAt": datetime.utcnow()
    }
    
    result = await db.users.insert_one(user_dict)
    user_dict["id"] = str(result.inserted_id)
    del user_dict["_id"]
    del user_dict["password"]
    
    return UserProfile(**user_dict)

@api_router.post("/auth/login", response_model=UserProfile)
async def login(credentials: UserLogin):
    # Find user
    query = {}
    if credentials.email:
        query["email"] = credentials.email
    elif credentials.phone:
        query["phone"] = credentials.phone
    else:
        raise HTTPException(status_code=400, detail="Email or phone required")
    
    user = await db.users.find_one(query)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Verify password
    if not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user = serialize_doc(user)
    del user["password"]
    return UserProfile(**user)

@api_router.get("/auth/profile/{user_id}", response_model=UserProfile)
async def get_profile(user_id: str):
    try:
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        user = serialize_doc(user)
        del user["password"]
        return UserProfile(**user)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ====================
# CANDIDATE ROUTES
# ====================

@api_router.post("/candidates", response_model=Candidate)
async def create_candidate(candidate: CandidateCreate):
    # Validate position
    if candidate.position not in ELECTION_TYPES:
        raise HTTPException(status_code=400, detail="Invalid position")
    
    # Validate state for state-level positions
    if candidate.position in ["Governorship", "House of Assembly", "Local Government Chairman", "Councillor"]:
        if not candidate.state or candidate.state not in NIGERIAN_STATES:
            raise HTTPException(status_code=400, detail="Valid state required for this position")
    
    candidate_dict = candidate.dict()
    candidate_dict["createdAt"] = datetime.utcnow()
    candidate_dict["approvalRating"] = 0.0
    
    result = await db.candidates.insert_one(candidate_dict)
    candidate_dict["id"] = str(result.inserted_id)
    
    return Candidate(**candidate_dict)

@api_router.get("/candidates", response_model=List[Candidate])
async def get_candidates(state: Optional[str] = None, position: Optional[str] = None):
    query = {}
    
    if state:
        # For Presidential, Senate, House of Reps, show all OR state-specific
        if position in ["Presidential"]:
            pass  # No state filter
        else:
            query["state"] = state
    
    if position:
        query["position"] = position
    
    candidates = await db.candidates.find(query).to_list(1000)
    return [Candidate(**serialize_doc(c)) for c in candidates]

@api_router.get("/candidates/{candidate_id}", response_model=Candidate)
async def get_candidate(candidate_id: str):
    try:
        candidate = await db.candidates.find_one({"_id": ObjectId(candidate_id)})
        if not candidate:
            raise HTTPException(status_code=404, detail="Candidate not found")
        
        return Candidate(**serialize_doc(candidate))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ====================
# ELECTION ROUTES
# ====================

@api_router.get("/elections", response_model=List[Election])
async def get_elections(state: Optional[str] = None):
    query = {"active": True}
    if state:
        query["$or"] = [{"state": state}, {"state": None}]  # Include national elections
    
    elections = await db.elections.find(query).to_list(100)
    return [Election(**serialize_doc(e)) for e in elections]

# ====================
# POLL ROUTES
# ====================

@api_router.post("/polls/vote")
async def vote_in_poll(vote: PollVote):
    # Check if user already voted for this election type in this state
    existing_vote = await db.polls.find_one({
        "userId": vote.userId,
        "state": vote.state,
        "electionType": vote.electionType
    })
    
    if existing_vote:
        # Update existing vote
        await db.polls.update_one(
            {"_id": existing_vote["_id"]},
            {"$set": {"candidateId": vote.candidateId, "updatedAt": datetime.utcnow()}}
        )
    else:
        # Create new vote
        vote_dict = vote.dict()
        vote_dict["createdAt"] = datetime.utcnow()
        await db.polls.insert_one(vote_dict)
    
    return {"message": "Vote recorded successfully"}

@api_router.get("/polls/results", response_model=List[PollResult])
async def get_poll_results(state: Optional[str] = None, electionType: Optional[str] = None):
    query = {}
    if state:
        query["state"] = state
    if electionType:
        query["electionType"] = electionType
    
    # Aggregate votes by candidate
    pipeline = [
        {"$match": query},
        {"$group": {
            "_id": "$candidateId",
            "votes": {"$sum": 1}
        }}
    ]
    
    results = await db.polls.aggregate(pipeline).to_list(1000)
    
    # Get total votes for percentage
    total_votes = sum(r["votes"] for r in results)
    
    # Get candidate names and format results
    formatted_results = []
    for result in results:
        candidate = await db.candidates.find_one({"_id": ObjectId(result["_id"])})
        if candidate:
            formatted_results.append(PollResult(
                candidateId=result["_id"],
                candidateName=candidate["fullName"],
                votes=result["votes"],
                percentage=round((result["votes"] / total_votes * 100) if total_votes > 0 else 0, 2)
            ))
    
    # Sort by votes descending
    formatted_results.sort(key=lambda x: x.votes, reverse=True)
    
    return formatted_results

# ====================
# UTILITY ROUTES
# ====================

@api_router.get("/states")
async def get_states():
    return {"states": NIGERIAN_STATES}

@api_router.get("/election-types")
async def get_election_types():
    return {"types": ELECTION_TYPES}

@api_router.get("/")
async def root():
    return {"message": "THE CANDIDATE - Nigeria Edition API"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
