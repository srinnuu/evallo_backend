const { sequelize } = require('./models');

async function migrate() {
  await sequelize.sync({ force: false });
  console.log('Database synced');
  process.exit(0);
}

migrate();
