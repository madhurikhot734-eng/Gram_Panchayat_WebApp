const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const WaterConnection = sequelize.define('WaterConnection', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  connectionNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    field: 'connection_number'
  },
  familyId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'family_id'
  },
  propertyId: {
    type: DataTypes.UUID,
    field: 'property_id'
  },
  connectionType: {
    type: DataTypes.STRING,
    defaultValue: 'residential',
    field: 'connection_type'
  },
  taxAmount: {
    type: DataTypes.FLOAT,
    defaultValue: 1000.0,
    field: 'tax_amount'
  },
  paymentStatus: {
    type: DataTypes.ENUM('pending', 'paid', 'overdue'),
    defaultValue: 'pending',
    field: 'payment_status'
  }
}, {
  tableName: 'water_connections',
  timestamps: true
});

module.exports = WaterConnection;
