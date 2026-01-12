const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();

// --- 1. Middleware ---
app.use(cors());
app.use(express.json());

// --- 2. Database Initialization ---
const initDb = async () => {
    const queryText = `
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(50) DEFAULT 'user',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;
    try {
        await pool.query(queryText);
        console.log("Table 'users' is ready");
    } catch (err) {
        console.error("Error creating table:", err);
    }
};

// Jalankan initDb hanya jika TIDAK sedang dalam mode testing
if (process.env.NODE_ENV !== 'test') {
    initDb();
}

// --- 3. Swagger Configuration ---
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Auth Service API',
            version: '1.0.0',
            description: 'API untuk Registrasi, Login, dan Manajemen User',
        },
        paths: {
            '/api/auth/register': {
                post: {
                    summary: 'Daftar pengguna baru',
                    tags: ['Authentication'],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['email', 'password'],
                                    properties: {
                                        email: { type: 'string', example: 'user@example.com' },
                                        password: { type: 'string', example: 'password123' },
                                        role: { type: 'string', example: 'user' }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        201: { description: 'User berhasil didaftarkan' },
                        400: { description: 'Email sudah digunakan atau data tidak lengkap' }
                    }
                }
            },
            '/api/auth/login': {
                post: {
                    summary: 'Masuk dan dapatkan Token JWT',
                    tags: ['Authentication'],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['email', 'password'],
                                    properties: {
                                        email: { type: 'string', example: 'user@example.com' },
                                        password: { type: 'string', example: 'password123' }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        200: { 
                            description: 'Login berhasil',
                            content: {
                                'application/json': {
                                    schema: {
                                        type: 'object',
                                        properties: {
                                            token: { type: 'string', example: 'eyJhbGciOiJIUzI1Ni...' }
                                        }
                                    }
                                }
                            }
                        },
                        401: { description: 'Email atau password salah' }
                    }
                }
            }
        }
    },
    apis: [], 
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);

// --- 4. Routes ---
app.use('/api/auth', authRoutes);

// Swagger UI Routes
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));
app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerDocs);
});

// --- 5. Server Start Control ---
if (process.env.NODE_ENV !== 'test') {
    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => {
        console.log(`Auth Service running on port ${PORT}`);
    });
}

// --- 6. Export for Testing ---
module.exports = app;