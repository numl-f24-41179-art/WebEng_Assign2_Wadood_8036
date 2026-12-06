require('dotenv').config();

const express = require('express');
const bcrypt = require('bcrypt');
const pool = require('./db');

const app = express();

app.use(express.json());

// Register a new user
app.post('/users', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email, and password are required.'
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user in PostgreSQL
    const result = await pool.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name, email, hashedPassword]
    );

    return res.status(201).json({
      message: 'User registered successfully.',
      user: result.rows[0]
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        message: 'Email already exists.'
      });
    }

    console.error('Registration error:', error.message);

    return res.status(500).json({
      message: 'Internal server error.'
    });
  }
});

module.exports = app;