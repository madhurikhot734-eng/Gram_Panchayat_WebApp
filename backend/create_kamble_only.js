const bcrypt = require('bcryptjs');
const { User, Family, Property, WaterConnection } = require('./models');
const { v4: uuidv4 } = require('uuid');

async function createKambleFamily() {
  console.log('🏠 Creating Kamble Family Data...\n');
  
  try {
    // Step 1: Create Kamble Family
    const familyId = uuidv4();
    const family = await Family.create({
      id: familyId,
      familyName: 'कांबळे कुटुंब',
      headOfFamily: 'Madhukar Shivaji Kamble'
    });
    console.log('✅ Created Family: कांबळे कुटुंब');
    console.log(`   Family ID: ${familyId}\n`);
    
    // Step 2: Create Property - House Number 1248
    const propertyId = uuidv4();
    const property = await Property.create({
      id: propertyId,
      surveyNumber: '1248',
      ownerName: 'Madhukar Shivaji Kamble',
      streetName: 'तळंदगे',
      areaSqft: 1500, // Example area
      width: 30,
      height: 50,
      taxAmount: 3750, // 30 * 50 * 2.5
      taxRate: 2.5,
      paymentStatus: 'pending',
      familyId: familyId
    });
    console.log('✅ Created Property: House 1248');
    console.log(`   Tax Amount: ₹${property.taxAmount}`);
    console.log(`   Status: Unpaid\n`);
    
    // Step 3: Create Water Connection for House 1248
    const waterConnectionId = uuidv4();
    const waterConnection = await WaterConnection.create({
      id: waterConnectionId,
      connectionNumber: 'WC-1248',
      ownerName: 'Madhukar Shivaji Kamble',
      houseNumber: '1248',
      connectionType: 'residential',
      taxAmount: 1000,
      paymentStatus: 'pending',
      familyId: familyId
    });
    console.log('✅ Created Water Connection: WC-1248');
    console.log(`   Tax Amount: ₹${waterConnection.taxAmount}`);
    console.log(`   Status: Unpaid\n`);
    
    // Step 4: Create Family Members (Users)
    const password = await bcrypt.hash('kamble123', 10);
    
    // Main member - Madhukar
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
    console.log('✅ Created User: Madhukar Shivaji Kamble');
    console.log('   Email: madhukar.kamble@gmail.com');
    console.log('   Password: kamble123\n');
    
    // Wife - Surekha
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
    console.log('✅ Created User: Surekha Madhukar Kamble');
    console.log('   Email: surekha.kamble@gmail.com');
    console.log('   Password: kamble123\n');
    
    // Daughter 1 - Rutuja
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
    console.log('✅ Created User: Rutuja Madhukar Kamble');
    console.log('   Email: rutuja.kamble@gmail.com');
    console.log('   Password: kamble123\n');
    
    // Daughter 2 - Sayali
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
    console.log('✅ Created User: Sayali Madhukar Kamble');
    console.log('   Email: sayali.kamble@gmail.com');
    console.log('   Password: kamble123\n');
    
    // Son - Omkar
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
    console.log('✅ Created User: Omkar Madhukar Kamble');
    console.log('   Email: omkar.kamble@gmail.com');
    console.log('   Password: kamble123\n');
    
    // Create Admin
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
    console.log('✅ Created Admin User');
    console.log('   Email: admin@grampanchayat.com');
    console.log('   Password: admin123\n');
    
    console.log('='.repeat(60));
    console.log('🎉 Kamble Family Setup Complete!');
    console.log('='.repeat(60));
    console.log('Family: कांबळे कुटुंब (Kamble Family)');
    console.log('Members: 5 (All linked to same family)');
    console.log('Property: House 1248 (Tax: ₹3,750)');
    console.log('Water Connection: WC-1248 (Tax: ₹1,000)');
    console.log('Total Tax Due: ₹4,750');
    console.log('='.repeat(60));
    console.log('\n📝 Login Credentials (All use: kamble123):');
    console.log('1. madhukar.kamble@gmail.com');
    console.log('2. surekha.kamble@gmail.com');
    console.log('3. rutuja.kamble@gmail.com');
    console.log('4. sayali.kamble@gmail.com');
    console.log('5. omkar.kamble@gmail.com');
    console.log('\n✅ Family-wide payment enabled: When ONE pays, ALL see it as paid!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createKambleFamily();
