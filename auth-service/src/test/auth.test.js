const request = require('supertest');
const app = require('../app'); // Import aplikasi express kamu

describe('Authentication API', () => {
  const testUser = {
    email: `test_${Date.now()}@example.com`, // Gunakan email unik
    password: 'password123'
  };

it('should register a new user successfully', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: testUser.email, // Username unik setiap test
        password: testUser.password,
        role: 'user'
      });

    expect(res.statusCode).toEqual(201);
  });
  
  it('should login successfully with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token'); // Harus mengembalikan token JWT
  });

  it('should fail to login with wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: 'salah_password'
      });

    expect(res.statusCode).toEqual(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

});