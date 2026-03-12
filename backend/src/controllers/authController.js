const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

const generateToken = (user) =>
  jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

// Flatten user for frontend (snake_case aliases)
const flattenUser = (u) => {
  const obj = u.toJSON ? u.toJSON() : u;
  return {
    ...obj,
    user_id:    obj.userId,
    student_id: obj.studentId || null,
    staff_id:   obj.staffId   || null,
    is_active:  obj.isActive,
    last_login: obj.lastLogin || null,
    avatar_url: obj.avatarUrl || null,
    created_at: obj.createdAt,
  };
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, role = 'student', studentId, staffId, department, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      studentId: studentId || undefined,
      staffId:   staffId   || undefined,
      department: department || undefined,
      phone: phone || undefined,
    });

    const token = generateToken(user);
    res.status(201).json({ message: 'Registration successful', token, user: flattenUser(user) });
  } catch (err) {
    console.error('Register error:', err);
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    res.status(500).json({ error: 'Registration failed' });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    if (!user.isActive) {
      return res.status(403).json({ error: 'Account is deactivated. Contact administrator.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    user.lastLogin = new Date();
    await user.save();

    ActivityLog.log({
      user: user._id,
      action: 'LOGIN',
      entity: 'User',
      entityId: user.userId,
      description: `${user.role} "${user.name}" logged in`,
    });

    const token = generateToken(user);
    // return safe user (passwordHash excluded via toJSON transform)
    res.json({ message: 'Login successful', token, user: flattenUser(user) });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user: flattenUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
};

// PUT /api/auth/profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone, department, address, avatarUrl, avatar_url } = req.body;
    const fields = {};
    if (name !== undefined)       fields.name       = name;
    if (phone !== undefined)      fields.phone      = phone;
    if (department !== undefined) fields.department = department;
    if (address !== undefined)    fields.address    = address;
    const av = avatarUrl ?? avatar_url;
    if (av !== undefined)         fields.avatarUrl  = av;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: fields },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'Profile updated', user: flattenUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// PUT /api/auth/change-password
const changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) {
      return res.status(400).json({ error: 'Both passwords are required' });
    }
    if (new_password.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user.id).select('+passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found' });

    const match = await bcrypt.compare(current_password, user.passwordHash);
    if (!match) return res.status(400).json({ error: 'Current password is incorrect' });

    user.passwordHash = await bcrypt.hash(new_password, 12);
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to change password' });
  }
};

module.exports = { register, login, getMe, updateProfile, changePassword };
