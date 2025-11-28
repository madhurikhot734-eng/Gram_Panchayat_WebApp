const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const path = require('path');
const { sequelize, testConnection } = require('./config/database');
const {
  User,
  Family,
  Property,
  WaterConnection,
  Certificate,
  Grievance,
  HouseNumberRequest,
  WaterConnectionRequest,
  Payment
} = require('./models');
const { authenticateToken, requireAdmin } = require('./middleware/auth');
const upload = require('./middleware/upload');
const { generateCertificatePDF } = require('./utils/pdfGenerator');
const { Op } = require('sequelize');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8001;

// Import payment routes (temporarily disabled)
// const paymentRoutes = require('./routes/paymentRoutes');
const setupRoutes = require('./routes/setupRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/receipts', express.static(path.join(__dirname, 'receipts')));

// Use payment routes (temporarily disabled)
// app.use('/api/payments', paymentRoutes);

// Use setup routes
app.use('/api/setup', setupRoutes);

// Use admin routes
app.use('/api/admin', adminRoutes);

// ============= Authentication Routes =============

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, full_name, phone, role = 'user', family_id } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ detail: 'Email already registered' });
    }

    // Create family if not provided
    let familyId = family_id;
    if (!familyId) {
      const family = await Family.create({
        familyName: `${full_name} कुटुंब`,
        headOfFamily: full_name
      });
      familyId = family.id;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      email,
      password: hashedPassword,
      fullName: full_name,
      phone,
      role,
      familyId
    });

    // Create token
    const token = jwt.sign(
      { email: user.email },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.json({
      access_token: token,
      token_type: 'bearer',
      user: {
        id: user.id,
        email: user.email,
        full_name: user.fullName,
        phone: user.phone,
        role: user.role,
        family_id: user.familyId,
        profile_picture: user.profilePicture,
        created_at: user.createdAt
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ detail: 'Registration failed' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, username, password } = req.body;
    const loginEmail = email || username; // Support both email and username

    const user = await User.findOne({ where: { email: loginEmail } });
    if (!user) {
      return res.status(401).json({ detail: 'Incorrect email or password' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ detail: 'Incorrect email or password' });
    }

    const token = jwt.sign(
      { email: user.email },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.json({
      access_token: token,
      token_type: 'bearer',
      user: {
        id: user.id,
        email: user.email,
        full_name: user.fullName,
        phone: user.phone,
        role: user.role,
        family_id: user.familyId,
        profile_picture: user.profilePicture,
        created_at: user.createdAt
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ detail: 'Login failed' });
  }
});

// Get current user
app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json(req.user);
});

// Get family members
app.get('/api/family/members', authenticateToken, async (req, res) => {
  try {
    const members = await User.findAll({
      where: { familyId: req.user.familyId },
      attributes: ['id', 'fullName', 'email', 'phone', 'role']
    });
    res.json(members);
  } catch (error) {
    console.error('Get family members error:', error);
    res.status(500).json({ error: 'Failed to fetch family members' });
  }
});

// Update user profile (all fields for certificate generation)
app.put('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const {
      fullName,
      phone,
      aadhaarNumber,
      dateOfBirth,
      gender,
      fatherName,
      motherName,
      spouseName,
      houseNumber,
      streetLane,
      village,
      taluka,
      district,
      state,
      pinCode,
      permanentAddress
    } = req.body;

    const updateData = {};
    if (fullName) updateData.fullName = fullName;
    if (phone) updateData.phone = phone;
    if (aadhaarNumber) updateData.aadhaarNumber = aadhaarNumber;
    if (dateOfBirth) updateData.dateOfBirth = dateOfBirth;
    if (gender) updateData.gender = gender;
    if (fatherName) updateData.fatherName = fatherName;
    if (motherName) updateData.motherName = motherName;
    if (spouseName) updateData.spouseName = spouseName;
    if (houseNumber) updateData.houseNumber = houseNumber;
    if (streetLane) updateData.streetLane = streetLane;
    if (village) updateData.village = village;
    if (taluka) updateData.taluka = taluka;
    if (district) updateData.district = district;
    if (state) updateData.state = state;
    if (pinCode) updateData.pinCode = pinCode;
    if (permanentAddress) updateData.permanentAddress = permanentAddress;

    await User.update(updateData, { where: { id: req.user.id } });

    const updatedUser = await User.findOne({
      where: { id: req.user.id },
      attributes: { exclude: ['password'] }
    });

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Update profile picture
app.post('/api/auth/profile-picture', authenticateToken, upload.single('profile_picture'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const profilePicturePath = `/uploads/profiles/${req.file.filename}`;
    
    await User.update(
      { profilePicture: profilePicturePath },
      { where: { id: req.user.id } }
    );

    res.json({
      message: 'Profile picture updated successfully',
      profile_picture: profilePicturePath
    });
  } catch (error) {
    console.error('Profile picture upload error:', error);
    res.status(500).json({ error: 'Failed to upload profile picture' });
  }
});

// ============= Property Routes =============

app.get('/api/properties', authenticateToken, async (req, res) => {
  try {
    const where = req.user.role === 'admin' ? {} : { familyId: req.user.familyId };
    const properties = await Property.findAll({ where });
    res.json(properties);
  } catch (error) {
    console.error('Get properties error:', error);
    res.status(500).json({ error: 'Failed to fetch properties' });
  }
});

app.get('/api/properties/:id', authenticateToken, async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.id);
    if (!property) {
      return res.status(404).json({ detail: 'Property not found' });
    }

    if (req.user.role !== 'admin' && property.familyId !== req.user.familyId) {
      return res.status(403).json({ detail: 'Access denied' });
    }

    res.json(property);
  } catch (error) {
    console.error('Get property error:', error);
    res.status(500).json({ error: 'Failed to fetch property' });
  }
});

app.post('/api/properties/pay-tax/:propertyId', authenticateToken, async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.propertyId);
    if (!property) {
      return res.status(404).json({ detail: 'Property not found' });
    }

    if (!req.user.familyId) {
      return res.status(400).json({ detail: 'User not part of any family' });
    }

    // Get payment details from request
    const { paymentMethod, transactionId, cardLast4, upiId } = req.body;

    // Generate receipt number
    const receiptNumber = `RCP-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // Update payment status for all properties in the family
    const [updatedCount] = await Property.update(
      { paymentStatus: 'paid' },
      { where: { familyId: req.user.familyId } }
    );

    // Create payment record with transaction details
    const payment = await Payment.create({
      userId: req.user.id,
      familyId: req.user.familyId,
      paymentType: 'property_tax',
      amount: property.taxAmount,
      status: 'paid',
      paymentDate: new Date(),
      receiptNumber: receiptNumber,
      notes: JSON.stringify({
        paymentMethod,
        transactionId,
        cardLast4: cardLast4 || null,
        upiId: upiId || null,
        propertyNumber: property.propertyNumber
      })
    });

    console.log(`✅ Payment successful: ${receiptNumber} by ${req.user.fullName}`);

    res.json({
      success: true,
      message: 'घरकर यशस्वीरित्या भरला! सर्व कुटुंबाच्या मालमत्ता अपडेट झाल्या.',
      receiptNumber: receiptNumber,
      transactionId: transactionId,
      amount: property.taxAmount,
      paymentDate: new Date(),
      updated_count: updatedCount,
      payment: {
        id: payment.id,
        status: payment.status,
        paymentMethod: paymentMethod
      }
    });
  } catch (error) {
    console.error('Pay property tax error:', error);
    res.status(500).json({ error: 'Failed to pay property tax' });
  }
});

// ============= Water Connection Routes =============

app.get('/api/water-connections', authenticateToken, async (req, res) => {
  try {
    const where = req.user.role === 'admin' ? {} : { familyId: req.user.familyId };
    const connections = await WaterConnection.findAll({ where });
    res.json(connections);
  } catch (error) {
    console.error('Get water connections error:', error);
    res.status(500).json({ error: 'Failed to fetch water connections' });
  }
});

app.post('/api/water-connections/request', authenticateToken, async (req, res) => {
  try {
    const { property_id, connection_type = 'residential' } = req.body;

    if (!req.user.familyId) {
      return res.status(400).json({ detail: 'User not part of any family' });
    }

    const request = await WaterConnectionRequest.create({
      userId: req.user.id,
      familyId: req.user.familyId,
      propertyId: property_id,
      connectionType: connection_type
    });

    res.json({
      message: 'Water connection request submitted',
      request_id: request.id
    });
  } catch (error) {
    console.error('Water connection request error:', error);
    res.status(500).json({ error: 'Failed to submit water connection request' });
  }
});

app.post('/api/water-connections/approve/:requestId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const request = await WaterConnectionRequest.findByPk(req.params.requestId);
    if (!request) {
      return res.status(404).json({ detail: 'Request not found' });
    }

    // Generate unique connection number
    const connectionNumber = `WC-${Date.now().toString().slice(-8)}`;

    // Create water connection
    const connection = await WaterConnection.create({
      connectionNumber,
      familyId: request.familyId,
      propertyId: request.propertyId,
      connectionType: request.connectionType
    });

    // Update request status
    await request.update({ status: 'approved', approvedAt: new Date() });

    res.json({
      message: 'Water connection approved',
      connection_number: connectionNumber
    });
  } catch (error) {
    console.error('Approve water connection error:', error);
    res.status(500).json({ error: 'Failed to approve water connection' });
  }
});

app.post('/api/water-connections/pay-tax/:connectionId', authenticateToken, async (req, res) => {
  try {
    const connection = await WaterConnection.findByPk(req.params.connectionId);
    if (!connection) {
      return res.status(404).json({ detail: 'Water connection not found' });
    }

    if (!req.user.familyId) {
      return res.status(400).json({ detail: 'User not part of any family' });
    }

    // Get payment details from request
    const { paymentMethod, transactionId, cardLast4, upiId } = req.body;

    // Generate receipt number
    const receiptNumber = `RCP-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // Update payment status for all water connections in the family
    const [updatedCount] = await WaterConnection.update(
      { paymentStatus: 'paid' },
      { where: { familyId: req.user.familyId } }
    );

    // Create payment record with transaction details
    const payment = await Payment.create({
      userId: req.user.id,
      familyId: req.user.familyId,
      paymentType: 'water_tax',
      amount: connection.monthlyCharge || 1000.0,
      status: 'paid',
      paymentDate: new Date(),
      receiptNumber: receiptNumber,
      notes: JSON.stringify({
        paymentMethod,
        transactionId,
        cardLast4: cardLast4 || null,
        upiId: upiId || null,
        connectionNumber: connection.connectionNumber
      })
    });

    console.log(`✅ Water payment successful: ${receiptNumber} by ${req.user.fullName}`);

    res.json({
      success: true,
      message: 'पाणीकर यशस्वीरित्या भरला! सर्व कुटुंबाच्या जोडण्या अपडेट झाल्या.',
      receiptNumber: receiptNumber,
      transactionId: transactionId,
      amount: connection.monthlyCharge || 1000.0,
      paymentDate: new Date(),
      updated_count: updatedCount,
      payment: {
        id: payment.id,
        status: payment.status,
        paymentMethod: paymentMethod
      }
    });
  } catch (error) {
    console.error('Pay water tax error:', error);
    res.status(500).json({ error: 'Failed to pay water tax' });
  }
});

// ============= Certificate Routes =============

app.post('/api/certificates/request', authenticateToken, async (req, res) => {
  try {
    const { certificate_type, applicant_name, details } = req.body;

    const certificate = await Certificate.create({
      userId: req.user.id,
      certificateType: certificate_type,
      applicantName: applicant_name,
      details: details || {}
    });

    res.json({
      message: 'Certificate request submitted',
      request_id: certificate.id,
      fee: 20.0
    });
  } catch (error) {
    console.error('Certificate request error:', error);
    res.status(500).json({ error: 'Failed to submit certificate request' });
  }
});

app.get('/api/certificates', authenticateToken, async (req, res) => {
  try {
    const where = req.user.role === 'admin' ? {} : { userId: req.user.id };
    const certificates = await Certificate.findAll({ where });
    res.json(certificates);
  } catch (error) {
    console.error('Get certificates error:', error);
    res.status(500).json({ error: 'Failed to fetch certificates' });
  }
});

app.post('/api/certificates/approve/:certId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const certificate = await Certificate.findByPk(req.params.certId);
    if (!certificate) {
      return res.status(404).json({ detail: 'Certificate not found' });
    }

    await certificate.update({
      status: 'approved',
      paymentStatus: 'paid',
      approvedAt: new Date()
    });

    res.json({ message: 'Certificate approved and ready for generation' });
  } catch (error) {
    console.error('Approve certificate error:', error);
    res.status(500).json({ error: 'Failed to approve certificate' });
  }
});

app.get('/api/certificates/download/:certId', authenticateToken, async (req, res) => {
  try {
    const certificate = await Certificate.findByPk(req.params.certId);
    if (!certificate) {
      return res.status(404).json({ detail: 'Certificate not found' });
    }

    if (req.user.role !== 'admin' && certificate.userId !== req.user.id) {
      return res.status(403).json({ detail: 'Access denied' });
    }

    if (certificate.status !== 'approved') {
      return res.status(400).json({ detail: 'Certificate not yet approved' });
    }

    // Generate PDF
    const pdfBuffer = await generateCertificatePDF(certificate);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=certificate_${certificate.id}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Download certificate error:', error);
    res.status(500).json({ error: 'Failed to generate certificate' });
  }
});

// ============= Grievance Routes =============

app.post('/api/grievances', authenticateToken, async (req, res) => {
  try {
    const { subject, description } = req.body;

    const grievance = await Grievance.create({
      userId: req.user.id,
      subject,
      description
    });

    res.json({
      message: 'Grievance submitted successfully',
      grievance_id: grievance.id
    });
  } catch (error) {
    console.error('Create grievance error:', error);
    res.status(500).json({ error: 'Failed to submit grievance' });
  }
});

app.get('/api/grievances', authenticateToken, async (req, res) => {
  try {
    const where = req.user.role === 'admin' ? {} : { userId: req.user.id };
    const grievances = await Grievance.findAll({ where });
    res.json(grievances);
  } catch (error) {
    console.error('Get grievances error:', error);
    res.status(500).json({ error: 'Failed to fetch grievances' });
  }
});

app.put('/api/grievances/:grievanceId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status, admin_response } = req.body;

    const [updatedCount] = await Grievance.update(
      { status, adminResponse: admin_response },
      { where: { id: req.params.grievanceId } }
    );

    if (updatedCount === 0) {
      return res.status(404).json({ detail: 'Grievance not found' });
    }

    res.json({ message: 'Grievance updated successfully' });
  } catch (error) {
    console.error('Update grievance error:', error);
    res.status(500).json({ error: 'Failed to update grievance' });
  }
});

// ============= House Number Request Routes =============

app.post('/api/house-number-requests', authenticateToken, async (req, res) => {
  try {
    const { property_address } = req.body;

    const request = await HouseNumberRequest.create({
      userId: req.user.id,
      propertyAddress: property_address
    });

    res.json({
      message: 'House number request submitted',
      request_id: request.id
    });
  } catch (error) {
    console.error('House number request error:', error);
    res.status(500).json({ error: 'Failed to submit house number request' });
  }
});

app.get('/api/house-number-requests', authenticateToken, async (req, res) => {
  try {
    const where = req.user.role === 'admin' ? {} : { userId: req.user.id };
    const requests = await HouseNumberRequest.findAll({ where });
    res.json(requests);
  } catch (error) {
    console.error('Get house number requests error:', error);
    res.status(500).json({ error: 'Failed to fetch house number requests' });
  }
});

app.post('/api/house-number-requests/approve/:requestId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { house_number } = req.body;

    if (!house_number) {
      return res.status(400).json({ error: 'House number is required' });
    }

    const [updatedCount] = await HouseNumberRequest.update(
      { status: 'approved', assignedNumber: house_number, approvedAt: new Date() },
      { where: { id: req.params.requestId } }
    );

    if (updatedCount === 0) {
      return res.status(404).json({ detail: 'Request not found' });
    }

    res.json({
      message: 'House number assigned successfully',
      house_number
    });
  } catch (error) {
    console.error('Approve house number request error:', error);
    res.status(500).json({ error: 'Failed to approve house number request' });
  }
});

// ============= Admin Routes =============

// Get all users (admin only)
app.get('/api/admin/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']]
    });
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get all properties (admin only)
app.get('/api/admin/properties', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const properties = await Property.findAll({
      include: [{
        model: Family,
        as: 'family',
        attributes: ['familyName', 'headOfFamily']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(properties);
  } catch (error) {
    console.error('Get properties error:', error);
    res.status(500).json({ error: 'Failed to fetch properties' });
  }
});

// Get all taxes/payments (admin only)
app.get('/api/admin/taxes', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const payments = await Payment.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['fullName', 'email', 'phone']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(payments);
  } catch (error) {
    console.error('Get taxes error:', error);
    res.status(500).json({ error: 'Failed to fetch taxes' });
  }
});

// Get all water connections (admin only)
app.get('/api/admin/water-connections', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const connections = await WaterConnection.findAll({
      include: [{
        model: Family,
        as: 'family',
        attributes: ['familyName', 'headOfFamily']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(connections);
  } catch (error) {
    console.error('Get water connections error:', error);
    res.status(500).json({ error: 'Failed to fetch water connections' });
  }
});

// Get all certificates (admin only)
app.get('/api/admin/certificates', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const certificates = await Certificate.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['fullName', 'email', 'phone']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(certificates);
  } catch (error) {
    console.error('Get certificates error:', error);
    res.status(500).json({ error: 'Failed to fetch certificates' });
  }
});

// Get all grievances (admin only)
app.get('/api/admin/grievances', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const grievances = await Grievance.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['fullName', 'email', 'phone']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(grievances);
  } catch (error) {
    console.error('Get grievances error:', error);
    res.status(500).json({ error: 'Failed to fetch grievances' });
  }
});

// ============= Admin Dashboard Routes =============

app.get('/api/admin/dashboard', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [
      totalUsers,
      totalProperties,
      pendingCertificates,
      pendingGrievances,
      pendingWaterRequests,
      pendingHouseRequests
    ] = await Promise.all([
      User.count({ where: { role: 'user' } }),
      Property.count(),
      Certificate.count({ where: { status: 'pending' } }),
      Grievance.count({ where: { status: 'pending' } }),
      WaterConnectionRequest.count({ where: { status: 'pending' } }),
      HouseNumberRequest.count({ where: { status: 'pending' } })
    ]);

    res.json({
      total_users: totalUsers,
      total_properties: totalProperties,
      pending_certificates: pendingCertificates,
      pending_grievances: pendingGrievances,
      pending_water_requests: pendingWaterRequests,
      pending_house_requests: pendingHouseRequests
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// ============= User Dashboard Stats =============

app.get('/api/user/stats', authenticateToken, async (req, res) => {
  try {
    const [
      propertiesCount,
      waterConnectionsCount,
      certificatesCount,
      grievancesCount,
      pendingCertificates,
      resolvedGrievances
    ] = await Promise.all([
      Property.count({ where: { familyId: req.user.familyId } }),
      WaterConnection.count({ where: { familyId: req.user.familyId } }),
      Certificate.count({ where: { userId: req.user.id } }),
      Grievance.count({ where: { userId: req.user.id } }),
      Certificate.count({ where: { userId: req.user.id, status: 'pending' } }),
      Grievance.count({ where: { userId: req.user.id, status: 'resolved' } })
    ]);

    res.json({
      properties_count: propertiesCount,
      water_connections_count: waterConnectionsCount,
      certificates_count: certificatesCount,
      grievances_count: grievancesCount,
      pending_certificates: pendingCertificates,
      resolved_grievances: resolvedGrievances
    });
  } catch (error) {
    console.error('User stats error:', error);
    res.status(500).json({ error: 'Failed to fetch user stats' });
  }
});

// ============= Initialize Database and Start Server =============

const initializeApp = async () => {
  try {
    // Test database connection
    await testConnection();

    // Sync database models
    await sequelize.sync({ alter: true });
    console.log('✅ Database models synchronized');

    // Create default admin if not exists
    const adminExists = await User.findOne({ where: { email: 'admin@grampanchayat.com' } });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        email: 'admin@grampanchayat.com',
        password: hashedPassword,
        fullName: 'Admin User',
        phone: '9999999999',
        role: 'admin'
      });
      console.log('✅ Default admin user created: admin@grampanchayat.com / admin123');
    }

    // Start server
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
      console.log(`📊 API endpoint: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Failed to initialize app:', error);
    process.exit(1);
  }
};

initializeApp();
