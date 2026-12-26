const express = require('express');
const authenticateToken = require('../middlewares/authenticateToken');
const authorizeRole = require('../middlewares/authorizeRole');

const router = express.Router();

// Access Rule: only the admin can add books (saving the book is added with CRUD)
router.post('/', authenticateToken, authorizeRole('admin'), (req, res) => {
  res.json({ success: true, message: 'Admin access granted.' });
});

module.exports = router;
