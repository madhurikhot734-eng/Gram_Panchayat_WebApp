const bcrypt = require('bcryptjs');
const { User, Family, Property, WaterConnection } = require('./models');
const { v4: uuidv4 } = require('uuid');

async function freshSetup() {
  console.log('🔄 Fresh Setup - Clearing and Creating Data...\n');
  
  try {
    // CLEAR EVERYTHING
    console.log('🗑️  Clearing all data...');
    await User.destroy({ where: {}, truncate: true, cascade: true });
    await WaterConnection.destroy({ where: {}, truncate: true, cascade: true });
    await Property.destroy({ where: {}, truncate: true, cascade: true });
    await Family.destroy({ where: {}, truncate: true, cascade: true });
    console.log('✅ All data cleared\n');
    
    // CREATE FAMILY
    const familyId = uuidv4();
    await Family.create({
      id: familyId,
      familyName: 'कांबळे कुटुंब',
      headOfFamily: 'Madhukar Shivaji Kamble'
    });
    console.log('✅ Created Family: कांबळे कुटुंब\n');
    
    // CREATE PROPERTY
    await Property.create({
      id: uuidv4(),
      surveyNumber: '1248',
      ownerName: 'Madhukar Shivaji Kamble',
      streetName: 'तळंदगे',
      areaSqft: 1500,
      width: 30,
      height: 50,
      taxAmount: 3750,
      taxRate: 2.5,
      paymentStatus: 'pending',
      familyId: familyId
    });
    console.log('✅ Created Property: House 1248\n');
    
    // CREATE WATER CONNECTION
    await WaterConnection.create({
      id: uuidv4(),
      connectionNumber: 'WC-1248',
      ownerName: 'Madhukar Shivaji Kamble',
      houseNumber: '1248',
      connectionType: 'residential',
      taxAmount: 1000,
      paymentStatus: 'pending',
      familyId: familyId
    });
    console.log('✅ Created Water Connection: WC-1248\n');
    
    // CREATE USERS
    const password = await bcrypt.hash('kamble123', 10);
    
    await User.create({
      email: 'madhukar.kamble@gmail.com',
      password: password,
      fullName: 'Madhukar Shivaji Kamble',
      phone: '9876543210',
      role: 'user',
      familyId: familyId,
      village: 'तळंदगे',
      taluka: 'हातकणंगले',
      district: 'कोल्हापूर',
      state: 'महाराष्ट्र'
    });
    console.log('✅ Created: Madhukar Shivaji Kamble');
    
    await User.create({
      email: 'surekha.kamble@gmail.com',
      password: password,
      fullName: 'Surekha Madhukar Kamble',
      phone: '9876543211',
      role: 'user',
      familyId: familyId,
      village: 'तळंदगे',
      taluka: 'हातकणंगले',
      district: 'कोल्हापूर',
      state: 'महाराष्ट्र'
    });
    console.log('✅ Created: Surekha Madhukar Kamble');
    
    await User.create({
      email: 'rutuja.kamble@gmail.com',
      password: password,
      fullName: 'Rutuja Madhukar Kamble',
      phone: '9876543212',
      role: 'user',
      familyId: familyId,
      village: 'तळंदगे',
      taluka: 'हातकणंगले',
      district: 'कोल्हापूर',
      state: 'महाराष्ट्र'
    });
    console.log('✅ Created: Rutuja Madhukar Kamble');
    
    await User.create({
      email: 'sayali.kamble@gmail.com',
      password: password,
      fullName: 'Sayali Madhukar Kamble',
      phone: '9876543213',
      role: 'user',
      familyId: familyId,
      village: 'तळंदगे',
      taluka: 'हातकणंगले',
      district: 'कोल्हापूर',
      state: 'महाराष्ट्र'
    });
    console.log('✅ Created: Sayali Madhukar Kamble');
    
    await User.create({
      email: 'omkar.kamble@gmail.com',
      password: password,
      fullName: 'Omkar Madhukar Kamble',
      phone: '9876543214',
      role: 'user',
      familyId: familyId,
      village: 'तळंदगे',
      taluka: 'हातकणंगले',
      district: 'कोल्हापूर',
      state: 'महाराष्ट्र'
    });
    console.log('✅ Created: Omkar Madhukar Kamble\n');
    
    // CREATE ADMIN
    const adminPassword = await bcrypt.hash('admin123', 10);
    await User.create({
      email: 'admin@grampanchayat.com',
      password: adminPassword,
      fullName: 'Admin User',
      phone: '1234567890',
      role: 'admin',
      village: 'तळंदगे',
      taluka: 'हातकणंगले',
      district: 'कोल्हापूर',
      state: 'महाराष्ट्र'
    });
    console.log('✅ Created: Admin User\n');
    
    console.log('='.repeat(60));
    console.log('🎉 SETUP COMPLETE!');
    console.log('='.repeat(60));
    console.log('\n📝 Login Credentials:');
    console.log('   madhukar.kamble@gmail.com / kamble123');
    console.log('   admin@grampanchayat.com / admin123\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Details:', error);
    process.exit(1);
  }
}

freshSetup();