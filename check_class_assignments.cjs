const mongoose = require('mongoose');

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/academic_erp');
  
  const ClassSection = mongoose.connection.collection('classsections');
  const classes = await ClassSection.find({}).toArray();
  
  const User = mongoose.connection.collection('users');
  const users = await User.find({ role: 'CLASS_TEACHER' }).toArray();
  
  console.log("Class Teachers:");
  users.forEach(u => console.log(`- ${u.id}: ${u.fullName}`));
  
  console.log("\nClasses:");
  classes.forEach(c => console.log(`- ${c.id}: ${c.className} (Class Teacher ID: ${c.classTeacherId})`));
  
  process.exit(0);
}

main().catch(console.error);
