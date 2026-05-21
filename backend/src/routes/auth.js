const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

const generateTokens = (userId) => {
  const access = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '15m' });
  const refresh = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { access, refresh };
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, targetBand } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide name, email and password' });
  }
  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: 'Email already registered' });

  const user = await User.create({ name, email, password, targetBand: targetBand || 7.0 });
  const { access, refresh } = generateTokens(user._id);

  user.refreshToken = refresh;
  await user.save();

  res.status(201).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    targetBand: user.targetBand,
    accessToken: access,
    refreshToken: refresh,
  });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const { access, refresh } = generateTokens(user._id);
  user.refreshToken = refresh;
  await user.save();

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    targetBand: user.targetBand,
    overallBand: user.overallBand,
    bandScores: user.bandScores,
    accessToken: access,
    refreshToken: refresh,
  });
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ message: 'No refresh token' });

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(403).json({ message: 'Invalid refresh token' });
    }
    const { access, refresh } = generateTokens(user._id);
    user.refreshToken = refresh;
    await user.save();
    res.json({ accessToken: access, refreshToken: refresh });
  } catch {
    res.status(403).json({ message: 'Refresh token expired' });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

// POST /api/auth/logout
router.post('/logout', protect, async (req, res) => {
  req.user.refreshToken = null;
  await req.user.save();
  res.json({ message: 'Logged out' });
});

module.exports = router;
