const mongoose = require('mongoose');

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/sarwms');
  
  const ClassSection = mongoose.connection.collection('classsections');
  await ClassSection.updateOne({ id: 'cls_1787728050507' }, { $set: { classTeacherId: 'clsteac', classTeacherName: 'pardeep' } });
  console.log("Updated Class BCA Sem 1 Sec A with class teacher pardeep");
  
  process.exit(0);
}

main().catch(console.error);