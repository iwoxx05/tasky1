const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { nanoid } = require('nanoid');
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');
const JWT_SECRET = 'dev_secret_change_me';
const ACCESS_CODE = 'IWOXX_4';
const ADMIN_CODE = 'IWOXX_28A';

function readData() {
  if (!fs.existsSync(DATA_FILE)) return { users: [], tasks: [], badges: [] };
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Initialize data file
if (!fs.existsSync(DATA_FILE)) {
  writeData({ users: [], tasks: [], badges: [] });
}

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helpers
function createToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing token' });
  const token = auth.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Routes
app.post('/login', (req, res) => {
  const { username, code } = req.body;
  if (!username || !code) return res.status(400).json({ error: 'username and code required' });
  const data = readData();

  if (code !== ACCESS_CODE) return res.status(403).json({ error: 'Invalid access code' });

  let user = data.users.find(u => u.username === username);
  if (!user) {
    user = {
      id: nanoid(),
      username,
      createdAt: new Date().toISOString(),
      streak: 0,
      lastCompletionDate: null,
      badges: []
    };
    data.users.push(user);
    writeData(data);
  }

  const token = createToken({ id: user.id, username: user.username, role: 'user' });
  res.json({ token, user });
});

app.post('/admin/login', (req, res) => {
  const { code } = req.body;
  if (code !== ADMIN_CODE) return res.status(403).json({ error: 'Invalid admin code' });
  const token = createToken({ id: 'admin', username: 'admin', role: 'admin' });
  res.json({ token });
});

app.get('/tasks', authMiddleware, (req, res) => {
  const data = readData();
  const userTasks = data.tasks.filter(t => t.userId === req.user.id);
  res.json(userTasks);
});

app.post('/tasks', authMiddleware, (req, res) => {
  const { title, notes, completedAt } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const data = readData();
  const task = {
    id: nanoid(),
    userId: req.user.id,
    title,
    notes: notes || '',
    completedAt: completedAt || new Date().toISOString()
  };
  data.tasks.push(task);

  // Update user streak and badges
  const user = data.users.find(u => u.id === req.user.id);
  if (user) {
    const today = new Date().toISOString().slice(0,10);
    const last = user.lastCompletionDate ? user.lastCompletionDate.slice(0,10) : null;
    if (last === today) {
      // same day, do nothing
    } else {
      // if previous day was yesterday, increment streak
      const yesterday = new Date(Date.now() - 24*60*60*1000).toISOString().slice(0,10);
      if (last === yesterday) user.streak = (user.streak || 0) + 1;
      else user.streak = 1;
      user.lastCompletionDate = new Date().toISOString();
    }

    // simple badge logic
    if (user.streak === 7 && !user.badges.includes('7-day-streak')) user.badges.push('7-day-streak');
    if (user.streak === 30 && !user.badges.includes('30-day-streak')) user.badges.push('30-day-streak');
  }

  writeData(data);
  res.json(task);
});

app.get('/history', authMiddleware, (req, res) => {
  const data = readData();
  const userTasks = data.tasks.filter(t => t.userId === req.user.id).sort((a,b) => new Date(b.completedAt) - new Date(a.completedAt));
  res.json(userTasks);
});

app.get('/me', authMiddleware, (req, res) => {
  const data = readData();
  const user = data.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// Admin routes
function adminMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing token' });
  const token = auth.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
    req.admin = payload;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

app.get('/admin/users', adminMiddleware, (req, res) => {
  const data = readData();
  res.json(data.users);
});

app.get('/admin/reports', adminMiddleware, (req, res) => {
  const data = readData();
  // basic analytics
  const totalUsers = data.users.length;
  const totalTasks = data.tasks.length;
  const avgTasksPerUser = totalUsers ? (totalTasks / totalUsers) : 0;
  const topStreaks = data.users.slice().sort((a,b) => (b.streak||0)-(a.streak||0)).slice(0,10);
  res.json({ totalUsers, totalTasks, avgTasksPerUser, topStreaks });
});

// Content management (simple)
app.get('/content', adminMiddleware, (req, res) => {
  const data = readData();
  res.json(data.badges);
});

app.post('/content', adminMiddleware, (req, res) => {
  const { id, title, description } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const data = readData();
  const item = { id: id||nanoid(), title, description: description||'' };
  data.badges.push(item);
  writeData(data);
  res.json(item);
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
