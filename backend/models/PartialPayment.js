const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PartialPayment = sequelize.define('PartialPayment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  paymentId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'payment_id',
    comment: 'Reference to main payment'
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'user_id',
    comment: 'Family member who contributed'
  },
  familyId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'family_id'
  },
  contributionAmount: {
    type: DataTypes.FLOAT,
    allowNull: false,
    field: 'contribution_amount',
    comment: 'Amount contributed by this member'
  },
  contributionPercentage: {
    type: DataTypes.FLOAT,
    allowNull: true,
    field: 'contribution_percentage',
    comment: 'Percentage of total amount'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Additional notes'
  }
}, {
  tableName: 'partial_payments',
  timestamps: true
});

module.exports = PartialPayment;
