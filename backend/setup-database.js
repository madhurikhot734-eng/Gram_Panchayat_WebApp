const { sequelize } = require('./config/database');
const {
  User,
  Family,
  Property,
  WaterConnection,
  Certificate,
  Grievance,
  HouseNumberRequest,
  WaterConnectionRequest,
  Payment,
  PartialPayment,
  BirthRegistration,
  DeathRegistration,
  MarriageRegistration
} = require('./models');

async function setupDatabase() {
  try {
    console.log('🔧 Setting up database tables...\n');
    
    // Test connection
    await sequelize.authenticate();
    console.log('✅ MySQL connection successful!\n');
    
    // Create all tables
    await sequelize.sync({ force: false, alter: true });
    console.log('✅ All tables created successfully!\n');
    
    console.log('📊 Tables created:');
    console.log('  - users');
    console.log('  - families');
    console.log('  - properties');
    console.log('  - water_connections');
    console.log('  - certificates');
    console.log('  - grievances');
    console.log('  - payments');
    console.log('  - birth_registrations');
    console.log('  - death_registrations');
    console.log('  - marriage_registrations\n');
    
    console.log('✅ Database setup complete!');
    console.log('👉 Now run: node create_kamble_only.js\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

setupDatabase();