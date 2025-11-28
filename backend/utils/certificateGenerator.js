const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');

/**
 * Generate Maharashtra Government Official Birth Certificate
 */
async function generateBirthCertificate(certificate) {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const width = doc.page.width;
      const height = doc.page.height;
      const details = certificate.details || {};

      // Generate QR Code
      const qrCodeData = `BIRTH-CERT-${certificate.id}-${new Date().getTime()}`;
      const qrCodeBuffer = await QRCode.toBuffer(qrCodeData, { width: 100 });

      // Border
      doc.strokeColor('#000000')
         .lineWidth(2)
         .rect(30, 30, width - 60, height - 60)
         .stroke();

      // Header - Government of Maharashtra
      doc.fontSize(16)
         .font('Helvetica-Bold')
         .fillColor('#000000')
         .text('GOVERNMENT OF MAHARASHTRA', 0, 50, { align: 'center' });

      doc.fontSize(12)
         .font('Helvetica')
         .text('महाराष्ट्र शासन', 0, 70, { align: 'center' });

      doc.fontSize(11)
         .text('DEPARTMENT OF PUBLIC HEALTH', 0, 90, { align: 'center' });
      
      doc.fontSize(10)
         .text('सार्वजनिक आरोग्य विभाग', 0, 105, { align: 'center' });

      // Gram Panchayat Details
      doc.fontSize(14)
         .font('Helvetica-Bold')
         .text('GRAM PANCHAYAT TALANDAGE', 0, 130, { align: 'center' });
      
      doc.fontSize(11)
         .font('Helvetica')
         .text('ग्रामपंचायत तळंदगे', 0, 148, { align: 'center' });

      // Certificate Title
      doc.fontSize(16)
         .font('Helvetica-Bold')
         .text('BIRTH CERTIFICATE', 0, 175, { align: 'center' });
      
      doc.fontSize(13)
         .text('जन्म प्रमाणपत्र', 0, 195, { align: 'center' });

      doc.fontSize(8)
         .font('Helvetica')
         .text('(FORM 1 / फॉर्म 1)', 0, 212, { align: 'center' });

      // Legal Basis
      doc.fontSize(7)
         .text('(ISSUED UNDER SECTION 12/17 OF THE REGISTRATION OF BIRTHS & DEATHS ACT, 1969', 50, 230, { width: width - 100, align: 'center' });
      doc.text('AND RULE 8/13 OF THE MAHARASHTRA REGISTRATION OF BIRTHS AND DEATHS RULES 2000)', 50, 240, { width: width - 100, align: 'center' });
      
      doc.fontSize(7)
         .text('जन्म आणि मृत्यू नोंदणी अधिनियम, १९६९ च्या कलम १२/१७ अन्वये व महाराष्ट्र जन्म आणि मृत्यू नोंदणी नियम २००० च्या नियम ८/१३ अन्वये देण्यात', 50, 250, { width: width - 100, align: 'center' });

      // Certification Statement
      doc.fontSize(8)
         .font('Helvetica')
         .text('THIS IS TO CERTIFY THAT THE FOLLOWING INFORMATION HAS BEEN TAKEN FROM THE ORIGINAL RECORD', 50, 270, { width: width - 100, align: 'center' });
      doc.text('OF BIRTH WHICH IS THE REGISTER FOR GRAM PANCHAYAT TALANDAGE OF DISTRICT KOLHAPUR', 50, 280, { width: width - 100, align: 'center' });

      // Main Content - Two Column Layout
      let y = 310;
      const leftX = 60;
      const rightX = 320;
      const lineHeight = 18;

      // Left Column
      doc.fontSize(9)
         .font('Helvetica-Bold')
         .text('REGISTRATION NUMBER / नोंदणी क्रमांक:', leftX, y);
      doc.font('Helvetica')
         .text(certificate.registrationNumber || details.registration_number || 'N/A', leftX + 180, y);

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('DATE OF REGISTRATION / नोंदणी दिनांक:', leftX, y);
      doc.font('Helvetica')
         .text(new Date(certificate.createdAt || certificate.created_at).toLocaleDateString('en-IN'), leftX + 180, y);

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('NAME OF CHILD / बालकाचे नाव:', leftX, y);
      doc.font('Helvetica')
         .text(details.child_name || certificate.applicantName || certificate.applicant_name, leftX + 180, y, { width: 200 });

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('SEX / लिंग:', leftX, y);
      doc.font('Helvetica')
         .text(details.sex || details.gender || 'Male', leftX + 180, y);

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('DATE OF BIRTH / जन्मतारीख:', leftX, y);
      doc.font('Helvetica')
         .text(details.birth_date || details.date_of_birth || 'N/A', leftX + 180, y);

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('TIME OF BIRTH / जन्मवेळ:', leftX, y);
      doc.font('Helvetica')
         .text(details.birth_time || details.time_of_birth || 'N/A', leftX + 180, y);

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('PLACE OF BIRTH / जन्माचे ठिकाण:', leftX, y);
      doc.font('Helvetica')
         .text(details.birth_place || details.place_of_birth || 'Talandage', leftX + 180, y);

      y += lineHeight + 10;
      doc.font('Helvetica-Bold')
         .text('MOTHER\\'S FULL NAME / आईचे पूर्ण नाव:', leftX, y);
      doc.font('Helvetica')
         .text(details.mother_name || 'N/A', leftX + 180, y, { width: 200 });

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('MOTHER\\'S AADHAAR / आईचा आधार क्र:', leftX, y);
      doc.font('Helvetica')
         .text(details.mother_aadhaar || 'XXXX-XXXX-XXXX', leftX + 180, y);

      y += lineHeight + 10;
      doc.font('Helvetica-Bold')
         .text('FATHER\\'S FULL NAME / वडिलांचे पूर्ण नाव:', leftX, y);
      doc.font('Helvetica')
         .text(details.father_name || 'N/A', leftX + 180, y, { width: 200 });

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('FATHER\\'S AADHAAR / वडिलांचा आधार क्र:', leftX, y);
      doc.font('Helvetica')
         .text(details.father_aadhaar || 'XXXX-XXXX-XXXX', leftX + 180, y);

      // Address Section
      y += lineHeight + 15;
      doc.font('Helvetica-Bold')
         .text('PERMANENT ADDRESS / कायमस्वरूपी पत्ता:', leftX, y);
      
      y += lineHeight;
      doc.font('Helvetica')
         .text(details.address || details.permanent_address || 'Talandage, Tal. Hatkanangale, Dist. Kolhapur', leftX, y, { width: width - 120 });

      if (details.village) {
        y += lineHeight;
        doc.text(`Village/City: ${details.village}`, leftX, y);
      }
      
      if (details.taluka) {
        y += lineHeight;
        doc.text(`Taluka: ${details.taluka}`, leftX, y);
      }

      if (details.district) {
        y += lineHeight;
        doc.text(`District: ${details.district}`, leftX, y);
      }

      if (details.pin_code) {
        y += lineHeight;
        doc.text(`PIN Code: ${details.pin_code}`, leftX, y);
      }

      // QR Code Section
      doc.image(qrCodeBuffer, 50, height - 150, { width: 80, height: 80 });
      
      doc.fontSize(7)
         .text('This QR code can be used to check', 50, height - 65, { width: 80, align: 'center' });
      doc.text('the authenticity of the certificate', 50, height - 55, { width: 80, align: 'center' });

      // Footer Text
      doc.fontSize(8)
         .font('Helvetica-Bold')
         .text('ENSURE REGISTRATION OF EVERY BIRTH AND DEATH', 150, height - 100, { width: 300, align: 'center' });
      doc.font('Helvetica')
         .text('प्रत्येक जन्म आणि मृत्यूची नोंदणी सुनिश्चित करा', 150, height - 88, { width: 300, align: 'center' });

      // Signature Section
      doc.fontSize(9)
         .font('Helvetica-Bold')
         .text('SIGNATURE OF ISSUING AUTHORITY', width - 250, height - 120);
      doc.font('Helvetica')
         .text('निर्गमित करणाऱ्या प्राधिकाऱ्याची सही', width - 250, height - 108);

      doc.fontSize(8)
         .text('Date of Issue / दिनांक:', width - 250, height - 85);
      doc.text(new Date().toLocaleDateString('en-IN'), width - 150, height - 85);

      // Stamp placeholder
      doc.circle(width - 150, height - 150, 40)
         .lineWidth(1)
         .strokeColor('#cccccc')
         .stroke();
      
      doc.fontSize(7)
         .text('OFFICIAL', width - 175, height - 155);
      doc.text('SEAL', width - 165, height - 145);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Generate Maharashtra Government Official Death Certificate
 */
async function generateDeathCertificate(certificate) {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const width = doc.page.width;
      const height = doc.page.height;
      const details = certificate.details || {};

      // Generate QR Code
      const qrCodeData = `DEATH-CERT-${certificate.id}-${new Date().getTime()}`;
      const qrCodeBuffer = await QRCode.toBuffer(qrCodeData, { width: 100 });

      // Border
      doc.strokeColor('#000000')
         .lineWidth(2)
         .rect(30, 30, width - 60, height - 60)
         .stroke();

      // Header
      doc.fontSize(16)
         .font('Helvetica-Bold')
         .fillColor('#000000')
         .text('GOVERNMENT OF MAHARASHTRA', 0, 50, { align: 'center' });

      doc.fontSize(12)
         .font('Helvetica')
         .text('महाराष्ट्र शासन', 0, 70, { align: 'center' });

      doc.fontSize(11)
         .text('DEPARTMENT OF PUBLIC HEALTH', 0, 90, { align: 'center' });
      
      doc.fontSize(10)
         .text('सार्वजनिक आरोग्य विभाग', 0, 105, { align: 'center' });

      // Gram Panchayat Details
      doc.fontSize(14)
         .font('Helvetica-Bold')
         .text('GRAM PANCHAYAT TALANDAGE', 0, 130, { align: 'center' });
      
      doc.fontSize(11)
         .font('Helvetica')
         .text('ग्रामपंचायत तळंदगे', 0, 148, { align: 'center' });

      // Certificate Title
      doc.fontSize(16)
         .font('Helvetica-Bold')
         .text('DEATH CERTIFICATE', 0, 175, { align: 'center' });
      
      doc.fontSize(13)
         .text('मृत्यू प्रमाणपत्र', 0, 195, { align: 'center' });

      doc.fontSize(8)
         .font('Helvetica')
         .text('(FORM 6 / फॉर्म 6)', 0, 212, { align: 'center' });

      // Legal Basis
      doc.fontSize(7)
         .text('(ISSUED UNDER SECTION 12/17 OF THE REGISTRATION OF BIRTHS & DEATHS ACT, 1969', 50, 230, { width: width - 100, align: 'center' });
      doc.text('AND RULE 8/13 OF THE MAHARASHTRA REGISTRATION OF BIRTHS AND DEATHS RULES 2000)', 50, 240, { width: width - 100, align: 'center' });

      // Main Content
      let y = 280;
      const leftX = 60;
      const lineHeight = 18;

      doc.fontSize(9)
         .font('Helvetica-Bold')
         .text('REGISTRATION NUMBER / नोंदणी क्रमांक:', leftX, y);
      doc.font('Helvetica')
         .text(certificate.registrationNumber || details.registration_number || 'N/A', leftX + 180, y);

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('NAME OF DECEASED / मृत व्यक्तीचे नाव:', leftX, y);
      doc.font('Helvetica')
         .text(details.deceased_name || certificate.applicantName || certificate.applicant_name, leftX + 180, y, { width: 200 });

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('SEX / लिंग:', leftX, y);
      doc.font('Helvetica')
         .text(details.sex || details.gender || 'Male', leftX + 180, y);

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('AGE OF DECEASED / मृत्यू व्यक्तीचे वय:', leftX, y);
      doc.font('Helvetica')
         .text(details.age || 'N/A', leftX + 180, y);

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('DATE OF DEATH / मृत्यूचा दिनांक:', leftX, y);
      doc.font('Helvetica')
         .text(details.death_date || details.date_of_death || 'N/A', leftX + 180, y);

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('PLACE OF DEATH / मृत्यूचे ठिकाण:', leftX, y);
      doc.font('Helvetica')
         .text(details.death_place || details.place_of_death || 'Talandage', leftX + 180, y);

      y += lineHeight + 10;
      doc.font('Helvetica-Bold')
         .text('FATHER\\'S NAME / वडिलांचे नाव:', leftX, y);
      doc.font('Helvetica')
         .text(details.father_name || 'N/A', leftX + 180, y);

      y += lineHeight;
      doc.font('Helvetica-Bold')
         .text('MOTHER\\'S NAME / आईचे नाव:', leftX, y);
      doc.font('Helvetica')
         .text(details.mother_name || 'N/A', leftX + 180, y);

      y += lineHeight + 10;
      doc.font('Helvetica-Bold')
         .text('PERMANENT ADDRESS / कायमस्वरूपी पत्ता:', leftX, y);
      
      y += lineHeight;
      doc.font('Helvetica')
         .text(details.address || details.permanent_address || 'Talandage', leftX, y, { width: width - 120 });

      // QR Code
      doc.image(qrCodeBuffer, 50, height - 150, { width: 80, height: 80 });
      
      doc.fontSize(7)
         .text('This QR code can be used to check', 50, height - 65, { width: 80, align: 'center' });
      doc.text('the authenticity of the certificate', 50, height - 55, { width: 80, align: 'center' });

      // Footer
      doc.fontSize(8)
         .font('Helvetica-Bold')
         .text('ENSURE REGISTRATION OF EVERY BIRTH AND DEATH', 150, height - 100, { width: 300, align: 'center' });
      doc.font('Helvetica')
         .text('प्रत्येक जन्म आणि मृत्यूची नोंदणी सुनिश्चित करा', 150, height - 88, { width: 300, align: 'center' });

      // Signature
      doc.fontSize(9)
         .font('Helvetica-Bold')
         .text('SIGNATURE OF ISSUING AUTHORITY', width - 250, height - 120);
      doc.font('Helvetica')
         .text('निर्गमित करणाऱ्या प्राधिकाऱ्याची सही', width - 250, height - 108);

      doc.fontSize(8)
         .text('Date of Issue / दिनांक:', width - 250, height - 85);
      doc.text(new Date().toLocaleDateString('en-IN'), width - 150, height - 85);

      // Stamp placeholder
      doc.circle(width - 150, height - 150, 40)
         .lineWidth(1)
         .strokeColor('#cccccc')
         .stroke();
      
      doc.fontSize(7)
         .text('OFFICIAL', width - 175, height - 155);
      doc.text('SEAL', width - 165, height - 145);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Main certificate generator - routes to appropriate certificate type
 */
async function generateCertificate(certificate) {
  const certType = certificate.certificateType || certificate.certificate_type;
  
  if (certType === 'birth') {
    return await generateBirthCertificate(certificate);
  } else if (certType === 'death') {
    return await generateDeathCertificate(certificate);
  } else {
    // For other certificates, use a generic template
    return await generateGenericCertificate(certificate);
  }
}

async function generateGenericCertificate(certificate) {
  // Simple generic certificate for marriage, residence, income, caste
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const width = doc.page.width;
      const height = doc.page.height;
      const details = certificate.details || {};

      // Generate QR Code
      const qrCodeData = `CERT-${certificate.id}-${new Date().getTime()}`;
      const qrCodeBuffer = await QRCode.toBuffer(qrCodeData, { width: 100 });

      // Border
      doc.strokeColor('#000000')
         .lineWidth(2)
         .rect(30, 30, width - 60, height - 60)
         .stroke();

      // Header
      doc.fontSize(16)
         .font('Helvetica-Bold')
         .text('GRAM PANCHAYAT TALANDAGE', 0, 80, { align: 'center' });

      doc.fontSize(12)
         .font('Helvetica')
         .text('ग्रामपंचायत तळंदगे', 0, 105, { align: 'center' });

      // Certificate Type
      const certTypeMap = {
        marriage: 'MARRIAGE CERTIFICATE / विवाह प्रमाणपत्र',
        residence: 'RESIDENCE CERTIFICATE / निवास प्रमाणपत्र',
        income: 'INCOME CERTIFICATE / उत्पन्न प्रमाणपत्र',
        caste: 'CASTE CERTIFICATE / जात प्रमाणपत्र'
      };

      doc.fontSize(14)
         .font('Helvetica-Bold')
         .text(certTypeMap[certificate.certificateType || certificate.certificate_type] || 'CERTIFICATE', 0, 140, { align: 'center' });

      // Content
      let y = 200;
      doc.fontSize(10)
         .font('Helvetica')
         .text(`Certificate ID: ${certificate.id.substring(0, 20)}`, 60, y);

      y += 30;
      doc.text(`Applicant Name: ${certificate.applicantName || certificate.applicant_name}`, 60, y);

      y += 40;
      doc.font('Helvetica-Bold')
         .text('Certificate Details:', 60, y);
      
      y += 25;
      doc.font('Helvetica');
      for (const [key, value] of Object.entries(details)) {
        doc.text(`${key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}: ${value}`, 60, y);
        y += 20;
      }

      // QR Code
      doc.image(qrCodeBuffer, 50, height - 150, { width: 80, height: 80 });

      // Signature
      doc.fontSize(9)
         .font('Helvetica-Bold')
         .text('Authorized Signature', width - 200, height - 100);
      
      doc.fontSize(8)
         .text(`Date: ${new Date().toLocaleDateString('en-IN')}`, width - 200, height - 80);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { generateCertificate, generateBirthCertificate, generateDeathCertificate };
