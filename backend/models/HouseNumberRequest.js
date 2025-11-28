const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const HouseNumberRequest = sequelize.define('HouseNumberRequest', {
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
  propertyAddress: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'property_address'
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  assignedNumber: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'assigned_number'
  },
  approvedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'approved_at'
  }
}, {
  tableName: 'house_number_requests',
  timestamps: true
});

module.exports = HouseNumberRequest;
