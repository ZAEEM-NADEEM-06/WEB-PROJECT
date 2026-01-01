const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');

// Middleware to check if user is logged in
const authMiddleware = require('../middleware/authMiddleware'); 

// ROUTE: Create Order (Needs Auth to know who the user is)
router.post('/', authMiddleware, requestController.createRequest);

// ROUTE: Get All Orders (Admin only)
router.get('/', requestController.getAllRequests);

// ROUTE: Update Status (Admin only)
router.put('/:id', requestController.updateStatus);

module.exports = router;