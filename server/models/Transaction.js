const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
carId: 
{ 
    type: String, 
    required: true 
},

carName: 
{ 
    type: String, 
    required: true 
},

user: 
{ 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
},

userEmail: 
{ 
    type: String
},

amount: 
{ 
    type: Number, 
    required: true 
},

status: 
{ 
    type: String, 
    default: 'Pending' 
}, // Pending, Approved, Rejected

createdAt: 
{ 
    type: Date, 
    default: Date.now 
}

});

module.exports = mongoose.model('Transaction', TransactionSchema);