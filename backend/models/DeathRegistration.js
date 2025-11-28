const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const DeathRegistration = sequelize.define('DeathRegistration', {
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
  deceasedName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'deceased_name'
  },
  deceasedNameMarathi: {
    type: DataTypes.STRING,
    field: 'deceased_name_marathi'
  },
  dateOfBirth: {
    type: DataTypes.DATEONLY,
    field: 'date_of_birth'
  },
  dateOfDeath: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'date_of_death'
  },
  timeOfDeath: {
    type: DataTypes.TIME,
    field: 'time_of_death'
  },
  age: {
    type: DataTypes.INTEGER
  },
  gender: {
    type: DataTypes.ENUM('Male', 'Female', 'Other'),
    allowNull: false
  },
  placeOfDeath: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'place_of_death'
  },
  causeOfDeath: {
    type: DataTypes.STRING,
    field: 'cause_of_death'
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  relativeName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'relative_name'
  },
  relationWithDeceased: {
    type: DataTypes.STRING,
    field: 'relation_with_deceased'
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
  tableName: 'death_registrations',
  timestamps: true
});

module.exports = DeathRegistration;
