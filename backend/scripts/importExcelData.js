const XLSX = require('xlsx');
const { sequelize } = require('../config/database');
const { Property, Family } = require('../models');
const path = require('path');
const fs = require('fs');

async function importExcelData(filePath) {
  try {
    console.log(`📖 Reading Excel file: ${filePath}`);
    
    if (!fs.existsSync(filePath)) {
      console.error(`❌ File not found: ${filePath}`);
      return { imported: 0, skipped: 0 };
    }

    // Read Excel file
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert to JSON, starting from row 9 (skipping 8 header rows)
    const data = XLSX.utils.sheet_to_json(worksheet, { 
      header: 1,
      range: 8, // Skip first 8 rows
      defval: ''
    });

    console.log(`📊 Found ${data.length} rows in Excel`);

    // Check if we need to clear existing data
    const existingCount = await Property.count();
    if (existingCount > 0) {
      console.log(`\n⚠️  Found ${existingCount} existing properties in database.`);
      console.log('Clearing existing data...');
      await Property.destroy({ where: {}, truncate: true });
      await Family.destroy({ where: {}, truncate: true });
      console.log('✅ Existing data cleared.');
    }

    let imported = 0;
    let skipped = 0;
    const familyMapping = new Map();

    // Import data
    for (let i = 0; i < data.length; i++) {
      try {
        const row = data[i];
        
        // Column mapping:
        // 0: Row number (अ.क्र.)
        // 1: Street name (रस्त्याचे नांव)
        // 2: Survey number (सी.टी.सव्हे.नंबर)
        // 3: Property number (मालमत्ता क्रमांक)
        // 4: Owner name (मालकाचे नांव)
        // 5: Occupant name (भोगवटदाराचे नांव)
        // 6: Property description (मालमत्तचे वर्णना)
        // 7: Year of construction (मिळकत बांधकामाचे वर्ष)
        // 8: Area sqft (क्षेत्रफळ चौ.फुट)
        // 9: Area sqm (क्षेत्रफळ चौ.मी)
        // 10: Road rate (रेडीरेकनर दर)
        // 11: House rate (घसारा दर)
        // 12: Capital value (भांडवली मुल्य)
        // 13: Tax rate (कराचा दर)
        // 14: Tax amount (कराची रक्कम)

        const ownerName = row[4] ? String(row[4]).trim() : '';
        
        // Skip if owner name is empty or invalid
        if (!ownerName || ownerName.length < 2) {
          skipped++;
          continue;
        }

        // Create or get family for this owner
        let familyId;
        if (!familyMapping.has(ownerName)) {
          const family = await Family.create({
            familyName: `${ownerName} कुटुंब`,
            headOfFamily: ownerName
          });
          familyId = family.id;
          familyMapping.set(ownerName, familyId);
          console.log(`👨‍👩‍👧‍👦 Created family for: ${ownerName}`);
        } else {
          familyId = familyMapping.get(ownerName);
        }

        // Create property
        const property = await Property.create({
          streetName: row[1] ? String(row[1]).trim() : '',
          surveyNumber: row[2] ? String(row[2]).trim() : '',
          propertyNumber: row[3] ? String(row[3]).trim() : '',
          ownerName: ownerName,
          occupantName: row[5] ? String(row[5]).trim() : '',
          propertyDescription: row[6] ? String(row[6]).trim() : '',
          yearOfConstruction: row[7] ? parseInt(row[7]) : null,
          areaSqft: row[8] ? parseFloat(row[8]) : 0,
          areaSqm: row[9] ? parseFloat(row[9]) : 0,
          roadRate: row[10] ? parseFloat(row[10]) : 0,
          houseRate: row[11] ? parseFloat(row[11]) : 0,
          capitalValue: row[12] ? parseFloat(row[12]) : 0,
          taxRate: row[13] ? parseFloat(row[13]) : 0,
          taxAmount: row[14] ? parseFloat(row[14]) : 0,
          paymentStatus: 'pending',
          familyId: familyId
        });

        imported++;
        
        if (imported % 100 === 0) {
          console.log(`📦 Imported ${imported} properties...`);
        }

      } catch (error) {
        console.error(`❌ Error importing row ${i + 9}:`, error.message);
        skipped++;
      }
    }

    console.log('\n✅ Import completed!');
    console.log(`   ✓ Imported: ${imported} properties`);
    console.log(`   ✗ Skipped: ${skipped} properties`);
    console.log(`   👨‍👩‍👧‍👦 Families created: ${familyMapping.size}`);

    return { imported, skipped, familiesCreated: familyMapping.size };

  } catch (error) {
    console.error('❌ Import error:', error);
    return { imported: 0, skipped: 0, familiesCreated: 0 };
  }
}

async function main() {
  const filePath = process.argv[2] || '/tmp/8.xlsx';
  
  console.log('='.repeat(60));
  console.log('🏛️  Gram Panchayat Property Data Import Tool');
  console.log('='.repeat(60));
  console.log(`📂 File: ${filePath}\n`);

  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ MySQL connection established.\n');

    // Sync models
    await sequelize.sync();
    console.log('✅ Database models synchronized.\n');

    // Import data
    const result = await importExcelData(filePath);
    
    console.log('\n' + '='.repeat(60));
    console.log('📊 Import Summary:');
    console.log(`   Properties imported: ${result.imported}`);
    console.log(`   Properties skipped: ${result.skipped}`);
    console.log(`   Families created: ${result.familiesCreated || 0}`);
    console.log('='.repeat(60));

  } catch (error) {
    console.error('❌ Fatal error:', error);
  } finally {
    await sequelize.close();
    console.log('\n✅ Database connection closed.');
  }
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { importExcelData };
