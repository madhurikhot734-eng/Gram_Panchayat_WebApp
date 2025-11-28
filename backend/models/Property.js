const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Property = sequelize.define('Property', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  surveyNumber: {
    type: DataTypes.STRING,
    field: 'survey_number'
  },
  propertyNumber: {
    type: DataTypes.STRING,
    field: 'property_number'
  },
  ownerName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'owner_name'
  },
  occupantName: {
    type: DataTypes.STRING,
    field: 'occupant_name'
  },
  streetName: {
    type: DataTypes.STRING,
    field: 'street_name'
  },
  propertyDescription: {
    type: DataTypes.TEXT,
    field: 'property_description'
  },
  yearOfConstruction: {
    type: DataTypes.INTEGER,
    field: 'year_of_construction'
  },
  areaSqft: {
    type: DataTypes.FLOAT,
    field: 'area_sqft'
  },
  areaSqm: {
    type: DataTypes.FLOAT,
    field: 'area_sqm'
  },
  roadRate: {
    type: DataTypes.FLOAT,
    field: 'road_rate'
  },
  houseRate: {
    type: DataTypes.FLOAT,
    field: 'house_rate'
  },
  capitalValue: {
    type: DataTypes.FLOAT,
    field: 'capital_value'
  },
  taxRate: {
    type: DataTypes.FLOAT,
    field: 'tax_rate'
  },
  taxAmount: {
    type: DataTypes.FLOAT,
    allowNull: false,
    field: 'tax_amount'
  },
  paymentStatus: {
    type: DataTypes.ENUM('pending', 'paid', 'overdue'),
    defaultValue: 'pending',
    field: 'payment_status'
  },
  familyId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'family_id'
  }
}, {
  tableName: 'properties',
  timestamps: true
});

module.exports = Property;
