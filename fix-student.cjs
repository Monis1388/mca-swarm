const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

mongoose.connect('mongodb://127.0.0.1:27017/sarwms').then(async () => {
  const UserSchema = new mongoose.Schema({
    id: String,
    email: String,
    role: String,
    departmentId: String,
    departmentName: String,
    classSectionId: String,
    className: String,
  }, { strict: false });
  const UserModel = mongoose.model('User', UserSchema);

  const DepartmentSchema = new mongoose.Schema({ id: String, name: String }, { strict: false });
  const DepartmentModel = mongoose.model('Department', DepartmentSchema);

  const ClassSectionSchema = new mongoose.Schema({ id: String, className: String }, { strict: false });
  const ClassSectionModel = mongoose.model('ClassSection', ClassSectionSchema);

  const users = await UserModel.find({ role: 'STUDENT' });
  console.log('Students found:', users.length);
  for (const user of users) {
    if (!user.classSectionId) {
      console.log('Found student missing classSectionId:', user.email);
      // We will assign them to BCA Sem 1 Sec A for now if they have no section
      const bcaClass = await ClassSectionModel.findOne({ className: /BCA Sem 1/i });
      if (bcaClass) {
        user.classSectionId = bcaClass.id;
        user.className = bcaClass.className;
        user.departmentId = bcaClass.departmentId;
        const dept = await DepartmentModel.findOne({ id: bcaClass.departmentId });
        if (dept) {
          user.departmentName = dept.name;
        }
        await user.save();
        console.log('Fixed user:', user.email, user.className);
      }
    }
  }
  process.exit(0);
});
