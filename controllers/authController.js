const bcrypt = require('bcryptjs');
const User = require('../models/User');

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, adminKey } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    if ([name, email, password].some((value) => typeof value !== 'string')) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password must be text.',
      });
    }

    // Only someone who knows ADMIN_KEY can register as admin
    if (role === 'admin' && (!process.env.ADMIN_KEY || adminKey !== process.env.ADMIN_KEY)) {
      return res.status(403).json({
        success: false,
        message: 'A valid adminKey is required to register as admin.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role === 'admin' ? 'admin' : 'customer',
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register };
