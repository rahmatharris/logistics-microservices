const pool = require('../config/db');

const Shipment = {
  // CREATE: Sekarang menerima array 'items'
  create: async (userId, trackingNumber, sender, receiver, items) => {
    const client = await pool.connect(); // Mengambil satu koneksi dari pool
    try {
      await client.query('BEGIN'); // Memulai transaksi

      // 1. Insert ke tabel utama (shipments)
      const shipQuery = `
        INSERT INTO shipments (user_id, tracking_number, sender, receiver, status) 
        VALUES ($1, $2, $3, $4, 'Pending') RETURNING *`;
      const shipRes = await client.query(shipQuery, [userId, trackingNumber, sender, receiver]);
      const shipmentId = shipRes.rows[0].id;

      // 2. Insert semua barang ke tabel detail (shipment_details) secara looping
      const detailQuery = `
        INSERT INTO shipment_details (shipment_id, item_name, quantity, weight, description) 
        VALUES ($1, $2, $3, $4, $5)`;
      
      for (let item of items) {
        await client.query(detailQuery, [
          shipmentId, 
          item.item_name, 
          item.quantity, 
          item.weight,
          item.description
        ]);
      }

      await client.query('COMMIT'); // Simpan permanen jika semua berhasil
      
      // Mengembalikan data header beserta rinciannya
      return { ...shipRes.rows[0], items };
    } catch (error) {
      await client.query('ROLLBACK'); // Batalkan semuanya jika ada satu saja yang gagal
      throw error;
    } finally {
      client.release(); // Kembalikan koneksi ke pool
    }
  },

  // GET ALL: Mengambil semua pengiriman
  getAll: async () => {
    const { rows } = await pool.query('SELECT * FROM shipments ORDER BY created_at DESC');
    return rows;
  },

  // FIND BY USER ID: Mengambil pengiriman milik user tertentu
  findByUserId: async (userId) => {
    const query = 'SELECT * FROM shipments WHERE user_id = $1 ORDER BY created_at DESC';
    const { rows } = await pool.query(query, [userId]);
    return rows;
  },

  findByTrackNumb: async (resi) => {
    const query = 'SELECT tracking_number, status FROM shipments WHERE tracking_number = $1';
    const { rows } = await pool.query(query, [resi]);
    return rows;
  },

  // GET BY ID WITH DETAILS: Mengambil satu pengiriman lengkap dengan daftar barangnya (JOIN)
  getById: async (id) => {
    // Query ini menggabungkan tabel shipment dengan details-nya
    const query = `
      SELECT s.*, 
             json_agg(sd.*) as items
      FROM shipments s
      LEFT JOIN shipment_details sd ON s.id = sd.shipment_id
      WHERE s.id = $1
      GROUP BY s.id`;
    
    const { rows } = await pool.query(query, [id]);
    return rows[0];
  },

  // UPDATE STATUS: Hanya mengubah status
  updateStatus: async (id, status) => {
    const query = 'UPDATE shipments SET status = $1 WHERE id = $2 RETURNING *';
    const { rows } = await pool.query(query, [status, id]);
    return rows[0];
  }
};

module.exports = Shipment;