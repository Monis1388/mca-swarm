const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/sarwms').then(async () => {
  const db = mongoose.connection.db;
  const result = await db.collection('users').updateOne({ username: 'admin@sarwms.edu' }, { $set: { isActive: true } });
  console.log(result);
  process.exit(0);
}).catch(console.error);
