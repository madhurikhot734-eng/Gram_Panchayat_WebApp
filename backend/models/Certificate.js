const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Certificate = sequelize.define('Certificate', {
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
  certificateType: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'certificate_type'
  },
  applicantName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'applicant_name'
  },
  details: {
    type: DataTypes.JSON,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  feeAmount: {
    type: DataTypes.FLOAT,
    defaultValue: 20.0,
    field: 'fee_amount'
  },
  paymentStatus: {
    type: DataTypes.ENUM('pending', 'paid'),
    defaultValue: 'pending',
    field: 'payment_status'
  },
  approvedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'approved_at'
  }
}, {
  tableName: 'certificates',
  timestamps: true
});

module.exports = Certificate;
