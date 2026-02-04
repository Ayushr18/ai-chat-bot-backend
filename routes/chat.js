// routes/chat.js
const express = require('express');
const router = express.Router();
const { handleChatMessage } = require('../controllers/aiController');

// POST /api/chat - Handle chat messages
router.post('/', handleChatMessage);

module.exports = router;