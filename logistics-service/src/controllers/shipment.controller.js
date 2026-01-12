const Shipment = require('../models/shipment.model');

exports.createShipment = async (req, res) => {
  try {
    const { sender, receiver, items } = req.body;
    const trackingNumber = 'LOG-' + Date.now();
    const userId = req.user.id;

    const newShipment = await Shipment.create(userId, trackingNumber, sender, receiver, items);
    res.status(201).json(newShipment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMyShipments = async (req, res) => {
  try {
    const shipments = await Shipment.findByUserId(req.user.id);
    res.json(shipments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.TrackShipments = async (req, res) => {
  try {
    const { resi } = req.body;
    const shipments = await Shipment.findByTrackNumb(resi);

    if (!shipments.length) {
      return res.status(404).json({ 
        message: `Pengiriman dengan nomor resi ${resi} tidak ditemukan.` 
      });
    }

    res.json(shipments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    // Validasi Role
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin only' });
    }

    const { id } = req.params;
    const { status } = req.body;
    
    const updated = await Shipment.updateStatus(id, status);
    
    if (!updated) {
      return res.status(404).json({ message: 'Shipment not found' });
    }
    
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};