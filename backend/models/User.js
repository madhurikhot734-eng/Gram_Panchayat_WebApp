const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fullName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'full_name'
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('admin', 'user'),
    defaultValue: 'user'
  },
  familyId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'family_id'
  },
  profilePicture: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'profile_picture'
  },
  // Certificate Required Fields
  aadhaarNumber: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'aadhaar_number'
  },
  dateOfBirth: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'date_of_birth'
  },
  gender: {
    type: DataTypes.ENUM('Male', 'Female', 'Other'),
    allowNull: true
  },
  fatherName: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'father_name'
  },
  motherName: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'mother_name'
  },
  spouseName: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'spouse_name'
  },
  // Address Fields
  houseNumber: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'house_number'
  },
  streetLane: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'street_lane'
  },
  village: {
    type: DataTypes.STRING,
    defaultValue: 'तळंदगे',
    field: 'village'
  },
  taluka: {
    type: DataTypes.STRING,
    defaultValue: 'हातकणंगले',
    field: 'taluka'
  },
  district: {
    type: DataTypes.STRING,
    defaultValue: 'कोल्हापूर',
    field: 'district'
  },
  state: {
    type: DataTypes.STRING,
    defaultValue: 'महाराष्ट्र',
    field: 'state'
  },
  pinCode: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'pin_code'
  },
  permanentAddress: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'permanent_address'
  }
}, {
  tableName: 'users',
  timestamps: true
});

module.exports = User;
