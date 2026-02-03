"""
Seed database with Nigerian political candidate data
Based on verifiable information from INEC and news sources
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Sample candidate data based on research (2027 potential candidates)
CANDIDATES = [
    {
        "fullName": "Bola Ahmed Tinubu",
        "age": 72,
        "gender": "Male",
        "politicalParty": "All Progressives Congress (APC)",
        "partyLogo": None,
        "photo": None,
        "position": "Presidential",
        "state": None,
        "biography": "Incumbent President of Nigeria since 2023. Former Governor of Lagos State (1999-2007). A founding member of the APC and influential political figure known as the 'Jagaban of Lagos'.",
        "education": "Bachelor's degree in Business Administration, Accounting and Economics from Chicago State University",
        "experience": "President of Nigeria (2023-present), Senator for Lagos West (1993), Governor of Lagos State (1999-2007)",
        "policies": [
            "Economic renewal and development",
            "Security and national unity",
            "Infrastructure development",
            "Fuel subsidy reforms",
            "Agricultural transformation"
        ],
        "achievements": [
            "Transformed Lagos State's revenue generation as Governor",
            "Led formation of APC political party",
            "Successfully won 2023 presidential election"
        ],
        "controversies": [
            "Questions about age and health status",
            "Fuel subsidy removal impact on citizens",
            "Academic records disputed"
        ],
        "socialMedia": {
            "twitter": "@officialABAT",
            "facebook": "Bola Ahmed Tinubu"
        },
        "runningMate": {
            "name": "Kashim Shettima",
            "position": "Vice President"
        },
        "approvalRating": 45.0
    },
    {
        "fullName": "Atiku Abubakar",
        "age": 78,
        "gender": "Male",
        "politicalParty": "Peoples Democratic Party (PDP)",
        "partyLogo": None,
        "photo": None,
        "position": "Presidential",
        "state": None,
        "biography": "Former Vice President of Nigeria (1999-2007). Prominent businessman and politician. Has contested for presidency multiple times representing PDP.",
        "education": "Bachelor's degree in Law, Ahmadu Bello University",
        "experience": "Vice President of Nigeria (1999-2007), Director of Customs and Excise, Businessman",
        "policies": [
            "Economic restructuring and job creation",
            "Educational reforms",
            "National unity and restructuring",
            "Private sector development",
            "Youth empowerment"
        ],
        "achievements": [
            "Served as Vice President for 8 years",
            "Established American University of Nigeria",
            "Successful business empire"
        ],
        "controversies": [
            "Lost 2023 presidential election, challenged results",
            "Multiple presidential campaign attempts",
            "Questions about age eligibility"
        ],
        "socialMedia": {
            "twitter": "@atiku",
            "facebook": "Atiku Abubakar"
        },
        "runningMate": {
            "name": "Ifeanyi Okowa",
            "position": "Former Delta State Governor"
        },
        "approvalRating": 38.0
    },
    {
        "fullName": "Peter Gregory Obi",
        "age": 63,
        "gender": "Male",
        "politicalParty": "Labour Party (LP)",
        "partyLogo": None,
        "photo": None,
        "position": "Presidential",
        "state": None,
        "biography": "Former Governor of Anambra State (2006-2014). Businessman and politician who gained massive youth support in 2023 elections. Known for fiscal discipline and grassroots mobilization.",
        "education": "Bachelor's degree in Philosophy, University of Nigeria, Nsukka",
        "experience": "Governor of Anambra State (2006-2014), Vice Presidential Candidate (2019), Businessman",
        "policies": [
            "Economic transformation from consumption to production",
            "Investment in education and healthcare",
            "Youth empowerment and job creation",
            "Tackling insecurity",
            "Fighting corruption"
        ],
        "achievements": [
            "Left Anambra with billions in reserves as Governor",
            "Strong third-place finish in 2023 elections",
            "Massive youth movement (Obidients)"
        ],
        "controversies": [
            "Challenged 2023 election results in court",
            "Questions about political experience at federal level",
            "Coalition talks with opposition parties"
        ],
        "socialMedia": {
            "twitter": "@PeterObi",
            "facebook": "Peter Obi"
        },
        "runningMate": {
            "name": "Yusuf Datti Baba-Ahmed",
            "position": "Former Senator"
        },
        "approvalRating": 52.0
    },
    {
        "fullName": "Rabiu Musa Kwankwaso",
        "age": 68,
        "gender": "Male",
        "politicalParty": "New Nigeria People's Party (NNPP)",
        "partyLogo": None,
        "photo": None,
        "position": "Presidential",
        "state": None,
        "biography": "Former Governor of Kano State (1999-2003, 2011-2015). Former Senator and Minister of Defense. Known for the 'Kwankwasiyya' political movement with strong support in Northern Nigeria.",
        "education": "Bachelor's degree in Civil Engineering, Ahmadu Bello University; Master's in Water Resources Engineering",
        "experience": "Governor of Kano State (two terms), Senator for Kano Central, Minister of Defense",
        "policies": [
            "Free education and skill development",
            "Infrastructure development",
            "Agricultural transformation",
            "National security",
            "Economic diversification"
        ],
        "achievements": [
            "Implemented free education in Kano State",
            "Infrastructure development in Kano",
            "Strong political movement (Kwankwasiyya)",
            "Fourth place in 2023 presidential election"
        ],
        "controversies": [
            "Failed coalition talks before 2023 elections",
            "Questions about NNPP party structure",
            "Regional political base concerns"
        ],
        "socialMedia": {
            "twitter": "@KwankwasoRM",
            "facebook": "Rabiu Musa Kwankwaso"
        },
        "runningMate": None,
        "approvalRating": 35.0
    },
    # Lagos Governorship candidates
    {
        "fullName": "Babajide Sanwo-Olu",
        "age": 59,
        "gender": "Male",
        "politicalParty": "All Progressives Congress (APC)",
        "partyLogo": None,
        "photo": None,
        "position": "Governorship",
        "state": "Lagos",
        "biography": "Current Governor of Lagos State (2019-present). Former Commissioner in Lagos State. Known for infrastructure development and COVID-19 response.",
        "education": "MBA from University of Lagos, Surveying degree from University of Lagos",
        "experience": "Governor of Lagos State (2019-present), Commissioner for various ministries in Lagos",
        "policies": [
            "THEMES Agenda: Traffic Management, Health, Education, Environment, Security",
            "Lagos Rail Mass Transit expansion",
            "Affordable housing development",
            "Technology and innovation hubs",
            "Tourism development"
        ],
        "achievements": [
            "Completed Blue Line rail project",
            "COVID-19 management in Lagos",
            "Road infrastructure projects",
            "Won re-election in 2023"
        ],
        "controversies": [
            "Lekki Toll Gate incident during EndSARS protests",
            "Traffic congestion challenges",
            "Housing and urban planning issues"
        ],
        "socialMedia": {
            "twitter": "@jidesanwoolu",
            "facebook": "Babajide Sanwo-Olu"
        },
        "runningMate": {
            "name": "Obafemi Hamzat",
            "position": "Deputy Governor"
        },
        "approvalRating": 48.0
    },
    # Kano Governorship
    {
        "fullName": "Abba Kabir Yusuf",
        "age": 57,
        "gender": "Male",
        "politicalParty": "New Nigeria People's Party (NNPP)",
        "partyLogo": None,
        "photo": None,
        "position": "Governorship",
        "state": "Kano",
        "biography": "Current Governor of Kano State (2023-present). Protégé of Rabiu Kwankwaso. Won governorship in 2023 under NNPP platform. Recently defected to APC in January 2026 with support structures.",
        "education": "Civil Engineering degree, Bayero University Kano",
        "experience": "Governor of Kano State (2023-present), Former Commissioner in Kano State",
        "policies": [
            "Education development",
            "Agricultural transformation",
            "Infrastructure development",
            "Youth employment programs",
            "Healthcare improvement"
        ],
        "achievements": [
            "Won 2023 governorship election",
            "Defection to APC with massive support base (2026)",
            "Endorsed as sole APC candidate for 2027"
        ],
        "controversies": [
            "Contested election victory challenged in court",
            "Recent defection from NNPP to APC",
            "Political realignments in Kano"
        ],
        "socialMedia": {
            "twitter": "@AKYGovernor",
            "facebook": "Abba Kabir Yusuf"
        },
        "runningMate": None,
        "approvalRating": 55.0
    }
]

async def seed_database():
    try:
        # Clear existing candidates
        await db.candidates.delete_many({})
        print("Cleared existing candidates")
        
        # Insert new candidates
        result = await db.candidates.insert_many(CANDIDATES)
        print(f"Inserted {len(result.inserted_ids)} candidates successfully!")
        
        # Display inserted candidates
        print("\nInserted candidates:")
        for candidate in CANDIDATES:
            print(f"- {candidate['fullName']} ({candidate['politicalParty']}) - {candidate['position']}")
            if candidate['state']:
                print(f"  State: {candidate['state']}")
        
        print("\n✓ Database seeded successfully!")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
    finally:
        client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
