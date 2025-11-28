const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { User, Family, Property, WaterConnection, BirthRegistration, DeathRegistration, MarriageRegistration } = require('../models');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// ============= USER MANAGEMENT =============

// Get all users
router.get('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      include: [{
        model: Family,
        as: 'family',
        attributes: ['id', 'familyName', 'headOfFamily']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Add new user
router.post('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { email, password, fullName, phone, role, familyId, village, taluka, district, state } = req.body;

    // Check if user exists
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      email,
      password: hashedPassword,
      fullName,
      phone,
      role: role || 'user',
      familyId: familyId || null,
      village: village || 'तळंदगे',
      taluka: taluka || 'हातकणंगले',
      district: district || 'कोल्हापूर',
      state: state || 'महाराष्ट्र'
    });

    res.json({
      message: 'User created successfully',
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Add user error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Update user
router.put('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { fullName, phone, role, familyId, village, taluka, district, state, aadhaarNumber } = req.body;

    await user.update({
      fullName: fullName || user.fullName,
      phone: phone || user.phone,
      role: role || user.role,
      familyId: familyId !== undefined ? familyId : user.familyId,
      village: village || user.village,
      taluka: taluka || user.taluka,
      district: district || user.district,
      state: state || user.state,
      aadhaarNumber: aadhaarNumber || user.aadhaarNumber
    });

    res.json({
      message: 'User updated successfully',
      user: {
        id: user.id,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete user
router.delete('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent deleting yourself
    if (user.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    await user.destroy();

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Assign property to user/family
router.post('/properties/assign', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { propertyId, userId, familyId } = req.body;

    const property = await Property.findByPk(propertyId);
    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    await property.update({
      familyId: familyId || property.familyId
    });

    res.json({ message: 'Property assigned successfully', property });
  } catch (error) {
    console.error('Assign property error:', error);
    res.status(500).json({ error: 'Failed to assign property' });
  }
});

// ============= BIRTH REGISTRATION =============

// Get all birth registrations
router.get('/birth-registrations', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const registrations = await BirthRegistration.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['fullName', 'email', 'phone']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(registrations);
  } catch (error) {
    console.error('Get birth registrations error:', error);
    res.status(500).json({ error: 'Failed to fetch birth registrations' });
  }
});

// Create birth registration (admin)
router.post('/birth-registrations', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      userId, childName, childNameMarathi, dateOfBirth, timeOfBirth,
      gender, placeOfBirth, birthType, hospitalName,
      fatherName, motherName, address
    } = req.body;

    const registrationNumber = `BIRTH-${Date.now()}`;

    const registration = await BirthRegistration.create({
      userId: userId || req.user.id,
      childName,
      childNameMarathi,
      dateOfBirth,
      timeOfBirth,
      gender,
      placeOfBirth,
      birthType,
      hospitalName,
      fatherName,
      motherName,
      address,
      status: 'approved', // Admin creates directly approved
      registrationNumber,
      certificateIssued: true
    });

    res.json({
      message: 'Birth registration created successfully',
      registration,
      registrationNumber
    });
  } catch (error) {
    console.error('Create birth registration error:', error);
    res.status(500).json({ error: 'Failed to create birth registration' });
  }
});

// Approve/Reject birth registration
router.put('/birth-registrations/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const registration = await BirthRegistration.findByPk(req.params.id);
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    const { status, remarks } = req.body;

    if (status === 'approved' && !registration.registrationNumber) {
      registration.registrationNumber = `BIRTH-${Date.now()}`;
      registration.certificateIssued = true;
    }

    await registration.update({
      status: status || registration.status,
      remarks: remarks || registration.remarks
    });

    res.json({
      message: `Birth registration ${status}`,
      registration
    });
  } catch (error) {
    console.error('Update birth registration error:', error);
    res.status(500).json({ error: 'Failed to update birth registration' });
  }
});

// ============= DEATH REGISTRATION =============

// Get all death registrations
router.get('/death-registrations', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const registrations = await DeathRegistration.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['fullName', 'email', 'phone']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(registrations);
  } catch (error) {
    console.error('Get death registrations error:', error);
    res.status(500).json({ error: 'Failed to fetch death registrations' });
  }
});

// Create death registration (admin)
router.post('/death-registrations', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      userId, deceasedName, deceasedNameMarathi, dateOfBirth, dateOfDeath,
      timeOfDeath, age, gender, placeOfDeath, causeOfDeath,
      address, relativeName, relationWithDeceased
    } = req.body;

    const registrationNumber = `DEATH-${Date.now()}`;

    const registration = await DeathRegistration.create({
      userId: userId || req.user.id,
      deceasedName,
      deceasedNameMarathi,
      dateOfBirth,
      dateOfDeath,
      timeOfDeath,
      age,
      gender,
      placeOfDeath,
      causeOfDeath,
      address,
      relativeName,
      relationWithDeceased,
      status: 'approved',
      registrationNumber,
      certificateIssued: true
    });

    res.json({
      message: 'Death registration created successfully',
      registration,
      registrationNumber
    });
  } catch (error) {
    console.error('Create death registration error:', error);
    res.status(500).json({ error: 'Failed to create death registration' });
  }
});

// Approve/Reject death registration
router.put('/death-registrations/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const registration = await DeathRegistration.findByPk(req.params.id);
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    const { status, remarks } = req.body;

    if (status === 'approved' && !registration.registrationNumber) {
      registration.registrationNumber = `DEATH-${Date.now()}`;
      registration.certificateIssued = true;
    }

    await registration.update({
      status: status || registration.status,
      remarks: remarks || registration.remarks
    });

    res.json({
      message: `Death registration ${status}`,
      registration
    });
  } catch (error) {
    console.error('Update death registration error:', error);
    res.status(500).json({ error: 'Failed to update death registration' });
  }
});

// ============= MARRIAGE REGISTRATION =============

// Get all marriage registrations
router.get('/marriage-registrations', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const registrations = await MarriageRegistration.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['fullName', 'email', 'phone']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(registrations);
  } catch (error) {
    console.error('Get marriage registrations error:', error);
    res.status(500).json({ error: 'Failed to fetch marriage registrations' });
  }
});

// Create marriage registration (admin)
router.post('/marriage-registrations', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      userId, groomName, groomNameMarathi, groomAge, groomFatherName, groomAddress,
      brideName, brideNameMarathi, brideAge, brideFatherName, brideAddress,
      marriageDate, marriagePlace, witness1Name, witness2Name
    } = req.body;

    const registrationNumber = `MARRIAGE-${Date.now()}`;

    const registration = await MarriageRegistration.create({
      userId: userId || req.user.id,
      groomName,
      groomNameMarathi,
      groomAge,
      groomFatherName,
      groomAddress,
      brideName,
      brideNameMarathi,
      brideAge,
      brideFatherName,
      brideAddress,
      marriageDate,
      marriagePlace,
      witness1Name,
      witness2Name,
      status: 'approved',
      registrationNumber,
      certificateIssued: true
    });

    res.json({
      message: 'Marriage registration created successfully',
      registration,
      registrationNumber
    });
  } catch (error) {
    console.error('Create marriage registration error:', error);
    res.status(500).json({ error: 'Failed to create marriage registration' });
  }
});

// Approve/Reject marriage registration
router.put('/marriage-registrations/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const registration = await MarriageRegistration.findByPk(req.params.id);
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    const { status, remarks } = req.body;

    if (status === 'approved' && !registration.registrationNumber) {
      registration.registrationNumber = `MARRIAGE-${Date.now()}`;
      registration.certificateIssued = true;
    }

    await registration.update({
      status: status || registration.status,
      remarks: remarks || registration.remarks
    });

    res.json({
      message: `Marriage registration ${status}`,
      registration
    });
  } catch (error) {
    console.error('Update marriage registration error:', error);
    res.status(500).json({ error: 'Failed to update marriage registration' });
  }
});

module.exports = router;
