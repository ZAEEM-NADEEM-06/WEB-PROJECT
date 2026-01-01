const mongoose = require('mongoose');

const TestDriveSchema = new mongoose.Schema({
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

phone: 
{ 
    type: String, 
    required: true 
},

date: 
{ 
    type: String, 
    required: true 
}, // Keeping as String for simple date input handling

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

module.exports = mongoose.model('TestDrive', TestDriveSchema);