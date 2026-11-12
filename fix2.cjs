const mongoose = require('mongoose');
async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/sarwms');
  const db = mongoose.connection;
  await db.collection('classsections').updateOne({ id: 'cls_1787728050507' }, { $set: { classTeacherId: 'usr_1787728373983', classTeacherName: 'rohan' } });
  await db.collection('classsections').updateOne({ id: 'cls_1787728060738' }, { $set: { classTeacherId: 'usr_1787668366390', classTeacherName: 'polo sir' } });
  console.log('Fixed');
  process.exit(0);
}
main().catch(console.error);
