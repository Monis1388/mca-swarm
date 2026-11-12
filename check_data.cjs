const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/sarwms');
  
  const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
  const Timetable = mongoose.model('Timetable', new mongoose.Schema({}, { strict: false }));
  
  const students = await User.find({ role: 'STUDENT' });
  const timetables = await Timetable.find({});
  
  console.log('--- Students ---');
  students.forEach(s => console.log(s.fullName, s.role, s.classSectionId));
  
  console.log('--- Timetables ---');
  timetables.forEach(t => console.log(t.id, t.subjectName, t.classSectionId, t.className));
  
  mongoose.disconnect();
}

run().catch(console.error);
