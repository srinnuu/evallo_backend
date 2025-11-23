const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const { models } = require('./models');
const { sign, verifyToken } = require('./auth');
const logger = require('./logger');

// Create Organization -> also creates Admin User
router.post('/org', async (req, res) => {
  const { name, adminEmail, adminPassword } = req.body;

  if (!name || !adminEmail || !adminPassword)
    return res.status(400).json({ error: 'Missing fields' });

  try {
    const org = await models.Organization.create({ name, adminEmail });
    const passwordHash = await bcrypt.hash(adminPassword, 10);

    const user = await models.User.create({
      email: adminEmail,
      passwordHash,
      OrganizationId: org.id
    });

    const token = sign({ userId: user.id, orgId: org.id });

    logger.info(`Organization '${org.name}' created with admin ${adminEmail}`);

    res.json({ token, org });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const user = await models.User.findOne({ where: { email } });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = sign({ userId: user.id, orgId: user.OrganizationId });

  logger.info(`User '${email}' logged in`);
  res.json({ token });
});

// Protected Routes
router.use(verifyToken);

// EMPLOYEES CRUD
router.post('/employees', async (req, res) => {
  const emp = await models.Employee.create({ ...req.body, OrganizationId: req.user.orgId });
  logger.info(`Employee created: ${emp.id}`);
  res.json(emp);
});

router.get('/employees', async (req, res) => {
  const list = await models.Employee.findAll({
    where: { OrganizationId: req.user.orgId },
    include: models.Team
  });
  res.json(list);
});

router.put('/employees/:id', async (req, res) => {
  const emp = await models.Employee.findByPk(req.params.id);
  if (!emp) return res.status(404).json({ error: 'Not found' });

  await emp.update(req.body);
  res.json(emp);
});

router.delete('/employees/:id', async (req, res) => {
  const emp = await models.Employee.findByPk(req.params.id);
  if (!emp) return res.status(404).json({ error: 'Not found' });

  await emp.destroy();
  res.json({ success: true });
});

// TEAMS CRUD
router.post('/teams', async (req, res) => {
  const team = await models.Team.create({
    name: req.body.name,
    OrganizationId: req.user.orgId
  });
  res.json(team);
});

router.get('/teams', async (req, res) => {
  const list = await models.Team.findAll({
    where: { OrganizationId: req.user.orgId },
    include: models.Employee
  });
  res.json(list);
});

router.put('/teams/:id', async (req, res) => {
  const team = await models.Team.findByPk(req.params.id);
  if (!team) return res.status(404).json({ error: 'Not found' });

  await team.update(req.body);
  res.json(team);
});

router.delete('/teams/:id', async (req, res) => {
  const team = await models.Team.findByPk(req.params.id);
  if (!team) return res.status(404).json({ error: 'Not found' });

  await team.destroy();
  res.json({ success: true });
});

// Assign employee to team
router.post('/teams/:teamId/assign', async (req, res) => {
  const team = await models.Team.findByPk(req.params.teamId);
  const emp = await models.Employee.findByPk(req.body.employeeId);

  if (!team || !emp) return res.status(404).json({ error: 'Not found' });

  await team.addEmployee(emp);
  res.json({ success: true });
});

// Logs
router.get('/logs', async (req, res) => {
  const logs = await models.Log.findAll({ order: [['createdAt', 'DESC']] });
  res.json(logs);
});

module.exports = router;
