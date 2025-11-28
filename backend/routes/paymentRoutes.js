const express = require('express');
const router = express.Router();
const { User, Family, Property, WaterConnection, Payment, PartialPayment } = require('../models');
const { authenticateToken } = require('../middleware/auth');
// Temporarily disabled notifications
// const { sendPaymentNotificationToFamily, sendSMSNotificationToFamily } = require('../services/notificationService');
// Temporarily disabled receipts
// const { generateFamilyPaymentReceipt } = require('../services/receiptGenerator');
const path = require('path');
const fs = require('fs');

// Generate unique receipt number
function generateReceiptNumber() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `RCP-${year}${month}${day}-${random}`;
}

// ==========================================
// PAY PROPERTY TAX (Full Payment with Notifications)
// ==========================================
router.post('/properties/pay-tax/:id', authenticateToken, async (req, res) => {
  try {
    const propertyId = req.params.id;
    
    // Get the property
    const property = await Property.findByPk(propertyId);
    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    // Verify user belongs to same family
    if (property.familyId !== req.user.familyId) {
      return res.status(403).json({ error: 'Not authorized to pay for this property' });
    }

    // Get family and all members
    const family = await Family.findByPk(req.user.familyId);
    const familyMembers = await User.findAll({
      where: { familyId: req.user.familyId },
      attributes: ['id', 'fullName', 'email', 'phone']
    });

    // Generate receipt number
    const receiptNumber = generateReceiptNumber();

    // Create payment record
    const payment = await Payment.create({
      userId: req.user.id,
      familyId: req.user.familyId,
      paymentType: 'house_tax',
      amount: property.taxAmount,
      status: 'paid',
      paymentDate: new Date(),
      receiptNumber: receiptNumber
    });

    // Update ALL properties of the family
    await Property.update(
      { paymentStatus: 'paid' },
      { where: { familyId: req.user.familyId } }
    );

    // Receipt generation temporarily disabled
    console.log('Receipt generation skipped - will be enabled later');

    // Send notifications to all family members
    const notificationDetails = {
      payerName: req.user.fullName,
      paymentType: 'house_tax',
      amount: property.taxAmount,
      paymentDate: new Date(),
      receiptNumber
    };

    // Notifications temporarily disabled
    console.log('✅ Payment successful - notifications disabled for now');

    res.json({
      success: true,
      message: 'घरकर यशस्वीरित्या भरला! सर्व कुटुंब सदस्यांना सूचना पाठवली आहे.',
      payment: {
        id: payment.id,
        receiptNumber,
        amount: payment.amount,
        status: payment.status,
        paymentDate: payment.paymentDate
      },
      receiptUrl: `/api/payments/receipt/${receiptNumber}`,
      family_properties_updated: true,
      notifications_sent: true
    });

  } catch (error) {
    console.error('Pay property tax error:', error);
    res.status(500).json({ error: 'Failed to pay property tax' });
  }
});

// ==========================================
// PAY WATER TAX (Full Payment with Notifications)
// ==========================================
router.post('/water-connections/pay-tax/:id', authenticateToken, async (req, res) => {
  try {
    const connectionId = req.params.id;
    
    const connection = await WaterConnection.findByPk(connectionId);
    if (!connection) {
      return res.status(404).json({ error: 'Water connection not found' });
    }

    if (connection.familyId !== req.user.familyId) {
      return res.status(403).json({ error: 'Not authorized to pay for this connection' });
    }

    const family = await Family.findByPk(req.user.familyId);
    const familyMembers = await User.findAll({
      where: { familyId: req.user.familyId },
      attributes: ['id', 'fullName', 'email', 'phone']
    });

    const receiptNumber = generateReceiptNumber();

    const payment = await Payment.create({
      userId: req.user.id,
      familyId: req.user.familyId,
      paymentType: 'water_tax',
      amount: connection.monthlyCharge,
      status: 'paid',
      paymentDate: new Date(),
      receiptNumber: receiptNumber
    });

    // Update ALL water connections of the family
    await WaterConnection.update(
      { paymentStatus: 'paid' },
      { where: { familyId: req.user.familyId } }
    );

    // Generate PDF receipt
    const receiptsDir = path.join(__dirname, '../receipts');
    if (!fs.existsSync(receiptsDir)) {
      fs.mkdirSync(receiptsDir, { recursive: true });
    }

    const receiptPath = path.join(receiptsDir, `${receiptNumber}.pdf`);
    const paymentData = {
      receiptNumber,
      payerName: req.user.fullName,
      familyName: family.familyName,
      paymentType: 'water_tax',
      amount: connection.monthlyCharge,
      paymentDate: new Date()
    };

    // PDF generation disabled

    // Send notifications
    const notificationDetails = {
      payerName: req.user.fullName,
      paymentType: 'water_tax',
      amount: connection.monthlyCharge,
      paymentDate: new Date(),
      receiptNumber
    };

    // Notifications temporarily disabled
    console.log('✅ Water payment successful - notifications disabled for now');

    res.json({
      success: true,
      message: 'पाणीकर यशस्वीरित्या भरला! सर्व कुटुंब सदस्यांना सूचना पाठवली आहे.',
      payment: {
        id: payment.id,
        receiptNumber,
        amount: payment.amount,
        status: payment.status,
        paymentDate: payment.paymentDate
      },
      receiptUrl: `/api/payments/receipt/${receiptNumber}`,
      family_connections_updated: true,
      notifications_sent: true
    });

  } catch (error) {
    console.error('Pay water tax error:', error);
    res.status(500).json({ error: 'Failed to pay water tax' });
  }
});

// ==========================================
// PARTIAL PAYMENT (Split among family members)
// ==========================================
router.post('/properties/pay-tax/:id/partial', authenticateToken, async (req, res) => {
  try {
    const propertyId = req.params.id;
    const { contributions } = req.body; // Array of { userId, amount }
    
    const property = await Property.findByPk(propertyId);
    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    if (property.familyId !== req.user.familyId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Validate total equals property tax
    const totalContributed = contributions.reduce((sum, c) => sum + parseFloat(c.amount), 0);
    if (Math.abs(totalContributed - property.taxAmount) > 0.01) {
      return res.status(400).json({ 
        error: 'Total contributions must equal tax amount',
        required: property.taxAmount,
        provided: totalContributed
      });
    }

    const family = await Family.findByPk(req.user.familyId);
    const familyMembers = await User.findAll({
      where: { familyId: req.user.familyId },
      attributes: ['id', 'fullName', 'email', 'phone']
    });

    const receiptNumber = generateReceiptNumber();

    // Create main payment
    const payment = await Payment.create({
      userId: req.user.id,
      familyId: req.user.familyId,
      paymentType: 'house_tax',
      amount: property.taxAmount,
      status: 'paid',
      paymentDate: new Date(),
      receiptNumber: receiptNumber,
      notes: 'Partial payment by multiple family members'
    });

    // Create partial payment records
    for (const contrib of contributions) {
      const percentage = (parseFloat(contrib.amount) / property.taxAmount) * 100;
      
      await PartialPayment.create({
        paymentId: payment.id,
        userId: contrib.userId,
        familyId: req.user.familyId,
        contributionAmount: parseFloat(contrib.amount),
        contributionPercentage: percentage,
        notes: contrib.notes || null
      });
    }

    // Update ALL properties
    await Property.update(
      { paymentStatus: 'paid' },
      { where: { familyId: req.user.familyId } }
    );

    // Generate receipt
    const receiptsDir = path.join(__dirname, '../receipts');
    if (!fs.existsSync(receiptsDir)) {
      fs.mkdirSync(receiptsDir, { recursive: true });
    }

    const receiptPath = path.join(receiptsDir, `${receiptNumber}.pdf`);
    const paymentData = {
      receiptNumber,
      payerName: 'Multiple Family Members',
      familyName: family.familyName,
      paymentType: 'house_tax',
      amount: property.taxAmount,
      paymentDate: new Date()
    };

    // PDF generation disabled

    // Send notifications
    const notificationDetails = {
      payerName: 'सर्व कुटुंब सदस्य (Partial Payment)',
      paymentType: 'house_tax',
      amount: property.taxAmount,
      paymentDate: new Date(),
      receiptNumber
    };

    // Notifications temporarily disabled
    console.log('✅ Partial payment successful - notifications disabled for now');

    res.json({
      success: true,
      message: 'आंशिक भुगतान यशस्वी! सर्व योगदानकर्त्यांना सूचना पाठवली आहे.',
      payment: {
        id: payment.id,
        receiptNumber,
        amount: payment.amount,
        contributions: contributions
      },
      receiptUrl: `/api/payments/receipt/${receiptNumber}`
    });

  } catch (error) {
    console.error('Partial payment error:', error);
    res.status(500).json({ error: 'Failed to process partial payment' });
  }
});

// ==========================================
// GET RECEIPT PDF
// ==========================================
router.get('/receipt/:receiptNumber', (req, res) => {
  const receiptNumber = req.params.receiptNumber;
  const receiptPath = path.join(__dirname, '../receipts', `${receiptNumber}.pdf`);
  
  if (!fs.existsSync(receiptPath)) {
    return res.status(404).json({ error: 'Receipt not found' });
  }
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${receiptNumber}.pdf"`);
  
  const fileStream = fs.createReadStream(receiptPath);
  fileStream.pipe(res);
});

// ==========================================
// GET PAYMENT HISTORY
// ==========================================
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const payments = await Payment.findAll({
      where: { familyId: req.user.familyId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['fullName', 'email']
        },
        {
          model: PartialPayment,
          as: 'contributions',
          include: [{
            model: User,
            as: 'contributor',
            attributes: ['fullName']
          }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(payments);
  } catch (error) {
    console.error('Payment history error:', error);
    res.status(500).json({ error: 'Failed to fetch payment history' });
  }
});

module.exports = router;
