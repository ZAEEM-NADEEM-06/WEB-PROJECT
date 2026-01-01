const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
  // --- FIX START ---
  // You must specify 'type: mongoose.Schema.Types.ObjectId' AND 'ref: User'
  // If this is just type: String, populate will FAIL.
  user: 
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // This must match the name in mongoose.model('User', schema)
    required: true
  },

  car: 
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: true
  },
  // --- FIX END ---
  amount: 
  { 
    type: Number, 
    required: true 
 },

  status: 
  { 
    type: String, 
    default: 'pending', 
    enum: ['pending', 'approved', 'rejected'] 
  },

  createdAt: 
  { 
    type: Date, 
    default: Date.now 
 }

});

module.exports = mongoose.model('Request', RequestSchema);