import mongoose from 'mongoose';
import { MarksModel } from './src/server/models/Marks';

async function test() {
  await mongoose.connect('mongodb://127.0.0.1:27017/sarwms');
  try {
    const recordData = {
      studentId: 'usr_123',
      studentName: 'test',
      rollNumber: 'test',
      subjectId: 'sbj_123',
      subjectName: '',
      classSectionId: 'cls_123',
      className: '',
      teacherId: 'usr_abc',
      internalMarks: 10,
      attendanceMarks: 5,
      vivaMarks: 8,
      totalMarks: 23
    };
    const newRecord = new MarksModel(recordData);
    await newRecord.save();
    console.log('Saved successfully');
  } catch (err: any) {
    console.log('Error:', err.message);
  }
  process.exit(0);
}
test();
