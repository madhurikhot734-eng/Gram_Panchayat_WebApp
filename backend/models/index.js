const User = require('./User');
const Family = require('./Family');
const Property = require('./Property');
const WaterConnection = require('./WaterConnection');
const Certificate = require('./Certificate');
const Grievance = require('./Grievance');
const HouseNumberRequest = require('./HouseNumberRequest');
const WaterConnectionRequest = require('./WaterConnectionRequest');
const Payment = require('./Payment');
const PartialPayment = require('./PartialPayment');
const BirthRegistration = require('./BirthRegistration');
const DeathRegistration = require('./DeathRegistration');
const MarriageRegistration = require('./MarriageRegistration');

// Define associations
User.belongsTo(Family, { foreignKey: 'familyId', as: 'family' });
Family.hasMany(User, { foreignKey: 'familyId', as: 'members' });

Property.belongsTo(Family, { foreignKey: 'familyId', as: 'family' });
Family.hasMany(Property, { foreignKey: 'familyId', as: 'properties' });

WaterConnection.belongsTo(Family, { foreignKey: 'familyId', as: 'family' });
Family.hasMany(WaterConnection, { foreignKey: 'familyId', as: 'waterConnections' });

Certificate.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Certificate, { foreignKey: 'userId', as: 'certificates' });

Grievance.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Grievance, { foreignKey: 'userId', as: 'grievances' });

Payment.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Payment, { foreignKey: 'userId', as: 'payments' });

Payment.belongsTo(Family, { foreignKey: 'familyId', as: 'family' });
Family.hasMany(Payment, { foreignKey: 'familyId', as: 'payments' });

PartialPayment.belongsTo(Payment, { foreignKey: 'paymentId', as: 'payment' });
Payment.hasMany(PartialPayment, { foreignKey: 'paymentId', as: 'contributions' });

PartialPayment.belongsTo(User, { foreignKey: 'userId', as: 'contributor' });
User.hasMany(PartialPayment, { foreignKey: 'userId', as: 'contributions' });

BirthRegistration.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(BirthRegistration, { foreignKey: 'userId', as: 'birthRegistrations' });

DeathRegistration.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(DeathRegistration, { foreignKey: 'userId', as: 'deathRegistrations' });

MarriageRegistration.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(MarriageRegistration, { foreignKey: 'userId', as: 'marriageRegistrations' });

module.exports = {
  User,
  Family,
  Property,
  WaterConnection,
  Certificate,
  Grievance,
  HouseNumberRequest,
  WaterConnectionRequest,
  Payment,
  PartialPayment,
  BirthRegistration,
  DeathRegistration,
  MarriageRegistration
};
