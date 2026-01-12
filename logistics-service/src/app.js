const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./config/db');
const protect = require('./middlewares/auth.middleware');
const shipmentController = require('./controllers/shipment.controller');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();
app.use(cors());
app.use(express.json());

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Logistics Service API',
      version: '1.0.0',
      description: 'Dokumentasi API untuk pengiriman barang (Logistics)',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
    paths: {
      '/api/shipments': {
        post: {
          summary: 'Buat pengiriman baru (Shipment)',
          tags: ['Shipments'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    sender: { type: 'string', example: 'Budi' },
                    receiver: { type: 'string', example: 'Andi' },
                    items: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          item_name: { type: 'string', example: 'Laptop' },
                          quantity: { type: 'integer', example: 1 },
                          weight: { type: 'number', example: 2.5 }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: 'Shipment berhasil dibuat' },
            401: { description: 'Unauthorized (Token tidak valid)' }
          }
        }
      },
      '/api/shipments/tracking': {
        get: {
          summary: 'Lacak pengiriman berdasarkan nomor resi',
          tags: ['Shipments'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    resi: { type: 'string', example: 'LOG-1768168331108' },
                  }
                }
              }
            }
          },
          responses: {
            200: { description: 'Data pengiriman ditemukan' },
            404: { description: 'Nomor resi tidak ditemukan' }
          }
        }
      },
      '/api/shipments/my': {
        get: {
          summary: 'Lihat daftar pengiriman saya',
          tags: ['Shipments'],
          responses: {
            200: { description: 'Berhasil mengambil daftar pengiriman' }
          }
        }
      },
      '/api/shipments/{id}': {
        put: {
          summary: 'Update status pengiriman berdasarkan ID',
          tags: ['Shipments'],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' },
              description: 'ID unik pengiriman'
            }
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { 
                      type: 'string', 
                      example: 'Shipped',
                      description: 'Status baru (Pending, Shipped, Delivered, etc)'
                    }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: 'Status berhasil diperbarui' },
            404: { description: 'ID pengiriman tidak ditemukan' }
          }
        }
      },
    }
  },
  apis: [], // Dikosongkan karena sudah manual
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerDocs);
});

const initDb = async () => {
    try {
        const tableShipments = `
            CREATE TABLE IF NOT EXISTS shipments (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL,
                tracking_number VARCHAR(100) UNIQUE NOT NULL,
                sender TEXT NOT NULL,
                receiver TEXT NOT NULL,
                status VARCHAR(50) DEFAULT 'Pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );`;

        const tableDetails = `
            CREATE TABLE IF NOT EXISTS shipment_details (
                id SERIAL PRIMARY KEY,
                shipment_id INTEGER REFERENCES shipments(id) ON DELETE CASCADE,
                item_name VARCHAR(255) NOT NULL,
                quantity INTEGER NOT NULL,
                weight FLOAT,
                description TEXT
            );`;

        await pool.query(tableShipments);
        await pool.query(tableDetails);
        console.log("✅ Database schema synchronized (shipments & details)");
    } catch (err) {
        console.error("❌ Error creating tables:", err);
    }
};

if (process.env.NODE_ENV !== 'test') {
    initDb();
}

app.post('/api/shipments', protect, shipmentController.createShipment);
app.get('/api/shipments/tracking', protect, shipmentController.TrackShipments);
app.put('/api/shipments/:id', protect, shipmentController.updateStatus);
app.get('/api/shipments/my', protect, shipmentController.getMyShipments);

if (process.env.NODE_ENV !== 'test') {
    
    const PORT = process.env.PORT || 3002;
    app.listen(PORT, () => {
        console.log(`Logistics Service running on port ${PORT}`);
    });
}

// --- 6. Export for Testing ---
module.exports = app;