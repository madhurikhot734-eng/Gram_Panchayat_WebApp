const PDFDocument = require('pdfkit');
const fs = require('fs');

const generateCertificatePDF = (certificate) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 30 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const width = doc.page.width;
      const height = doc.page.height;

      // Certificate type mapping
      const certTypeMarathi = {
        birth: 'जन्म प्रमाणपत्र',
        death: 'मृत्यू प्रमाणपत्र',
        marriage: 'विवाह प्रमाणपत्र',
        residence: 'निवास प्रमाणपत्र',
        income: 'उत्पन्न प्रमाणपत्र',
        caste: 'जात प्रमाणपत्र'
      };

      // Draw border
      doc.strokeColor('#2e7d32')
         .lineWidth(2)
         .rect(30, 30, width - 60, height - 60)
         .stroke();

      // Header with green background
      doc.fillColor('#43a047')
         .rect(40, 40, width - 80, 80)
         .fill();

      // Header text in white
      doc.fillColor('#ffffff')
         .fontSize(24)
         .font('Helvetica-Bold')
         .text('Gram Panchayat Talangao', 0, 65, { align: 'center' });

      doc.fontSize(12)
         .font('Helvetica')
         .text('Tal. Hatkanangale, Dist. Kolhapur', 0, 95, { align: 'center' });

      // Reset color to black
      doc.fillColor('#000000');

      // Certificate Type
      const certTypeDisplay = certTypeMarathi[certificate.certificateType] || certificate.certificateType.toUpperCase();
      doc.fontSize(18)
         .font('Helvetica-Bold')
         .text(certTypeDisplay, 0, 160, { align: 'center' });

      // Horizontal line
      doc.strokeColor('#000000')
         .lineWidth(1)
         .moveTo(60, 190)
         .lineTo(width - 60, 190)
         .stroke();

      // Content
      let y = 220;
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text(`Certificate ID: ${certificate.id.substring(0, 20)}...`, 60, y);

      y += 30;
      doc.fontSize(11)
         .font('Helvetica')
         .text(`Applicant Name: ${certificate.applicantName}`, 60, y);

      y += 30;

      // Draw a box for details
      doc.strokeColor('#cccccc')
         .lineWidth(0.5)
         .rect(60, y, width - 120, 150)
         .stroke();

      y += 20;
      doc.fontSize(11)
         .font('Helvetica-Bold')
         .text('Certificate Details:', 80, y);

      y += 25;

      // Details
      doc.fontSize(10)
         .font('Helvetica');
      
      const details = certificate.details || {};
      for (const [key, value] of Object.entries(details)) {
        const fieldName = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        doc.text(`${fieldName}:`, 80, y);
        doc.text(String(value), 250, y);
        y += 20;
        if (y > 500) break; // Prevent overflow
      }

      // Footer section
      y = height - 130;
      doc.strokeColor('#000000')
         .lineWidth(1)
         .moveTo(60, y)
         .lineTo(width - 60, y)
         .stroke();

      y += 20;
      doc.fontSize(9)
         .font('Helvetica')
         .text(`Issue Date: ${new Date().toLocaleDateString('en-IN')}`, 60, y);

      // Signature box
      doc.strokeColor('#888888')
         .lineWidth(0.5)
         .rect(width - 200, y - 10, 140, 40)
         .stroke();

      doc.fontSize(8)
         .text('Authorized Signature', width - 190, y);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateCertificatePDF };
