const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'database.sqlite'),
  logging: false
});

const Organization = sequelize.define('Organization', {
  name: { type: DataTypes.STRING, allowNull: false, unique: true },
  adminEmail: { type: DataTypes.STRING, allowNull: false }
});

const User = sequelize.define('User', {
  email: { type: DataTypes.STRING, allowNull: false },
  passwordHash: { type: DataTypes.STRING, allowNull: false }
});

const Employee = sequelize.define('Employee', {
  name: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING },
  email: { type: DataTypes.STRING }
});

const Team = sequelize.define('Team', {
  name: { type: DataTypes.STRING, allowNull: false }
});

const Log = sequelize.define('Log', {
  entry: { type: DataTypes.TEXT, allowNull: false }
});

// Relationships
Organization.hasMany(User);
User.belongsTo(Organization);

Organization.hasMany(Employee);
Employee.belongsTo(Organization);

Organization.hasMany(Team);
Team.belongsTo(Organization);

// Many-to-many employee <-> team
const EmployeeTeam = sequelize.define('EmployeeTeam', {}, { timestamps: false });
Employee.belongsToMany(Team, { through: EmployeeTeam });
Team.belongsToMany(Employee, { through: EmployeeTeam });

module.exports = { sequelize, models: { Organization, User, Employee, Team, EmployeeTeam, Log } };
