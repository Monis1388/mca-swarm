const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  role: { type: String, required: true },
  permissions: { type: [String] },
  departmentId: { type: String },
  departmentName: { type: String },
  employeeId: { type: String },
  studentRollNo: { type: String },
  classSectionId: { type: String },
  className: { type: String },
  avatarUrl: { type: String },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: String },
  createdAt: { type: String },
  passwordHash: { type: String, required: true }
});

async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/sarwms');
  
  // Register the model if it doesn't exist, else retrieve it
  const User = mongoose.models.User || mongoose.model('User', UserSchema);
  
  const passwordHash = await bcrypt.hash('student123', 10);

  const students = [
    {
      id: 'stu_001',
      username: 'alice.s',
      email: 'alice.s@sarwms.edu',
      passwordHash: passwordHash,
      fullName: 'Alice Smith',
      role: 'STUDENT',
      studentRollNo: 'BCA2401',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      createdAt: new Date().toISOString()
    },
    {
      id: 'stu_002',
      username: 'bob.j',
      email: 'bob.j@sarwms.edu',
      passwordHash: passwordHash,
      fullName: 'Bob Johnson',
      role: 'STUDENT',
      studentRollNo: 'BCA2402',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      createdAt: new Date().toISOString()
    },
    {
      id: 'stu_003',
      username: 'charlie.d',
      email: 'charlie.d@sarwms.edu',
      passwordHash: passwordHash,
      fullName: 'Charlie Davis',
      role: 'STUDENT',
      studentRollNo: 'BCA2403',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      createdAt: new Date().toISOString()
    }
  ];

  try {
    await User.insertMany(students);
    console.log('Successfully inserted 3 mock students for BCA Sem 4 Sec A!');
  } catch (err) {
    if (err.code === 11000) {
      console.log('Students already exist, skipping insertion.');
    } else {
      console.error('Error inserting students:', err);
    }
  }
  
  mongoose.disconnect();
}

run().catch(console.error);
