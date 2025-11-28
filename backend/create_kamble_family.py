#!/usr/bin/env python3
"""
Quick script to create Kamble family in MongoDB
Run this once to create test data
"""

import asyncio
import os
from datetime import datetime
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
import uuid

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# MongoDB connection
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "gram_panchayat")

async def create_kamble_family():
    # Connect to MongoDB
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    
    print("🔗 Connected to MongoDB")
    
    # Check if family already exists
    existing = await db.users.find_one({"email": "madhukar.kamble@gmail.com"})
    if existing:
        print("⚠️  Kamble family already exists!")
        print(f"✅ Login with: madhukar.kamble@gmail.com / kamble123")
        return
    
    # Create unique family ID
    family_id = str(uuid.uuid4())
    
    # Hash password
    hashed_password = pwd_context.hash("kamble123")
    
    print("👨‍👩‍👧‍👦 Creating Kamble family...")
    
    # Create 5 family members
    members = [
        {
            "id": str(uuid.uuid4()),
            "email": "madhukar.kamble@gmail.com",
            "password": hashed_password,
            "full_name": "मधुकर शिवाजी कांबळे",
            "phone": "9876543210",
            "role": "user",
            "family_id": family_id,
            "village": "तळंदगे",
            "taluka": "हातकणंगले",
            "district": "कोल्हापूर",
            "state": "महाराष्ट्र",
            "father_name": "शिवाजी कांबळे",
            "created_at": datetime.now()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "surekha.kamble@gmail.com",
            "password": hashed_password,
            "full_name": "सुरेखा मधुकर कांबळे",
            "phone": "9876543211",
            "role": "user",
            "family_id": family_id,
            "village": "तळंदगे",
            "taluka": "हातकणंगले",
            "district": "कोल्हापूर",
            "state": "महाराष्ट्र",
            "father_name": "राजू पाटील",
            "spouse_name": "मधुकर शिवाजी कांबळे",
            "created_at": datetime.now()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "ruruja.kamble@gmail.com",
            "password": hashed_password,
            "full_name": "रुरुजा मधुकर कांबळे",
            "phone": "9876543212",
            "role": "user",
            "family_id": family_id,
            "village": "तळंदगे",
            "taluka": "हातकणंगले",
            "district": "कोल्हापूर",
            "state": "महाराष्ट्र",
            "father_name": "मधुकर शिवाजी कांबळे",
            "mother_name": "सुरेखा मधुकर कांबळे",
            "created_at": datetime.now()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "sayali.kamble@gmail.com",
            "password": hashed_password,
            "full_name": "सायली मधुकर कांबळे",
            "phone": "9876543213",
            "role": "user",
            "family_id": family_id,
            "village": "तळंदगे",
            "taluka": "हातकणंगले",
            "district": "कोल्हापूर",
            "state": "महाराष्ट्र",
            "father_name": "मधुकर शिवाजी कांबळे",
            "mother_name": "सुरेखा मधुकर कांबळे",
            "created_at": datetime.now()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "omkar.kamble@gmail.com",
            "password": hashed_password,
            "full_name": "ओमकर मधुकर कांबळे",
            "phone": "9876543214",
            "role": "user",
            "family_id": family_id,
            "village": "तळंदगे",
            "taluka": "हातकणंगले",
            "district": "कोल्हापूर",
            "state": "महाराष्ट्र",
            "father_name": "मधुकर शिवाजी कांबळे",
            "mother_name": "सुरेखा मधुकर कांबळे",
            "created_at": datetime.now()
        }
    ]
    
    # Insert all members
    await db.users.insert_many(members)
    print(f"✅ Created {len(members)} family members")
    
    # Create 2 properties
    properties = [
        {
            "id": str(uuid.uuid4()),
            "street_name": "मुख्य रस्ता, कांबळे वाडा",
            "survey_number": "123/A",
            "property_number": "P-KAM-001",
            "owner_name": "मधुकर शिवाजी कांबळे",
            "area_sqft": 1500.00,
            "tax_amount": 5000.00,
            "payment_status": "pending",
            "family_id": family_id,
            "created_at": datetime.now()
        },
        {
            "id": str(uuid.uuid4()),
            "street_name": "गणेश गल्ली",
            "survey_number": "124/B",
            "property_number": "P-KAM-002",
            "owner_name": "मधुकर शिवाजी कांबळे",
            "area_sqft": 1200.00,
            "tax_amount": 4000.00,
            "payment_status": "pending",
            "family_id": family_id,
            "created_at": datetime.now()
        }
    ]
    
    await db.properties.insert_many(properties)
    print(f"✅ Created {len(properties)} properties")
    
    # Create 2 water connections
    water_connections = [
        {
            "id": str(uuid.uuid4()),
            "connection_number": "WC-KAM-001",
            "connection_type": "Domestic",
            "monthly_charge": 1000.00,
            "payment_status": "pending",
            "family_id": family_id,
            "created_at": datetime.now()
        },
        {
            "id": str(uuid.uuid4()),
            "connection_number": "WC-KAM-002",
            "connection_type": "Domestic",
            "monthly_charge": 1000.00,
            "payment_status": "pending",
            "family_id": family_id,
            "created_at": datetime.now()
        }
    ]
    
    await db.water_connections.insert_many(water_connections)
    print(f"✅ Created {len(water_connections)} water connections")
    
    print("\n" + "="*60)
    print("🎉 SUCCESS! Kamble Family Created!")
    print("="*60)
    print("\n📧 Login Credentials (Password: kamble123):")
    print("   - madhukar.kamble@gmail.com")
    print("   - surekha.kamble@gmail.com")
    print("   - ruruja.kamble@gmail.com")
    print("   - sayali.kamble@gmail.com")
    print("   - omkar.kamble@gmail.com")
    print("\n🌐 Go to: https://gramserve.preview.emergentagent.com")
    print("   Login and test!")
    print("="*60)
    
    client.close()

if __name__ == "__main__":
    asyncio.run(create_kamble_family())
