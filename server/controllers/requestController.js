const Request = require('../models/Request');
// We do not need to import User/Car models here, as long as they exist in your 'models' folder.

// 1. CREATE REQUEST (When User clicks "Buy")
exports.createRequest = async (req, res) => {
  try {
    const { carId, amount } = req.body;

    // CRITICAL: We save 'req.user.id'. 
    // This requires 'authMiddleware' in your route (see next file).
    const newRequest = new Request({
      user: req.user.id, 
      car: carId,
      amount: amount,
      status: 'pending'
    });

    const savedRequest = await newRequest.save();
    res.status(201).json(savedRequest);
  } 

  catch (err) 
  {
    res.status(500).json({ error: err.message });
  }
};

// 2. GET ALL REQUESTS (For Admin Dashboard)
exports.getAllRequests = async (req, res) => {
  try {
    // .populate('user', 'email') swaps the ID for the actual User Object
    const requests = await Request.find()
      .populate('user', 'email username') // Gets email and username
      .populate('car', 'name price')      // Gets car details
      .sort({ createdAt: -1 });

    res.status(200).json(requests);
  } 

  catch (err) 
  {
    res.status(500).json({ error: err.message });
  }
};

// 3. UPDATE STATUS (Approve/Reject)
exports.updateStatus = async (req, res) => {
  try 
  {
    const { status } = req.body;
    const request = await Request.findByIdAndUpdate(
      req.params.id, 
      { status }, 
      { new: true } // Return the updated document
    );
    res.status(200).json(request);
  } 
  
  catch (err) 
  {
    res.status(500).json({ error: err.message });
  }
};