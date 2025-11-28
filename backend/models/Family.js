const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Family = sequelize.define('Family', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  familyName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'family_name'
  },
  headOfFamily: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'head_of_family'
  }
}, {
  tableName: 'families',
  timestamps: true
});

module.exports = Family;
