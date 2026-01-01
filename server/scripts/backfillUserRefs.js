const connectDB = require('../config/db');
const TestDrive = require('../models/TestDrive');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

(async () => {
  try {
    await connectDB();
    console.log('DB connected — starting backfill');

    let fixed = 0;
    const drives = await TestDrive.find({ user: { $exists: false }, userEmail: { $exists: true, $ne: '' } });
    for (const d of drives) {
      const u = await User.findOne({ email: d.userEmail });
      if (u) {
        d.user = u._id;
        await d.save();
        fixed++;
      }
    }
    console.log(`TestDrives updated: ${fixed}`);

    fixed = 0;
    const trans = await Transaction.find({ user: { $exists: false }, userEmail: { $exists: true, $ne: '' } });
    for (const t of trans) {
      const u = await User.findOne({ email: t.userEmail });
      if (u) {
        t.user = u._id;
        await t.save();
        fixed++;
      }
    }
    console.log(`Transactions updated: ${fixed}`);

    console.log('Backfill complete.');
    process.exit(0);
  } catch (err) {
    console.error('Backfill failed:', err);
    process.exit(1);
  }
})();
