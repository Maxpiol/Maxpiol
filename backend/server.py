from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime
import base64
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'test_database')]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class Service(BaseModel):
    id: str
    name: str
    description: str
    duration: str
    is_hero: bool = False
    icon_url: str = ""

class BookingCreate(BaseModel):
    customer_name: str
    phone: str
    service_id: str
    service_name: str
    gender: str
    service_type: str  # home or salon
    date: str
    time_slot: str
    pincode: str

class Booking(BookingCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Review(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    rating: int
    comment: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class ContactMessage(BaseModel):
    name: str
    email: str
    phone: str
    pincode: str
    message: Optional[str] = ""

class HairstyleSuggestion(BaseModel):
    style_name: str
    description: str
    image_url: str = ""

class HairstyleResponse(BaseModel):
    suggestions: List[dict]
    face_analysis: str


# Services data
// Services data with icons
SERVICES = [
    {
        "id": "1",
        "name": "Unisex Haircuts",
        "description": "Precision cuts tailored to your style and face shape",
        "duration": "45-60 min",
        "is_hero": True,
        "icon_url": "https://images.pexels.com/photos/3998413/pexels-photo-3998413.jpeg"
    },
    {
        "id": "2",
        "name": "Premium Facials",
        "description": "Luxurious facial treatments for glowing skin",
        "duration": "60-75 min",
        "is_hero": True,
        "icon_url": "https://images.pexels.com/photos/374071/pexels-photo-374071.jpeg"
    },
    {
        "id": "3",
        "name": "Beard Sculpting",
        "description": "Expert beard trimming and shaping",
        "duration": "30-45 min",
        "is_hero": False,
        "icon_url": "https://images.pexels.com/photos/2881253/pexels-photo-2881253.jpeg"
    },
    {
        "id": "4",
        "name": "Hair Styling",
        "description": "Professional styling for any occasion",
        "duration": "30-45 min",
        "is_hero": False,
        "icon_url": "https://images.pexels.com/photos/3993308/pexels-photo-3993308.jpeg"
    },
    {
        "id": "5",
        "name": "Hair Coloring",
        "description": "Expert color treatments and highlights",
        "duration": "90-120 min",
        "is_hero": False,
        "icon_url": "https://images.pexels.com/photos/853427/pexels-photo-853427.jpeg"
    },
    {
        "id": "6",
        "name": "Keratin Treatment",
        "description": "Smooth, frizz-free hair transformation",
        "duration": "120-150 min",
        "is_hero": False,
        "icon_url": "https://images.pexels.com/photos/9898741/pexels-photo-9898741.jpeg"
    },
    {
        "id": "7",
        "name": "Hair Spa",
        "description": "Deep conditioning and relaxation therapy",
        "duration": "60-75 min",
        "is_hero": False,
        "icon_url": "https://images.pexels.com/photos/374071/pexels-photo-374071.jpeg"
    },
    {
        "id": "8",
        "name": "Groom Makeup",
        "description": "Professional grooming for special occasions",
        "duration": "45-60 min",
        "is_hero": False,
        "icon_url": "https://images.pexels.com/photos/212236/pexels-photo-212236.jpeg"
    },
    {
        "id": "9",
        "name": "Bridal Styling",
        "description": "Complete bridal hair and makeup packages",
        "duration": "120-180 min",
        "is_hero": False,
        "icon_url": "https://images.pexels.com/photos/19879694/pexels-photo-19879694.jpeg"
    },
    {
        "id": "10",
        "name": "Kids Haircuts",
        "description": "Gentle, fun haircuts for children",
        "duration": "30 min",
        "is_hero": False,
        "icon_url": "https://images.unsplash.com/photo-1621605815971-fbc98d665033"
    },
    {
        "id": "11",
        "name": "Scalp Treatments",
        "description": "Specialized treatments for scalp health",
        "duration": "45-60 min",
        "is_hero": False,
        "icon_url": "https://images.pexels.com/photos/9898741/pexels-photo-9898741.jpeg"
    }
]

# Hyderabad pincodes (sample list - can be expanded)
HYDERABAD_PINCODES = [
    "500001", "500002", "500003", "500004", "500005", "500006", "500007", "500008",
    "500009", "500010", "500011", "500012", "500013", "500014", "500015", "500016",
    "500017", "500018", "500019", "500020", "500021", "500022", "500023", "500024",
    "500025", "500026", "500027", "500028", "500029", "500030", "500031", "500032",
    "500033", "500034", "500035", "500036", "500037", "500038", "500039", "500040",
    "500041", "500042", "500043", "500044", "500045", "500046", "500047", "500048",
    "500049", "500050", "500051", "500052", "500053", "500054", "500055", "500056",
    "500057", "500058", "500059", "500060", "500061", "500062", "500063", "500064",
    "500065", "500066", "500067", "500068", "500069", "500070", "500071", "500072",
    "500073", "500074", "500075", "500076", "500077", "500078", "500079", "500080",
    "500081", "500082", "500083", "500084", "500085", "500086", "500087", "500088",
    "500089", "500090", "500091", "500092", "500093", "500094", "500095", "500096",
    "500097", "500098", "500099", "500100"
]


@api_router.get("/")
async def root():
    return {"message": "Mohin Khan - Elite Hair Architect API"}


@api_router.get("/services", response_model=List[Service])
async def get_services():
    return SERVICES


@api_router.post("/bookings", response_model=Booking)
async def create_booking(booking: BookingCreate):
    # Validate Hyderabad pincode
    if booking.pincode not in HYDERABAD_PINCODES:
        raise HTTPException(status_code=400, detail="Service only available in Hyderabad. Please enter a valid Hyderabad pincode.")
    
    # Create booking object
    booking_obj = Booking(**booking.dict())
    
    # Save to database
    await db.bookings.insert_one(booking_obj.dict())
    
    return booking_obj


@api_router.get("/bookings/whatsapp-link")
async def get_whatsapp_link(
    customer_name: str,
    phone: str,
    service_name: str,
    gender: str,
    service_type: str,
    date: str,
    time_slot: str,
    pincode: str
):
    # Create WhatsApp message
    message = f"""*New Booking Request*
    
Customer: {customer_name}
Phone: {phone}
Service: {service_name}
Gender: {gender}
Type: {service_type}
Date: {date}
Time: {time_slot}
Location Pincode: {pincode}"""
    
    # Mohin Khan's WhatsApp number (replace with actual number)
    whatsapp_number = "919876543210"  # Replace with actual number
    
    # Create WhatsApp link
    import urllib.parse
    encoded_message = urllib.parse.quote(message)
    whatsapp_link = f"https://wa.me/{whatsapp_number}?text={encoded_message}"
    
    return {"whatsapp_link": whatsapp_link}


@api_router.get("/reviews", response_model=List[Review])
async def get_reviews():
    reviews = await db.reviews.find().sort("created_at", -1).to_list(100)
    if not reviews:
        # Return sample reviews if none exist
        return [
            {
                "id": str(uuid.uuid4()),
                "customer_name": "Rahul Sharma",
                "rating": 5,
                "comment": "Incredible precision and attention to detail. Best haircut I've ever had!",
                "created_at": datetime.utcnow()
            },
            {
                "id": str(uuid.uuid4()),
                "customer_name": "Priya Reddy",
                "rating": 5,
                "comment": "The premium facial was absolutely amazing. My skin has never looked better!",
                "created_at": datetime.utcnow()
            },
            {
                "id": str(uuid.uuid4()),
                "customer_name": "Arjun Patel",
                "rating": 5,
                "comment": "Mohin's expertise is unmatched. The home service was so convenient and professional.",
                "created_at": datetime.utcnow()
            },
            {
                "id": str(uuid.uuid4()),
                "customer_name": "Sneha Kumar",
                "rating": 5,
                "comment": "Fantastic bridal styling! Made my special day even more perfect.",
                "created_at": datetime.utcnow()
            },
            {
                "id": str(uuid.uuid4()),
                "customer_name": "Vikram Rao",
                "rating": 5,
                "comment": "The beard sculpting service is top-notch. Highly professional and skilled.",
                "created_at": datetime.utcnow()
            }
        ]
    return [Review(**review) for review in reviews]


@api_router.post("/contact")
async def create_contact(contact: ContactMessage):
    # Validate Hyderabad pincode
    if contact.pincode not in HYDERABAD_PINCODES:
        raise HTTPException(status_code=400, detail="We only serve Hyderabad area. Please enter a valid Hyderabad pincode.")
    
    # Save contact message
    contact_dict = contact.dict()
    contact_dict["id"] = str(uuid.uuid4())
    contact_dict["created_at"] = datetime.utcnow()
    await db.contacts.insert_one(contact_dict)
    
    # Create WhatsApp message
    message = f"""*New Contact Message*
    
Name: {contact.name}
Email: {contact.email}
Phone: {contact.phone}
Pincode: {contact.pincode}
Message: {contact.message}"""
    
    # Mohin Khan's WhatsApp number
    whatsapp_number = "919876543210"  # Replace with actual number
    
    import urllib.parse
    encoded_message = urllib.parse.quote(message)
    whatsapp_link = f"https://wa.me/{whatsapp_number}?text={encoded_message}"
    
    return {"success": True, "whatsapp_link": whatsapp_link}


@api_router.post("/hairstyle-suggest", response_model=HairstyleResponse)
async def suggest_hairstyle(file: UploadFile = File(...)):
    try:
        # Read uploaded image
        image_data = await file.read()
        
        # Convert to base64
        image_base64 = base64.b64encode(image_data).decode('utf-8')
        
        # Initialize AI chat with Gemini
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="AI service not configured")
        
        chat = LlmChat(
            api_key=api_key,
            session_id=str(uuid.uuid4()),
            system_message="You are an expert hairstylist AI that analyzes face shapes and suggests suitable hairstyles."
        ).with_model("gemini", "gemini-2.5-pro")
        
        # Create image content
        image_content = ImageContent(image_base64=image_base64)
        
        # Create message with image
        user_message = UserMessage(
            text="""Analyze this person's face and suggest 4 suitable hairstyles. For each hairstyle, provide:
1. Style name
2. Brief description (why it suits their face shape)

Format your response as JSON:
{
  "face_analysis": "Brief analysis of face shape and features",
  "suggestions": [
    {"style_name": "Style Name", "description": "Why this suits them"},
    ...
  ]
}""",
            file_contents=[image_content]
        )
        
        # Get AI response
        response = await chat.send_message(user_message)
        
        # Parse response
        import json
        # Clean response to extract JSON
        response_text = response.strip()
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0].strip()
        
        result = json.loads(response_text)
        
        return HairstyleResponse(**result)
        
    except Exception as e:
        logger.error(f"Error in hairstyle suggestion: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")


@api_router.get("/validate-pincode")
async def validate_pincode(pincode: str):
    is_valid = pincode in HYDERABAD_PINCODES
    return {"valid": is_valid, "message": "Valid Hyderabad pincode" if is_valid else "Service only available in Hyderabad"}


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
