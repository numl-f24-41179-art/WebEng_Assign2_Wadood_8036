require('dotenv').config();

const request = require('supertest');
const app = require('./app');
const pool = require('./db');

const testEmail = `test-${Date.now()}@example.com`;

afterEach(async () => {
  await pool.query('DELETE FROM users WHERE email = $1', [testEmail]);
});

afterAll(async () => {
  await pool.end();
});

test('POST /users creates and stores a user in PostgreSQL', async () => {
  const response = await request(app)
    .post('/users')
    .send({
      name: 'Test User',
      email: testEmail,
      password: 'TestPassword123!'
    });

  expect(response.status).toBe(201);
  expect(response.body.user.email).toBe(testEmail);

  // Verify the user was actually stored in PostgreSQL
  const result = await pool.query(
    'SELECT id, name, email, password FROM users WHERE email = $1',
    [testEmail]
  );

  expect(result.rows).toHaveLength(1);
  expect(result.rows[0].name).toBe('Test User');
  expect(result.rows[0].email).toBe(testEmail);
  expect(result.rows[0].password).not.toBe('TestPassword123!');
});