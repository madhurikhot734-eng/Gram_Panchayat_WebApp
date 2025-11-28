const { MongoClient } = require('mongodb');
const { User, Family, Property } = require('./models');
const { sequelize } = require('./config/database');
const bcrypt = require('bcryptjs');

const MONGO_URL = 'mongodb://localhost:27017';
const MONGO_DB = 'gram_panchayat_db';

async function fixCompleteData() {
  console.log('🔧 Fixing all data and linking properties to families...\n');
  
  const mongoClient = new MongoClient(MONGO_URL);
  
  try {
    await mongoClient.connect();
    const mongodb = mongoClient.db(MONGO_DB);
    
    console.log('Step 1: Updating properties with family IDs...');
    const mongoFamilies = await mongodb.collection('families').find().toArray();
    
    let linkedCount = 0;
    for (const family of mongoFamilies) {
      if (family.properties && family.properties.length > 0) {
        // Update all properties in this family
        for (const propertyId of family.properties) {
          try {
            await Property.update(
              { familyId: family.id },
              { where: { id: propertyId } }
            );
            linkedCount++;
          } catch (err) {
            // Property might not exist, skip
          }
        }
        console.log(`  ✅ Linked ${family.properties.length} properties to ${family.family_name}`);
      }
    }
    console.log(`✅ Total properties linked: ${linkedCount}\n`);
    
    // Step 2: Create Kamble family user
    console.log('Step 2: Creating Kamble family user...');
    
    // Find a family with many properties
    const bigFamily = mongoFamilies.find(f => 
      f.properties && f.properties.length > 5
    );
    
    if (bigFamily) {
      const kambleHash = await bcrypt.hash('kamble123', 10);
      
      // Check if user already exists
      const existingKamble = await User.findOne({ where: { email: 'madhukar.kamble@gmail.com' } });
      
      if (existingKamble) {
        await User.update(
          { 
            password: kambleHash,
            familyId: bigFamily.id,
            fullName: 'Madhukar Kamble'
          },
          { where: { email: 'madhukar.kamble@gmail.com' } }
        );
        console.log('✅ Updated existing Kamble user');
      } else {
        await User.create({
          email: 'madhukar.kamble@gmail.com',
          password: kambleHash,
          fullName: 'Madhukar Kamble',
          phone: '9876543210',
          role: 'user',
          familyId: bigFamily.id,
          village: 'तळंदगे',
          taluka: 'हातकणंगले',
          district: 'कोल्हापूर',
          state: 'महाराष्ट्र'
        });
        console.log('✅ Created new Kamble user');
      }
      
      console.log(`   Email: madhukar.kamble@gmail.com`);
      console.log(`   Password: kamble123`);
      console.log(`   Family: ${bigFamily.family_name}`);
      console.log(`   Properties: ${bigFamily.properties.length}\n`);
    }
    
    // Step 3: Summary
    const totalUsers = await User.count();
    const totalFamilies = await Family.count();
    const totalProperties = await Property.count();
    const linkedProperties = await Property.count({ where: { familyId: { [require('sequelize').Op.ne]: null } } });
    
    console.log('\n🎉 Data Fix Complete!');
    console.log('='.repeat(60));
    console.log(`Total Users: ${totalUsers}`);
    console.log(`Total Families: ${totalFamilies}`);
    console.log(`Total Properties: ${totalProperties}`);
    console.log(`Properties linked to families: ${linkedProperties}`);
    console.log('='.repeat(60));
    console.log('\n📝 Test Accounts:');
    console.log('Admin: admin@grampanchayat.com / admin123');
    console.log('Kamble: madhukar.kamble@gmail.com / kamble123');
    console.log('Demo: demo@grampanchayat.com / demo123');
    console.log('Test: test@grampanchayat.com / test123');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoClient.close();
    await sequelize.close();
    process.exit(0);
  }
}

fixCompleteData();
