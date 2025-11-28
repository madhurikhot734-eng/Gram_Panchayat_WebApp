from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, File, UploadFile, Form
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from io import BytesIO
from fastapi.responses import StreamingResponse
import pandas as pd

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'gram_panchayat_db')]

# Security
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

# Create the main app
app = FastAPI(title="Gram Panchayat Management System")
api_router = APIRouter(prefix="/api")

# ============= Models =============

class UserRole(str):
    ADMIN = "admin"
    USER = "user"

class PaymentStatus(str):
    PENDING = "pending"
    PAID = "paid"
    OVERDUE = "overdue"

class RequestStatus(str):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"

class GrievanceStatus(str):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"

# User Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    phone: str
    role: str = "user"
    family_id: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    full_name: str
    phone: str
    role: str
    family_id: Optional[str] = None
    created_at: datetime

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

# Property Models
class Property(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    survey_number: str
    owner_name: str
    street_name: str
    property_description: str
    year_of_construction: int
    area_sqft: float
    area_sqm: float
    road_rate: float
    house_rate: float
    capital_value: float
    tax_rate: float
    tax_amount: float
    family_id: Optional[str] = None
    payment_status: str = PaymentStatus.PENDING
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Water Connection Models
class WaterConnection(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    connection_number: str
    family_id: str
    property_id: str
    connection_type: str = "residential"
    tax_amount: float = 1000.0
    payment_status: str = PaymentStatus.PENDING
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WaterConnectionRequest(BaseModel):
    property_id: str
    connection_type: str = "residential"

# Certificate Models
class CertificateRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    certificate_type: str  # birth, death, marriage, residence, income, caste
    applicant_name: str
    details: Dict[str, Any]  # Flexible field for different certificate data
    status: str = RequestStatus.PENDING
    fee_amount: float = 20.0
    payment_status: str = PaymentStatus.PENDING
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    approved_at: Optional[datetime] = None

class CertificateCreate(BaseModel):
    certificate_type: str
    applicant_name: str
    details: Dict[str, Any]

# Grievance Models
class Grievance(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    subject: str
    description: str
    status: str = GrievanceStatus.PENDING
    admin_response: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class GrievanceCreate(BaseModel):
    subject: str
    description: str

class GrievanceUpdate(BaseModel):
    status: str
    admin_response: Optional[str] = None

# Request Models  
class HouseNumberRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    property_address: str
    status: str = RequestStatus.PENDING
    assigned_number: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    approved_at: Optional[datetime] = None

class HouseNumberRequestCreate(BaseModel):
    property_address: str

# Family Models
class Family(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    family_name: str
    head_of_family: str
    members: List[str] = []  # User IDs
    properties: List[str] = []  # Property IDs
    water_connections: List[str] = []  # Water connection IDs
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ============= Helper Functions =============

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if user is None:
        raise credentials_exception
    return user

async def get_admin_user(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ============= Authentication Routes =============

@api_router.post("/auth/register", response_model=Token)
async def register(user: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create family if not provided
    family_id = user.family_id
    if not family_id:
        family = Family(
            family_name=f"{user.full_name} कुटुंब",
            head_of_family=user.full_name
        )
        family_dict = family.model_dump()
        family_dict['created_at'] = family_dict['created_at'].isoformat()
        await db.families.insert_one(family_dict)
        family_id = family.id
    
    # Create user
    user_obj = {
        "id": str(uuid.uuid4()),
        "email": user.email,
        "hashed_password": get_password_hash(user.password),
        "full_name": user.full_name,
        "phone": user.phone,
        "role": user.role,
        "family_id": family_id,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_obj)
    
    # Update family members
    await db.families.update_one(
        {"id": family_id},
        {"$addToSet": {"members": user_obj["id"]}}
    )
    
    # Create token
    access_token = create_access_token(data={"sub": user.email})
    
    user_response = UserResponse(
        id=user_obj["id"],
        email=user_obj["email"],
        full_name=user_obj["full_name"],
        phone=user_obj["phone"],
        role=user_obj["role"],
        family_id=user_obj["family_id"],
        created_at=datetime.fromisoformat(user_obj["created_at"])
    )
    
    return Token(access_token=access_token, token_type="bearer", user=user_response)

@api_router.post("/auth/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await db.users.find_one({"email": form_data.username}, {"_id": 0})
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    access_token = create_access_token(data={"sub": user["email"]})
    
    user_response = UserResponse(
        id=user["id"],
        email=user["email"],
        full_name=user["full_name"],
        phone=user["phone"],
        role=user["role"],
        family_id=user.get("family_id"),
        created_at=datetime.fromisoformat(user["created_at"])
    )
    
    return Token(access_token=access_token, token_type="bearer", user=user_response)

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user["id"],
        email=current_user["email"],
        full_name=current_user["full_name"],
        phone=current_user["phone"],
        role=current_user["role"],
        family_id=current_user.get("family_id"),
        created_at=datetime.fromisoformat(current_user["created_at"])
    )

# ============= Property Routes =============

@api_router.get("/properties")
async def get_properties(current_user: dict = Depends(get_current_user)):
    if current_user["role"] == "admin":
        properties = await db.properties.find({}, {"_id": 0}).to_list(1000)
    else:
        properties = await db.properties.find(
            {"family_id": current_user.get("family_id")},
            {"_id": 0}
        ).to_list(100)
    return properties

@api_router.get("/properties/{property_id}")
async def get_property(property_id: str, current_user: dict = Depends(get_current_user)):
    prop = await db.properties.find_one({"id": property_id}, {"_id": 0})
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    
    if current_user["role"] != "admin" and prop.get("family_id") != current_user.get("family_id"):
        raise HTTPException(status_code=403, detail="Access denied")
    
    return prop

@api_router.post("/properties/pay-tax/{property_id}")
async def pay_property_tax(property_id: str, current_user: dict = Depends(get_current_user)):
    prop = await db.properties.find_one({"id": property_id}, {"_id": 0})
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    
    family_id = current_user.get("family_id")
    if not family_id:
        raise HTTPException(status_code=400, detail="User not part of any family")
    
    # Update payment status for all properties in the family
    result = await db.properties.update_many(
        {"family_id": family_id},
        {"$set": {"payment_status": PaymentStatus.PAID}}
    )
    
    # Create payment record
    payment_record = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "family_id": family_id,
        "payment_type": "property_tax",
        "amount": prop["tax_amount"],
        "status": "paid",
        "payment_date": datetime.now(timezone.utc).isoformat()
    }
    await db.payments.insert_one(payment_record)
    
    return {"message": "Tax paid successfully for all family properties", "updated_count": result.modified_count}

# ============= Water Connection Routes =============

@api_router.get("/water-connections")
async def get_water_connections(current_user: dict = Depends(get_current_user)):
    if current_user["role"] == "admin":
        connections = await db.water_connections.find({}, {"_id": 0}).to_list(1000)
    else:
        connections = await db.water_connections.find(
            {"family_id": current_user.get("family_id")},
            {"_id": 0}
        ).to_list(100)
    return connections

@api_router.post("/water-connections/request")
async def request_water_connection(request: WaterConnectionRequest, current_user: dict = Depends(get_current_user)):
    family_id = current_user.get("family_id")
    if not family_id:
        raise HTTPException(status_code=400, detail="User not part of any family")
    
    # Create water connection request
    water_request = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "family_id": family_id,
        "property_id": request.property_id,
        "connection_type": request.connection_type,
        "status": RequestStatus.PENDING,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.water_connection_requests.insert_one(water_request)
    
    return {"message": "Water connection request submitted", "request_id": water_request["id"]}

@api_router.post("/water-connections/approve/{request_id}")
async def approve_water_connection(request_id: str, current_user: dict = Depends(get_admin_user)):
    request_doc = await db.water_connection_requests.find_one({"id": request_id}, {"_id": 0})
    if not request_doc:
        raise HTTPException(status_code=404, detail="Request not found")
    
    # Create water connection
    connection = WaterConnection(
        connection_number=f"WC-{str(uuid.uuid4())[:8].upper()}",
        family_id=request_doc["family_id"],
        property_id=request_doc["property_id"],
        connection_type=request_doc["connection_type"]
    )
    
    conn_dict = connection.model_dump()
    conn_dict['created_at'] = conn_dict['created_at'].isoformat()
    await db.water_connections.insert_one(conn_dict)
    
    # Update request status
    await db.water_connection_requests.update_one(
        {"id": request_id},
        {"$set": {"status": RequestStatus.APPROVED, "approved_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    # Update family water connections
    await db.families.update_one(
        {"id": request_doc["family_id"]},
        {"$addToSet": {"water_connections": connection.id}}
    )
    
    return {"message": "Water connection approved", "connection_number": connection.connection_number}

@api_router.post("/water-connections/pay-tax/{connection_id}")
async def pay_water_tax(connection_id: str, current_user: dict = Depends(get_current_user)):
    conn = await db.water_connections.find_one({"id": connection_id}, {"_id": 0})
    if not conn:
        raise HTTPException(status_code=404, detail="Water connection not found")
    
    family_id = current_user.get("family_id")
    if not family_id:
        raise HTTPException(status_code=400, detail="User not part of any family")
    
    # Update payment status for all water connections in the family
    result = await db.water_connections.update_many(
        {"family_id": family_id},
        {"$set": {"payment_status": PaymentStatus.PAID}}
    )
    
    # Create payment record
    payment_record = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "family_id": family_id,
        "payment_type": "water_tax",
        "amount": 1000.0,
        "status": "paid",
        "payment_date": datetime.now(timezone.utc).isoformat()
    }
    await db.payments.insert_one(payment_record)
    
    return {"message": "Water tax paid successfully for all family connections", "updated_count": result.modified_count}

# ============= Certificate Routes =============

@api_router.post("/certificates/request")
async def request_certificate(cert: CertificateCreate, current_user: dict = Depends(get_current_user)):
    certificate = CertificateRequest(
        user_id=current_user["id"],
        certificate_type=cert.certificate_type,
        applicant_name=cert.applicant_name,
        details=cert.details
    )
    
    cert_dict = certificate.model_dump()
    cert_dict['created_at'] = cert_dict['created_at'].isoformat()
    await db.certificates.insert_one(cert_dict)
    
    return {"message": "Certificate request submitted", "request_id": certificate.id, "fee": 20.0}

@api_router.get("/certificates")
async def get_certificates(current_user: dict = Depends(get_current_user)):
    if current_user["role"] == "admin":
        certificates = await db.certificates.find({}, {"_id": 0}).to_list(1000)
    else:
        certificates = await db.certificates.find(
            {"user_id": current_user["id"]},
            {"_id": 0}
        ).to_list(100)
    return certificates

@api_router.post("/certificates/approve/{cert_id}")
async def approve_certificate(cert_id: str, current_user: dict = Depends(get_admin_user)):
    cert = await db.certificates.find_one({"id": cert_id}, {"_id": 0})
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found")
    
    # Update certificate status
    await db.certificates.update_one(
        {"id": cert_id},
        {
            "$set": {
                "status": RequestStatus.APPROVED,
                "approved_at": datetime.now(timezone.utc).isoformat(),
                "payment_status": PaymentStatus.PAID
            }
        }
    )
    
    return {"message": "Certificate approved and ready for generation"}

@api_router.get("/certificates/download/{cert_id}")
async def download_certificate(cert_id: str, current_user: dict = Depends(get_current_user)):
    cert = await db.certificates.find_one({"id": cert_id}, {"_id": 0})
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found")
    
    if current_user["role"] != "admin" and cert["user_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    if cert["status"] != RequestStatus.APPROVED:
        raise HTTPException(status_code=400, detail="Certificate not yet approved")
    
    try:
        # Use Node.js certificate generator for proper format
        # For now, keeping the Python version but marking it as legacy
        # TODO: Switch to Node.js backend for proper QR code support
        
        # Generate PDF with enhanced format
        buffer = BytesIO()
        p = canvas.Canvas(buffer, pagesize=A4)
        width, height = A4
        
        # Border
        p.setStrokeColorRGB(0, 0, 0)
        p.setLineWidth(2)
        p.rect(30, 30, width - 60, height - 60)
        p.stroke()
        
        # Header - Government of Maharashtra
        p.setFont("Helvetica-Bold", 16)
        p.drawCentredString(width/2, height - 50, "GOVERNMENT OF MAHARASHTRA")
        p.setFont("Helvetica", 12)
        p.drawCentredString(width/2, height - 70, "महाराष्ट्र शासन")
        
        p.setFont("Helvetica", 11)
        p.drawCentredString(width/2, height - 90, "DEPARTMENT OF PUBLIC HEALTH")
        p.setFont("Helvetica", 10)
        p.drawCentredString(width/2, height - 105, "सार्वजनिक आरोग्य विभाग")
        
        # Gram Panchayat
        p.setFont("Helvetica-Bold", 14)
        p.drawCentredString(width/2, height - 130, "GRAM PANCHAYAT TALANDAGE")
        p.setFont("Helvetica", 11)
        p.drawCentredString(width/2, height - 148, "ग्रामपंचायत तळंदगे")
        
        # Certificate Type
        cert_type_marathi = {
            'birth': 'BIRTH CERTIFICATE / जन्म प्रमाणपत्र',
            'death': 'DEATH CERTIFICATE / मृत्यू प्रमाणपत्र',
            'marriage': 'MARRIAGE CERTIFICATE / विवाह प्रमाणपत्र',
            'residence': 'RESIDENCE CERTIFICATE / निवास प्रमाणपत्र',
            'income': 'INCOME CERTIFICATE / उत्पन्न प्रमाणपत्र',
            'caste': 'CASTE CERTIFICATE / जात प्रमाणपत्र'
        }
        
        p.setFont("Helvetica-Bold", 16)
        cert_type = cert_type_marathi.get(cert['certificate_type'], cert['certificate_type'].upper())
        p.drawCentredString(width/2, height - 175, cert_type)
        
        # Legal text
        p.setFont("Helvetica", 7)
        p.drawCentredString(width/2, height - 195, "(ISSUED UNDER THE REGISTRATION OF BIRTHS & DEATHS ACT, 1969)")
        
        # Content
        y = height - 230
        leftX = 60
        lineHeight = 18
        
        p.setFont("Helvetica-Bold", 9)
        p.drawString(leftX, y, "REGISTRATION NUMBER / नोंदणी क्रमांक:")
        p.setFont("Helvetica", 9)
        p.drawString(leftX + 200, y, cert['id'][:20])
        
        y -= lineHeight
        p.setFont("Helvetica-Bold", 9)
        p.drawString(leftX, y, "APPLICANT NAME / अर्जदाराचे नाव:")
        p.setFont("Helvetica", 9)
        p.drawString(leftX + 200, y, cert['applicant_name'])
        
        # Details
        y -= lineHeight + 10
        p.setFont("Helvetica-Bold", 9)
        p.drawString(leftX, y, "Certificate Details:")
        y -= 20
        
        p.setFont("Helvetica", 9)
        for key, value in cert['details'].items():
            field_name = key.replace('_', ' ').title()
            p.drawString(leftX, y, f"{field_name}:")
            p.drawString(leftX + 150, y, str(value))
            y -= 18
            if y < 150:
                break
        
        # Footer
        p.setFont("Helvetica", 8)
        p.drawString(60, 80, f"Date of Issue: {datetime.now().strftime('%d/%m/%Y')}")
        
        # Signature
        p.setFont("Helvetica-Bold", 9)
        p.drawString(width - 200, 100, "Authorized Signature")
        p.drawString(width - 200, 85, "निर्गमित प्राधिकार")
        
        # Official Seal placeholder
        p.circle(width - 150, 120, 30)
        p.stroke()
        p.setFont("Helvetica", 7)
        p.drawString(width - 170, 118, "OFFICIAL SEAL")
        
        p.showPage()
        p.save()
        
        buffer.seek(0)
        return StreamingResponse(
            buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename=certificate_{cert_id}.pdf"}
        )
    except Exception as e:
        logger.error(f"Error generating certificate: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error generating certificate: {str(e)}")

# ============= Grievance Routes =============

@api_router.post("/grievances")
async def create_grievance(grievance: GrievanceCreate, current_user: dict = Depends(get_current_user)):
    griev_obj = Grievance(
        user_id=current_user["id"],
        subject=grievance.subject,
        description=grievance.description
    )
    
    griev_dict = griev_obj.model_dump()
    griev_dict['created_at'] = griev_dict['created_at'].isoformat()
    griev_dict['updated_at'] = griev_dict['updated_at'].isoformat()
    await db.grievances.insert_one(griev_dict)
    
    return {"message": "Grievance submitted successfully", "grievance_id": griev_obj.id}

@api_router.get("/grievances")
async def get_grievances(current_user: dict = Depends(get_current_user)):
    if current_user["role"] == "admin":
        grievances = await db.grievances.find({}, {"_id": 0}).to_list(1000)
    else:
        grievances = await db.grievances.find(
            {"user_id": current_user["id"]},
            {"_id": 0}
        ).to_list(100)
    return grievances

@api_router.put("/grievances/{grievance_id}")
async def update_grievance(grievance_id: str, update: GrievanceUpdate, current_user: dict = Depends(get_admin_user)):
    result = await db.grievances.update_one(
        {"id": grievance_id},
        {
            "$set": {
                "status": update.status,
                "admin_response": update.admin_response,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }
        }
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Grievance not found")
    
    return {"message": "Grievance updated successfully"}

# ============= House Number Request Routes =============

@api_router.post("/house-number-requests")
async def create_house_number_request(request: HouseNumberRequestCreate, current_user: dict = Depends(get_current_user)):
    req_obj = HouseNumberRequest(
        user_id=current_user["id"],
        property_address=request.property_address
    )
    
    req_dict = req_obj.model_dump()
    req_dict['created_at'] = req_dict['created_at'].isoformat()
    await db.house_number_requests.insert_one(req_dict)
    
    return {"message": "House number request submitted", "request_id": req_obj.id}

@api_router.get("/house-number-requests")
async def get_house_number_requests(current_user: dict = Depends(get_current_user)):
    if current_user["role"] == "admin":
        requests = await db.house_number_requests.find({}, {"_id": 0}).to_list(1000)
    else:
        requests = await db.house_number_requests.find(
            {"user_id": current_user["id"]},
            {"_id": 0}
        ).to_list(100)
    return requests

@api_router.post("/house-number-requests/approve/{request_id}")
async def approve_house_number_request(request_id: str, house_number: str = Form(...), current_user: dict = Depends(get_admin_user)):
    result = await db.house_number_requests.update_one(
        {"id": request_id},
        {
            "$set": {
                "status": RequestStatus.APPROVED,
                "assigned_number": house_number,
                "approved_at": datetime.now(timezone.utc).isoformat()
            }
        }
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Request not found")
    
    return {"message": "House number assigned successfully", "house_number": house_number}

# ============= Admin Routes =============

@api_router.get("/admin/dashboard")
async def get_admin_dashboard(current_user: dict = Depends(get_admin_user)):
    total_users = await db.users.count_documents({"role": "user"})
    total_properties = await db.properties.count_documents({})
    pending_certificates = await db.certificates.count_documents({"status": RequestStatus.PENDING})
    pending_grievances = await db.grievances.count_documents({"status": GrievanceStatus.PENDING})
    pending_water_requests = await db.water_connection_requests.count_documents({"status": RequestStatus.PENDING})
    pending_house_requests = await db.house_number_requests.count_documents({"status": RequestStatus.PENDING})
    
    return {
        "total_users": total_users,
        "total_properties": total_properties,
        "pending_certificates": pending_certificates,
        "pending_grievances": pending_grievances,
        "pending_water_requests": pending_water_requests,
        "pending_house_requests": pending_house_requests
    }

@api_router.post("/admin/import-properties", status_code=201)
async def import_properties(current_user: dict = Depends(get_admin_user)):
    """Import properties from the dataset - this would be called once to populate the database"""
    # This is a placeholder - in production, you would upload the Excel file
    # For now, we'll create a few sample properties
    sample_properties = [
        {
            "id": str(uuid.uuid4()),
            "survey_number": "1-0",
            "owner_name": "राजेश पाटील",
            "street_name": "मुख्य रस्ता",
            "property_description": "निवासी घर",
            "year_of_construction": 1993,
            "area_sqft": 704.0,
            "area_sqm": 65.0,
            "road_rate": 1550.0,
            "house_rate": 100.0,
            "capital_value": 70400.0,
            "tax_rate": 2.5,
            "tax_amount": 1760.0,
            "payment_status": PaymentStatus.PENDING,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    if await db.properties.count_documents({}) == 0:
        await db.properties.insert_many(sample_properties)
        return {"message": "Properties imported successfully", "count": len(sample_properties)}
    else:
        return {"message": "Properties already exist", "count": await db.properties.count_documents({})}

@api_router.get("/admin/users")
async def get_all_users(current_user: dict = Depends(get_admin_user)):
    """Get all users - admin only"""
    users = await db.users.find({}, {"_id": 0, "hashed_password": 0}).to_list(1000)
    return users

# ============= Include Router =============

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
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

@app.on_event("startup")
async def startup_event():
    # Create default admin user if not exists
    admin = await db.users.find_one({"email": "admin@grampanchayat.com"})
    if not admin:
        admin_user = {
            "id": str(uuid.uuid4()),
            "email": "admin@grampanchayat.com",
            "hashed_password": get_password_hash("admin123"),
            "full_name": "Admin User",
            "phone": "9999999999",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(admin_user)
        logger.info("Default admin user created: admin@grampanchayat.com / admin123")