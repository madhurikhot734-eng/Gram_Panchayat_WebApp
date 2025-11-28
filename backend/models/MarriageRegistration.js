const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MarriageRegistration = sequelize.define('MarriageRegistration', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'user_id'
  },
  groomName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'groom_name'
  },
  groomNameMarathi: {
    type: DataTypes.STRING,
    field: 'groom_name_marathi'
  },
  groomAge: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'groom_age'
  },
  groomFatherName: {
    type: DataTypes.STRING,
    field: 'groom_father_name'
  },
  groomAddress: {
    type: DataTypes.TEXT,
    field: 'groom_address'
  },
  brideName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'bride_name'
  },
  brideNameMarathi: {
    type: DataTypes.STRING,
    field: 'bride_name_marathi'
  },
  brideAge: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'bride_age'
  },
  brideFatherName: {
    type: DataTypes.STRING,
    field: 'bride_father_name'
  },
  brideAddress: {
    type: DataTypes.TEXT,
    field: 'bride_address'
  },
  marriageDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'marriage_date'
  },
  marriagePlace: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'marriage_place'
  },
  witness1Name: {
    type: DataTypes.STRING,
    field: 'witness1_name'
  },
  witness2Name: {
    type: DataTypes.STRING,
    field: 'witness2_name'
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
  tableName: 'marriage_registrations',
  timestamps: true
});

module.exports = MarriageRegistration;
