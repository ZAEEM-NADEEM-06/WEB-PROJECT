const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({

name: 
{ 
    type: String, 
    required: true 
},
       // e.g. "Porsche 911 GT3"
brand: 
{ 
    type: String, 
    required: true 
},   
   // e.g. "Porsche"
price: 
{ 
    type: Number, 
    required: true 
},  
    // e.g. 250000
image: 
{ 
    type: String, 
    required: true 
},   
   // URL to the image
specs: 
{ 
    type: String 
},          
   // e.g. "502 HP, 0-60 3.2s"
status: 
{ 
    type: String, 
    enum: ['available', 'sold'], 
    default: 'available' 
}
},

{ 
    timestamps: true 
});

module.exports = mongoose.model('Car', carSchema);