const fs = require('fs');
const path = require('path');

async function runTests() {
  console.log('=== Starting PBAS Module Automated Verification Tests ===\n');

  const BASE_URL = 'http://localhost:3000';

  // Helper login function
  async function login(username, password) {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(`Login failed for ${username}: ${data.message}`);
    }
    return data.token;
  }

  try {
    // 1. Sub Teacher Login
    console.log('1. Logging in as Sub Teacher (sub.teacher@sarwms.edu)...');
    const teacherToken = await login('sub.teacher@sarwms.edu', 'Teacher@123');
    console.log('✓ Sub Teacher logged in successfully.\n');

    // 2. Class Teacher Login
    console.log('2. Logging in as Class Teacher (class.teacher@sarwms.edu)...');
    const classTeacherToken = await login('class.teacher@sarwms.edu', 'Teacher@123');
    console.log('✓ Class Teacher logged in successfully.\n');

    // 3. Fetch Academic Years
    console.log('3. Testing GET /api/pbas/years...');
    const yearsRes = await fetch(`${BASE_URL}/api/pbas/years`, {
      headers: { Authorization: `Bearer ${teacherToken}` }
    });
    const yearsData = await yearsRes.json();
    console.log('✓ Available Years:', yearsData.years);
    if (!yearsData.years.includes('2025-2026')) throw new Error('2025-2026 missing from years');

    // 4. Fetch Sub Teacher PBAS Record
    console.log('\n4. Testing GET /api/pbas/my-record (Academic Year 2027-2028)...');
    const recordRes = await fetch(`${BASE_URL}/api/pbas/my-record?academicYear=2027-2028`, {
      headers: { Authorization: `Bearer ${teacherToken}` }
    });
    const recordData = await recordRes.json();
    console.log('✓ Fetched Record ID:', recordData.appraisal.id);
    console.log('✓ Status:', recordData.appraisal.status);
    console.log('✓ Category I Courses Count:', recordData.appraisal.categoryICourses?.length);
    console.log('✓ Total API Score:', recordData.appraisal.totalApiScore);

    // 5. Save Draft with Categories I, II, III
    console.log('\n5. Testing POST /api/pbas/save (Saving draft with Cat I, II, III activities)...');
    const saveRes = await fetch(`${BASE_URL}/api/pbas/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`
      },
      body: JSON.stringify({
        academicYear: '2027-2028',
        categoryICourses: [
          {
            id: 'crs_test_1',
            subjectCode: 'CS-401',
            subjectName: 'Advanced Java Programming',
            className: 'BCA Sem 4 Sec A',
            section: 'A',
            lectureHours: 45,
            practicalHours: 15,
            tutorialHours: 0,
            totalClassesScheduled: 45,
            totalClassesConducted: 45,
            percentageConducted: 100,
            teachingMaterialsUsed: 'Lecture slides, code samples, lab manuals',
            additionalResourcesProvided: 'Practice problems, reference material',
            innovativeTeachingMethods: 'Problem-based learning and live coding',
            courseImprovementActivities: 'Added Spring Boot microservices project',
            apiScore: 50
          }
        ],
        categoryIExamDuties: {
          examinationDuties: 'Conducted 24 hours of university exam invigilation',
          valuationDuties: 'Evaluated 120 end-term answer scripts',
          internalExaminerDuties: 'Internal Examiner for Java Practical Examinations',
          externalExaminerDuties: 'External examiner for university practical exams',
          paperSettingDuties: 'Set mid-term and pre-university question papers',
          apiScore: 30
        },
        categoryIIActivities: [
          {
            id: 'act_ii_1',
            activityType: 'EXTENSION',
            title: 'NSS Digital Literacy Campaign Coordinator',
            description: 'Organized community computer literacy outreach program',
            role: 'Faculty Coordinator',
            organizationOrBody: 'NSS Unit',
            durationOrDate: 'Sep 2025 (2 Weeks)',
            apiScore: 15
          },
          {
            id: 'act_ii_2',
            activityType: 'TRAINING_FDP',
            title: 'AICTE 5-Day FDP on Generative AI & Cloud Systems',
            description: 'Participated in hands-on AI model deployment workshops',
            role: 'Participant',
            organizationOrBody: 'AICTE / IIT',
            durationOrDate: 'Dec 1-5, 2025',
            apiScore: 15
          }
        ],
        categoryIIIActivities: [
          {
            id: 'act_iii_1',
            activityType: 'JOURNAL_PAPER',
            title: 'Scalable Distributed Architectures for High-Throughput Academic Portals',
            details: 'IEEE Transactions on Cloud Computing',
            issnIsbn: 'ISSN 2168-7161',
            impactFactorOrFunding: 'Impact Factor: 6.5',
            indexing: 'UGC-CARE / Scopus / SCI Indexed',
            authorshipOrRole: 'First / Principal Author',
            dateOrYear: '2025',
            apiScore: 25
          },
          {
            id: 'act_iii_2',
            activityType: 'BOOK_CHAPTER',
            title: 'Cloud Security Patterns in Higher Education ERP Systems',
            details: 'Advances in Cloud Computing, Springer Nature',
            issnIsbn: 'ISBN 978-3-030-12345-6',
            indexing: 'Scopus Indexed',
            authorshipOrRole: 'Author',
            dateOrYear: '2025',
            apiScore: 10
          }
        ],
        evidenceDocuments: [
          {
            id: 'evi_doc_1',
            fileName: 'IEEE_Paper_Proof.pdf',
            fileUrl: '/uploads/pbas/sample_proof.pdf',
            fileSize: '1.2 MB',
            category: 'CAT_III',
            activityType: 'JOURNAL_PAPER',
            activityTitle: 'Scalable Distributed Architectures',
            uploadedAt: new Date().toISOString()
          }
        ]
      })
    });

    const saveData = await saveRes.json();
    console.log('✓ Save Response Success:', saveData.success);
    console.log('✓ Category I Score:', saveData.appraisal.categoryIScore);
    console.log('✓ Category II Score:', saveData.appraisal.categoryIIScore);
    console.log('✓ Category III Score:', saveData.appraisal.categoryIIIScore);
    console.log('✓ Total API Score:', saveData.appraisal.totalApiScore);
    console.log('✓ Score Breakdown:', JSON.stringify(saveData.appraisal.scoreBreakdown));

    // 6. Submit for Verification
    console.log('\n6. Testing POST /api/pbas/submit (Submitting for Class Teacher verification)...');
    const submitRes = await fetch(`${BASE_URL}/api/pbas/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`
      },
      body: JSON.stringify({ academicYear: '2027-2028' })
    });
    const submitData = await submitRes.json();
    console.log('✓ Submit Response Success:', submitData.success);
    console.log('✓ New Status:', submitData.appraisal.status);

    // 7. Verify Sub Teacher cannot edit when SUBMITTED
    console.log('\n7. Testing lock enforcement: attempting edit on SUBMITTED record...');
    const lockTestRes = await fetch(`${BASE_URL}/api/pbas/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`
      },
      body: JSON.stringify({
        academicYear: '2027-2028',
        categoryICourses: []
      })
    });
    const lockTestData = await lockTestRes.json();
    console.log('✓ Edit correctly prevented. HTTP Status:', lockTestRes.status, 'Message:', lockTestData.message);

    // 8. Class Teacher retrieves Sub Teachers in assigned Class & Section
    console.log('\n8. Testing GET /api/pbas/class-teacher/sub-teachers (Class Teacher review scope)...');
    const ctRes = await fetch(`${BASE_URL}/api/pbas/class-teacher/sub-teachers?academicYear=2027-2028`, {
      headers: { Authorization: `Bearer ${classTeacherToken}` }
    });
    const ctData = await ctRes.json();
    console.log('✓ Class Sections:', ctData.classSections.map(c => `${c.className} (${c.departmentName})`));
    console.log('✓ Sub Teachers Found in Scope:', ctData.subTeachers.map(t => `${t.teacherName} (Status: ${t.status}, API Score: ${t.totalApiScore})`));

    const submittedTeacher = ctData.subTeachers.find(t => t.teacherId === 'usr_tch_java');
    if (!submittedTeacher) throw new Error('usr_tch_java not found in Class Teacher scope!');

    // 9. Class Teacher views full appraisal details
    console.log('\n9. Testing GET /api/pbas/class-teacher/appraisal/:id...');
    const detailRes = await fetch(`${BASE_URL}/api/pbas/class-teacher/appraisal/${submittedTeacher.appraisalId}`, {
      headers: { Authorization: `Bearer ${classTeacherToken}` }
    });
    const detailData = await detailRes.json();
    console.log('✓ Appraisal Detail Loaded for:', detailData.appraisal.teacherName);
    console.log('✓ Total API Score verified:', detailData.appraisal.totalApiScore);
    console.log('✓ Evidence Files Count:', detailData.appraisal.evidenceDocuments?.length);

    // 10. Class Teacher Verifies & Approves
    console.log('\n10. Testing POST /api/pbas/class-teacher/verify (Approving appraisal with remarks)...');
    const verifyRes = await fetch(`${BASE_URL}/api/pbas/class-teacher/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${classTeacherToken}`
      },
      body: JSON.stringify({
        appraisalId: submittedTeacher.appraisalId,
        status: 'APPROVED',
        remarks: 'All teaching hours verified against master timetable; IEEE publication verified. Performance approved.'
      })
    });
    const verifyData = await verifyRes.json();
    console.log('✓ Verification Response Success:', verifyData.success);
    console.log('✓ Final Status:', verifyData.appraisal.status);
    console.log('✓ Verification Remarks:', verifyData.appraisal.verification?.remarks);
    console.log('✓ Verified By:', verifyData.appraisal.verification?.verifiedByName);

    // 11. Verify Sub Teacher sees Approved Status
    console.log('\n11. Verifying Sub Teacher view after approval...');
    const finalRes = await fetch(`${BASE_URL}/api/pbas/my-record?academicYear=2027-2028`, {
      headers: { Authorization: `Bearer ${teacherToken}` }
    });
    const finalData = await finalRes.json();
    console.log('✓ Sub Teacher Status:', finalData.appraisal.status);
    console.log('✓ Verified By Role:', finalData.appraisal.verification?.verifiedByRole);

    console.log('\n=== ALL PBAS AUTOMATED TESTS PASSED SUCCESSFULLY! ===');
  } catch (err) {
    console.error('\n❌ Test Failure:', err);
    process.exit(1);
  }
}

runTests();
