const request = require('supertest');
const app = require('../app'); 

describe('Shipment API', () => {
  let token;

  // Sebelum test dimulai, kita asumsikan sudah punya token
  // Dalam realita, kamu bisa melakukan login mock di sini
  beforeAll(() => {
    token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Miwicm9sZSI6InVzZXIiLCJpYXQiOjE3NjgxODc0NDIsImV4cCI6MTc2ODI3Mzg0Mn0.txWVd7v9h4CGxoSCm_AAclaS1QeVBSbxoQQ0Uk9gKzQ'; 
  });

  // Test 1: Berhasil membuat pengiriman
  it('should create a new shipment with valid token', async () => {
    const res = await request(app)
      .post('/api/shipments')
      .set('Authorization', `Bearer ${token}`) // Mengirim token di header
      .send({
        sender: 'Budi Jakarta',
        receiver: 'Susi Bandung',
        items: [
          { item_name: 'Buku', quantity: 2, weight: 1.5 }
        ]
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('tracking_number');
  });

  // Test 2: Gagal jika tidak ada token
  it('should fail to create shipment without token', async () => {
    const res = await request(app)
      .post('/api/shipments')
      .send({
        sender: 'Budi',
        receiver: 'Susi'
      });

    expect(res.statusCode).toEqual(401); // Unauthorized
  });

  // Test 3: Lacak pengiriman (Tracking)
  it('should find shipment by tracking number', async () => {
    const res = await request(app)
      .get('/api/shipments/tracking')
      .set('Authorization', `Bearer ${token}`)
      .send({ resi: 'TRX12345' }); // Simulasi query parameter ?resi=...

    // Jika data ada return 200, jika tidak ada return 404
    expect([200, 404]).toContain(res.statusCode);
  });
});