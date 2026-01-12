const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
// Pastikan kamu sudah punya middleware protect untuk profile
const protect = require('../middlewares/auth.middleware');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/profile', protect, authController.getProfile);

module.exports = router;