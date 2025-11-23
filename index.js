const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { sequelize } = require('./models');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(bodyParser.json());

app.use('/api', routes);

app.get('/', (req, res) => res.json({ status: 'HRMS backend running' }));

async function start() {
  await sequelize.sync();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start();
