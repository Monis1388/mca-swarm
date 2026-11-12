const jwt = require('jsonwebtoken');
const token = jwt.sign({ id: 'usr_1787728420815', role: 'TEACHER' }, 'sarwms_super_secret_jwt_key_2026');
const classSectionId = 'cls_1787728050507';
const subjectId = 'sbj_1787728529729';

async function safeFetchJson(url, options) {
  const res = await fetch(url, options);
  const data = await res.json();
  return { ok: res.ok, data };
}

async function loadStudentsAndMarks() {
  const headers = { Authorization: `Bearer ${token}` };
  
  const [stuRes, marksRes] = await Promise.all([
    safeFetchJson(`http://127.0.0.1:3000/api/marks/students?classSectionId=${classSectionId}`, { headers }),
    safeFetchJson(`http://127.0.0.1:3000/api/marks?subjectId=${subjectId}&classSectionId=${classSectionId}`, { headers })
  ]);

  let stList = [];
  let mList = [];
  
  if (stuRes.ok && stuRes.data?.success) stList = stuRes.data.students || [];
  if (marksRes.ok && marksRes.data?.success) mList = marksRes.data.marks || [];

  const mData = {};
  
  stList.forEach(st => {
    mData[st.id] = {
      studentId: st.id,
      studentName: st.fullName,
      rollNumber: st.studentRollNo || 'N/A',
      internalMarks: 0,
      attendanceMarks: 0,
      vivaMarks: 0,
      totalMarks: 0
    };
  });

  mList.forEach(m => {
    if (m.studentId.startsWith('manual_')) {
      const matchedStudent = stList.find(s => s.studentRollNo === m.rollNumber);
      if (matchedStudent) {
        m.studentId = matchedStudent.id;
      }
    }
    mData[m.studentId] = {
      ...mData[m.studentId],
      ...m
    };
  });

  const filteredData = Object.values(mData).filter(entry => 
    entry.studentName.toLowerCase().includes("") || 
    entry.rollNumber.toLowerCase().includes("")
  );

  console.log("Filtered Data Length:", filteredData.length);
  console.log("Filtered Data:", JSON.stringify(filteredData, null, 2));
}

loadStudentsAndMarks().catch(console.error);
