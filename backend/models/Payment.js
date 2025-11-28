const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payment = sequelize.define('Payment', {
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
  familyId: {
    type: DataTypes.UUID,
    field: 'family_id'
  },
  paymentType: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'payment_type'
  },
  amount: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'paid'
  },
  paymentDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'payment_date'
  }
}, {
  tableName: 'payments',
  timestamps: true
});

module.exports = Payment;
