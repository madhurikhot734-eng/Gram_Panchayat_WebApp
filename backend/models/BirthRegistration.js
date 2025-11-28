const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const BirthRegistration = sequelize.define('BirthRegistration', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'user_id',
    comment: 'User who submitted the request'
  },
  childName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'child_name'
  },
  childNameMarathi: {
    type: DataTypes.STRING,
    field: 'child_name_marathi'
  },
  dateOfBirth: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'date_of_birth'
  },
  timeOfBirth: {
    type: DataTypes.TIME,
    field: 'time_of_birth'
  },
  gender: {
    type: DataTypes.ENUM('Male', 'Female', 'Other'),
    allowNull: false
  },
  placeOfBirth: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'place_of_birth'
  },
  birthType: {
    type: DataTypes.ENUM('Hospital', 'Home'),
    defaultValue: 'Hospital',
    field: 'birth_type'
  },
  hospitalName: {
    type: DataTypes.STRING,
    field: 'hospital_name'
  },
  fatherName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'father_name'
  },
  motherName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'mother_name'
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  registrationNumber: {
    type: DataTypes.STRING,
    unique: true,
    field: 'registration_number'
  },
  certificateIssued: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'certificate_issued'
  },
  remarks: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'birth_registrations',
  timestamps: true
});

module.exports = BirthRegistration;
