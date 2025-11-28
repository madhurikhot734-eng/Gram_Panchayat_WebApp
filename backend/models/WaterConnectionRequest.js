const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const WaterConnectionRequest = sequelize.define('WaterConnectionRequest', {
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
    allowNull: false,
    field: 'family_id'
  },
  propertyId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'property_id'
  },
  connectionType: {
    type: DataTypes.STRING,
    defaultValue: 'residential',
    field: 'connection_type'
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  approvedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'approved_at'
  }
}, {
  tableName: 'water_connection_requests',
  timestamps: true
});

module.exports = WaterConnectionRequest;
