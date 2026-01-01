const User = require('../models/User');

module.exports = async (req, res, next) => {
  try {
    const userId = req.header('x-user-id');
    if (!userId) return res.status(401).json({ message: 'Unauthorized: missing user id header' });

    const user = await User.findById(userId);
    if (!user) return res.status(401).json({ message: 'Unauthorized: user not found' });

    req.user = { id: user._id, email: user.email, role: user.role };
    next();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
