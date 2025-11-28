const { MongoClient } = require('mongodb');
const db = require('./models');
const { User, Family, Property, WaterConnection } = db;
const { sequelize } = require('./config/database');
const bcrypt = require('bcryptjs');

const MONGO_URL = 'mongodb://localhost:27017';
const MONGO_DB = 'gram_panchayat_db';

async function migrateData() {
  console.log('🚀 Starting MongoDB to MySQL migration...\n');
  
  const mongoClient = new MongoClient(MONGO_URL);
  
  try {
    // Connect to MongoDB
    await mongoClient.connect();
    console.log('✅ Connected to MongoDB');
    
    const mongodb = mongoClient.db(MONGO_DB);
    
    // Test MySQL connection
    await sequelize.authenticate();
    console.log('✅ Connected to MySQL');
    
    // Sync all models
    await sequelize.sync({ alter: true });
    console.log('✅ MySQL tables synchronized\n');
    
    // Migrate Users
    console.log('📥 Migrating Users...');
    const mongoUsers = await mongodb.collection('users').find().toArray();
    let usersCount = 0;
    
    for (const mongoUser of mongoUsers) {
      try {
        await User.create({
          id: mongoUser.id,
          email: mongoUser.email,
          password: mongoUser.password, // Already hashed
          fullName: mongoUser.full_name,
          phone: mongoUser.phone,
          role: mongoUser.role || 'user',
          familyId: mongoUser.family_id || null,
          aadhaarNumber: mongoUser.aadhaar_number || null,
          dateOfBirth: mongoUser.date_of_birth || null,
          gender: mongoUser.gender || null,
          fatherName: mongoUser.father_name || null,
          motherName: mongoUser.mother_name || null,
          spouseName: mongoUser.spouse_name || null,
          houseNumber: mongoUser.house_number || null,
          streetName: mongoUser.street_name || null,
          village: mongoUser.village || 'तळंदगे',
          taluka: mongoUser.taluka || 'हातकणंगले',
          district: mongoUser.district || 'कोल्हापूर',
          state: mongoUser.state || 'महाराष्ट्र',
          pincode: mongoUser.pincode || null
        });
        usersCount++;
      } catch (err) {
        console.log(`  ⚠️ Skipping user ${mongoUser.email}: ${err.message}`);
      }
    }
    console.log(`✅ Migrated ${usersCount} users\n`);
    
    // Migrate Families
    console.log('📥 Migrating Families...');
    const mongoFamilies = await mongodb.collection('families').find().toArray();
    let familiesCount = 0;
    
    for (const mongoFamily of mongoFamilies) {
      try {
        await Family.create({
          id: mongoFamily.id,
          familyName: mongoFamily.family_name,
          headOfFamily: mongoFamily.head_of_family,
          members: mongoFamily.members || [],
          properties: mongoFamily.properties || [],
          waterConnections: mongoFamily.water_connections || []
        });
        familiesCount++;
      } catch (err) {
        console.log(`  ⚠️ Skipping family ${mongoFamily.family_name}: ${err.message}`);
      }
    }
    console.log(`✅ Migrated ${familiesCount} families\n`);
    
    // Migrate Properties
    console.log('📥 Migrating Properties...');
    const mongoProperties = await mongodb.collection('properties').find().toArray();
    let propertiesCount = 0;
    
    for (const mongoProp of mongoProperties) {
      try {
        await Property.create({
          id: mongoProp.id,
          surveyNumber: mongoProp.survey_number,
          ownerName: mongoProp.owner_name,
          streetName: mongoProp.street_name,
          areaSqft: mongoProp.area_sqft,
          width: mongoProp.width,
          height: mongoProp.height,
          taxAmount: mongoProp.tax_amount,
          taxRate: mongoProp.tax_rate || 2.5,
          paymentStatus: mongoProp.payment_status || 'unpaid',
          familyId: mongoProp.family_id || null
        });
        propertiesCount++;
      } catch (err) {
        // console.log(`  ⚠️ Skipping property ${mongoProp.survey_number}: ${err.message}`);
      }
    }
    console.log(`✅ Migrated ${propertiesCount} properties\n`);
    
    // Create Kamble family test user
    console.log('📥 Creating Kamble family test user...');
    
    // Find a Kamble family from properties
    const kambleFamily = mongoFamilies.find(f => 
      f.family_name && f.family_name.toLowerCase().includes('kamble')
    );
    
    if (kambleFamily) {
      const hashedPassword = await bcrypt.hash('kamble123', 10);
      const kambleUser = await User.create({
        email: 'kamble@grampanchayat.com',
        password: hashedPassword,
        fullName: 'Kamble Family',
        phone: '9876543210',
        role: 'user',
        familyId: kambleFamily.id,
        village: 'तळंदगे',
        taluka: 'हातकणंगले',
        district: 'कोल्हापूर',
        state: 'महाराष्ट्र'
      });
      console.log(`✅ Created Kamble user: kamble@grampanchayat.com / kamble123`);
      console.log(`   Family ID: ${kambleFamily.id}`);
      console.log(`   Properties: ${kambleFamily.properties.length}\n`);
    } else {
      console.log('  ⚠️ No Kamble family found in data\n');
    }
    
    // Summary
    console.log('\n🎉 Migration Complete!');
    console.log('='.repeat(50));
    console.log(`Users migrated: ${usersCount}`);
    console.log(`Families migrated: ${familiesCount}`);
    console.log(`Properties migrated: ${propertiesCount}`);
    console.log('='.repeat(50));
    console.log('\nTest Accounts:');
    console.log('Admin: admin@grampanchayat.com / admin123');
    console.log('Kamble: kamble@grampanchayat.com / kamble123');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoClient.close();
    await sequelize.close();
    process.exit(0);
  }
}

// Run migration
migrateData();
