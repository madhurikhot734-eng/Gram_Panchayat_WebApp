const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { User, Family, Property, WaterConnection } = require('../models');
const { v4: uuidv4 } = require('uuid');

// Setup test data - Kamble Family
router.post('/create-test-data', async (req, res) => {
  try {
    console.log('🚀 Starting test data creation...');

    // Check if Kamble family already exists
    const existingFamily = await Family.findOne({
      where: { headOfFamily: 'मधुकर शिवाजी कांबळे' }
    });

    if (existingFamily) {
      return res.json({
        success: true,
        message: 'कांबळे कुटुंब आधीच अस्तित्वात आहे! (Kamble family already exists)',
        familyId: existingFamily.id,
        note: 'You can login with existing credentials'
      });
    }

    // 1. CREATE FAMILY
    const family = await Family.create({
      id: uuidv4(),
      familyName: 'कांबळे कुटुंब',
      headOfFamily: 'मधुकर शिवाजी कांबळे'
    });

    console.log('✅ Family created:', family.id);

    // 2. CREATE PASSWORD HASH
    const hashedPassword = await bcrypt.hash('kamble123', 10);

    // 3. CREATE ALL FAMILY MEMBERS
    const members = [];

    // Madhukar (Head)
    const madhukar = await User.create({
      id: uuidv4(),
      email: 'madhukar.kamble@gmail.com',
      password: hashedPassword,
      fullName: 'मधुकर शिवाजी कांबळे',
      phone: '9876543210',
      role: 'user',
      familyId: family.id,
      village: 'तळंदगे',
      taluka: 'हातकणंगले',
      district: 'कोल्हापूर',
      state: 'महाराष्ट्र',
      fatherName: 'शिवाजी कांबळे'
    });
    members.push(madhukar);

    // Surekha (Wife)
    const surekha = await User.create({
      id: uuidv4(),
      email: 'surekha.kamble@gmail.com',
      password: hashedPassword,
      fullName: 'सुरेखा मधुकर कांबळे',
      phone: '9876543211',
      role: 'user',
      familyId: family.id,
      village: 'तळंदगे',
      taluka: 'हातकणंगले',
      district: 'कोल्हापूर',
      state: 'महाराष्ट्र',
      fatherName: 'राजू पाटील',
      spouseName: 'मधुकर शिवाजी कांबळे'
    });
    members.push(surekha);

    // Ruruja (Daughter)
    const ruruja = await User.create({
      id: uuidv4(),
      email: 'ruruja.kamble@gmail.com',
      password: hashedPassword,
      fullName: 'रुरुजा मधुकर कांबळे',
      phone: '9876543212',
      role: 'user',
      familyId: family.id,
      village: 'तळंदगे',
      taluka: 'हातकणंगले',
      district: 'कोल्हापूर',
      state: 'महाराष्ट्र',
      fatherName: 'मधुकर शिवाजी कांबळे',
      motherName: 'सुरेखा मधुकर कांबळे'
    });
    members.push(ruruja);

    // Sayali (Daughter)
    const sayali = await User.create({
      id: uuidv4(),
      email: 'sayali.kamble@gmail.com',
      password: hashedPassword,
      fullName: 'सायली मधुकर कांबळे',
      phone: '9876543213',
      role: 'user',
      familyId: family.id,
      village: 'तळंदगे',
      taluka: 'हातकणंगले',
      district: 'कोल्हापूर',
      state: 'महाराष्ट्र',
      fatherName: 'मधुकर शिवाजी कांबळे',
      motherName: 'सुरेखा मधुकर कांबळे'
    });
    members.push(sayali);

    // Omkar (Son)
    const omkar = await User.create({
      id: uuidv4(),
      email: 'omkar.kamble@gmail.com',
      password: hashedPassword,
      fullName: 'ओमकर मधुकर कांबळे',
      phone: '9876543214',
      role: 'user',
      familyId: family.id,
      village: 'तळंदगे',
      taluka: 'हातकणंगले',
      district: 'कोल्हापूर',
      state: 'महाराष्ट्र',
      fatherName: 'मधुकर शिवाजी कांबळे',
      motherName: 'सुरेखा मधुकर कांबळे'
    });
    members.push(omkar);

    console.log('✅ Created 5 family members');

    // 4. CREATE PROPERTIES
    const property1 = await Property.create({
      id: uuidv4(),
      streetName: 'मुख्य रस्ता, कांबळे वाडा',
      surveyNumber: '123/A',
      propertyNumber: 'P-KAM-001',
      ownerName: 'मधुकर शिवाजी कांबळे',
      areaSqft: 1500.00,
      taxAmount: 5000.00,
      paymentStatus: 'pending',
      familyId: family.id
    });

    const property2 = await Property.create({
      id: uuidv4(),
      streetName: 'गणेश गल्ली',
      surveyNumber: '124/B',
      propertyNumber: 'P-KAM-002',
      ownerName: 'मधुकर शिवाजी कांबळे',
      areaSqft: 1200.00,
      taxAmount: 4000.00,
      paymentStatus: 'pending',
      familyId: family.id
    });

    console.log('✅ Created 2 properties');

    // 5. CREATE WATER CONNECTIONS
    const water1 = await WaterConnection.create({
      id: uuidv4(),
      connectionNumber: 'WC-KAM-001',
      connectionType: 'Domestic',
      monthlyCharge: 1000.00,
      paymentStatus: 'pending',
      familyId: family.id
    });

    const water2 = await WaterConnection.create({
      id: uuidv4(),
      connectionNumber: 'WC-KAM-002',
      connectionType: 'Domestic',
      monthlyCharge: 1000.00,
      paymentStatus: 'pending',
      familyId: family.id
    });

    console.log('✅ Created 2 water connections');

    // SUCCESS RESPONSE
    res.json({
      success: true,
      message: '✅ कांबळे कुटुंब तयार केले! (Kamble Family Created Successfully)',
      data: {
        family: {
          id: family.id,
          name: family.familyName,
          head: family.headOfFamily
        },
        members: members.map(m => ({
          name: m.fullName,
          email: m.email,
          phone: m.phone
        })),
        properties: [
          { number: property1.propertyNumber, tax: property1.taxAmount },
          { number: property2.propertyNumber, tax: property2.taxAmount }
        ],
        waterConnections: [
          { number: water1.connectionNumber, charge: water1.monthlyCharge },
          { number: water2.connectionNumber, charge: water2.monthlyCharge }
        ],
        loginCredentials: {
          password: 'kamble123',
          members: [
            'madhukar.kamble@gmail.com',
            'surekha.kamble@gmail.com',
            'ruruja.kamble@gmail.com',
            'sayali.kamble@gmail.com',
            'omkar.kamble@gmail.com'
          ]
        }
      },
      instructions: {
        step1: 'Go to https://gramserve.preview.emergentagent.com',
        step2: 'Login with any of the email addresses listed above',
        step3: 'Use password: kamble123',
        step4: 'Go to कर भुगतान tab to see properties',
        step5: 'Test payment features!'
      }
    });

  } catch (error) {
    console.error('❌ Setup error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      details: error.toString()
    });
  }
});

// Check setup status
router.get('/check-setup', async (req, res) => {
  try {
    const family = await Family.findOne({
      where: { headOfFamily: 'मधुकर शिवाजी कांबळे' }
    });

    if (!family) {
      return res.json({
        setup: false,
        message: 'कांबळे कुटुंब अस्तित्वात नाही. /api/setup/create-test-data वापरा'
      });
    }

    const members = await User.count({ where: { familyId: family.id } });
    const properties = await Property.count({ where: { familyId: family.id } });
    const waters = await WaterConnection.count({ where: { familyId: family.id } });

    res.json({
      setup: true,
      message: '✅ कांबळे कुटुंब तयार आहे!',
      data: {
        familyId: family.id,
        familyName: family.familyName,
        members: members,
        properties: properties,
        waterConnections: waters
      },
      loginInfo: {
        emails: [
          'madhukar.kamble@gmail.com',
          'surekha.kamble@gmail.com',
          'ruruja.kamble@gmail.com',
          'sayali.kamble@gmail.com',
          'omkar.kamble@gmail.com'
        ],
        password: 'kamble123'
      }
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
