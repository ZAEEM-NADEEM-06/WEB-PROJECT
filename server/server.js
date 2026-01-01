const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// --- IMPORTS ---
const User = require('./models/User');
const Car = require('./models/Car');
// NEW: Import the new models
const TestDrive = require('./models/TestDrive');
const Transaction = require('./models/Transaction');
const authMiddleware = require('./middleware/authMiddleware');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// --- 1. AUTH ROUTES (EXISTING) ---
app.post('/api/login', async (req, res) => 
{

  const { email, password } = req.body;
  const user = await User.findOne({ email, password }); // In production, hash passwords!

  if (user) 
  {
    // Return the user id so clients can authenticate requests (dev mode)
    res.json({ email: user.email, role: user.role, id: user._id });
  } 
  
  else 
  {
    res.status(401).json({ message: "Invalid Credentials" });
  }

});

app.post('/api/register', async (req, res) => 
{

  const { email, password, role } = req.body;

  try 
  {
    const newUser = await User.create({ email, password, role });
    res.json(newUser);
  } 
  
  catch (err) 
  {
    res.status(400).json({ error: err.message });
  }

});

// --- 2. CAR ROUTES (EXISTING) ---

// GET ALL CARS (For the Home Page)
app.get('/api/cars', async (req, res) => 
{
  try 
  {
    const cars = await Car.find(); // Fetch all cars from DB
    res.json(cars);
  } 
  
  catch (err) 
  {
    res.status(500).json({ error: err.message });
  }

});

// GET SINGLE CAR (For Car Details Page)
app.get('/api/cars/:id', async (req, res) => 
{
  try 
  {
    const car = await Car.findById(req.params.id);
    res.json(car);
  } 

  catch (err) 
  {
    res.status(404).json({ error: "Car not found" });
  }

});

// ADD A CAR (For Admin Dashboard)
app.post('/api/cars', async (req, res) => 
{
  try 
  {
    const newCar = await Car.create(req.body);
    res.status(201).json(newCar);
  } 
  
  catch (err) 
  {
    res.status(400).json({ error: err.message });
  }

});

// --- 3. NEW ROUTES (TEST DRIVES & TRANSACTIONS) ---

// Submit a Test Drive Request (requires auth)
app.post('/api/test-drives', authMiddleware, async (req, res) => 
{
  try 
  {
    // Ensure the server sets the authoritative user reference and userEmail
    const payload = { ...req.body, user: req.user.id, userEmail: req.user.email };
    const newDrive = new TestDrive(payload);
    await newDrive.save();
    res.status(201).json({ message: 'Test drive booked successfully' });
  } 
  
  catch (err) 
  {
    res.status(500).json({ error: err.message });
  }

});

// Submit a Purchase Request (requires auth)
app.post('/api/transactions', authMiddleware, async (req, res) => 
{
  try 
  {
    const payload = { ...req.body, user: req.user.id, userEmail: req.user.email };
    const newTrans = new Transaction(payload);
    await newTrans.save();
    res.status(201).json({ message: 'Transaction recorded successfully' });
  } 
  
  catch (err) 
  {
    res.status(500).json({ error: err.message });
  }

});
// --- 4. ADMIN DASHBOARD DATA ROUTES ---

// Get All Data (Test Drives & Transactions) — populate user for canonical email
app.get('/api/admin/data', async (req, res) => 
{
  try 
  {
    const testDrives = await TestDrive.find().populate('user', 'email').sort({ createdAt: -1 });
    const transactions = await Transaction.find().populate('user', 'email').sort({ createdAt: -1 });
    res.json({ testDrives, transactions });
  } 

  catch (err) 
  {
    res.status(500).json({ error: err.message });
  }

});

// Update Status (Approve/Reject)
app.put('/api/admin/update-status', async (req, res) => 
{
  const { id, type, status } = req.body;
  try 
  {
    if (type === 'testdrive') 
    {
      await TestDrive.findByIdAndUpdate(id, { status });
    } 
    
    else if (type === 'transaction') 
    {
      await Transaction.findByIdAndUpdate(id, { status });
    }

    res.json({ success: true, status });
  } 
  
  catch (err) 
  {
    res.status(500).json({ error: err.message });
  }
  
});

// Admin: Assign a User to an existing TestDrive/Transaction
// Accepts { id, type, userId?, userEmail? } and requires admin role
app.patch('/api/admin/assign-user', authMiddleware, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const { id, type, userId, userEmail } = req.body;
    if (!id || !type) return res.status(400).json({ message: 'Missing id or type' });

    // Resolve user by id or email
    let user = null;
    if (userId) user = await User.findById(userId);
    else if (userEmail) user = await User.findOne({ email: userEmail });

    if (!user) return res.status(404).json({ message: 'User not found' });

    let updated = null;
    if (type === 'testdrive') {
      updated = await TestDrive.findByIdAndUpdate(id, { user: user._id, userEmail: user.email }, { new: true });
    } else if (type === 'transaction') {
      updated = await Transaction.findByIdAndUpdate(id, { user: user._id, userEmail: user.email }, { new: true });
    } else {
      return res.status(400).json({ message: 'Invalid type' });
    }

    if (!updated) return res.status(404).json({ message: 'Record not found' });
    res.json({ success: true, updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Resolve a User by email (read-only helper)
app.get('/api/admin/user-by-email', authMiddleware, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: 'Missing email' });

    const user = await User.findOne({ email }).select('email _id');
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/cars/:id', async (req, res) => 
{
  try 
  {
    await Car.findByIdAndDelete(req.params.id);
    res.json({ message: "Car deleted successfully" });
  } 
  
  catch (err) 
  {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));