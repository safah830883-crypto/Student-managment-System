/* ==========================================================================
   Data Layer & localStorage Persistence Store
   ========================================================================== */
window.SMS = window.SMS || {};

SMS.Store = (function () {
  const STORAGE_KEY = 'educore_sms_data_v1';

  function isoDaysAgo(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().slice(0, 10);
  }

  function createSeedData() {
    const today = isoDaysAgo(0);
    const d1 = isoDaysAgo(1);
    const d2 = isoDaysAgo(2);
    const d3 = isoDaysAgo(3);
    const d4 = isoDaysAgo(4);

    return {
      settings: {
        schoolName: 'EduCore Academy',
        tagline: 'Student Management',
        email: 'admin@educore.edu',
        phone: '+1 (555) 248-9010',
        address: '420 University Avenue, Academic District',
        academicYear: '2026–2027',
        currency: '$',
        adminName: 'Administrator',
        theme: 'light',
        compactTables: false,
        sidebarCollapsed: false,
        gradingScale: [
          { grade: 'A+', min: 93, gpa: 4.0 },
          { grade: 'A', min: 88, gpa: 3.8 },
          { grade: 'B+', min: 82, gpa: 3.4 },
          { grade: 'B', min: 76, gpa: 3.0 },
          { grade: 'C', min: 65, gpa: 2.4 },
          { grade: 'D', min: 55, gpa: 1.6 },
          { grade: 'F', min: 0, gpa: 0.0 }
        ]
      },
      teachers: [
        { id: 'TCH-101', name: 'Dr. Sarah Mitchell', email: 's.mitchell@educore.edu', phone: '+1 555-310-1001', department: 'Mathematics', specialization: 'Calculus & Statistics', hireDate: '2020-08-15', salary: 6400, status: 'Active' },
        { id: 'TCH-102', name: 'Prof. Ahmed Hassan', email: 'a.hassan@educore.edu', phone: '+1 555-310-1002', department: 'Computer Science', specialization: 'Web & Algorithms', hireDate: '2021-01-10', salary: 6800, status: 'Active' },
        { id: 'TCH-103', name: 'Elena Rodriguez', email: 'e.rodriguez@educore.edu', phone: '+1 555-310-1003', department: 'Languages', specialization: 'English Literature', hireDate: '2019-09-01', salary: 5700, status: 'Active' },
        { id: 'TCH-104', name: 'Dr. David Okafor', email: 'd.okafor@educore.edu', phone: '+1 555-310-1004', department: 'Sciences', specialization: 'Physics & Lab', hireDate: '2022-02-20', salary: 6200, status: 'Active' },
        { id: 'TCH-105', name: 'Fatima Al-Mansoor', email: 'f.mansoor@educore.edu', phone: '+1 555-310-1005', department: 'Sciences', specialization: 'Organic Chemistry', hireDate: '2021-08-12', salary: 6000, status: 'Active' },
        { id: 'TCH-106', name: 'Marcus Chen', email: 'm.chen@educore.edu', phone: '+1 555-310-1006', department: 'Humanities', specialization: 'World History', hireDate: '2023-01-15', salary: 5300, status: 'On Leave' }
      ],
      classes: [
        { id: 'CLS-10A', name: 'Grade 10 - A', level: 'Grade 10', room: 'Block A - 101', capacity: 30, teacherId: 'TCH-101', schedule: 'Mon–Fri, 08:00–13:30', status: 'Active' },
        { id: 'CLS-10B', name: 'Grade 10 - B', level: 'Grade 10', room: 'Block A - 104', capacity: 30, teacherId: 'TCH-103', schedule: 'Mon–Fri, 08:00–13:30', status: 'Active' },
        { id: 'CLS-11A', name: 'Grade 11 - Science', level: 'Grade 11', room: 'Block B - 202', capacity: 28, teacherId: 'TCH-104', schedule: 'Mon–Fri, 08:30–14:30', status: 'Active' },
        { id: 'CLS-12A', name: 'Grade 12 - Tech', level: 'Grade 12', room: 'Lab C - 305', capacity: 25, teacherId: 'TCH-102', schedule: 'Mon–Fri, 09:00–15:00', status: 'Active' }
      ],
      courses: [
        { id: 'CRS-101', code: 'MATH-101', name: 'Advanced Mathematics', department: 'Mathematics', credits: 4, teacherId: 'TCH-101', level: 'Grade 10', schedule: 'Mon/Wed/Fri 09:00', description: 'Algebra, trigonometry, functions, and introductory calculus.', status: 'Active' },
        { id: 'CRS-102', code: 'CS-204', name: 'Web & Software Systems', department: 'Computer Science', credits: 4, teacherId: 'TCH-102', level: 'Grade 12', schedule: 'Tue/Thu 10:30', description: 'Modern web development, databases, and software engineering principles.', status: 'Active' },
        { id: 'CRS-103', code: 'ENG-110', name: 'English Literature & Writing', department: 'Languages', credits: 3, teacherId: 'TCH-103', level: 'Grade 10', schedule: 'Mon/Wed 11:00', description: 'Critical reading, academic composition, and classic world literature.', status: 'Active' },
        { id: 'CRS-104', code: 'PHY-210', name: 'Mechanics & Optics', department: 'Sciences', credits: 4, teacherId: 'TCH-104', level: 'Grade 11', schedule: 'Tue/Thu 09:00', description: 'Classical mechanics, thermodynamics, waves, and laboratory methods.', status: 'Active' },
        { id: 'CRS-105', code: 'CHM-205', name: 'General Chemistry', department: 'Sciences', credits: 4, teacherId: 'TCH-105', level: 'Grade 11', schedule: 'Mon/Fri 13:00', description: 'Atomic structure, chemical bonding, stoichiometry, and reactions.', status: 'Active' },
        { id: 'CRS-106', code: 'HIS-120', name: 'Modern World History', department: 'Humanities', credits: 3, teacherId: 'TCH-106', level: 'Grade 10', schedule: 'Thu 13:30', description: 'Major global developments from the 18th century to the present.', status: 'Inactive' }
      ],
      students: [
        { id: 'STU-2026-001', firstName: 'Amina', lastName: 'Yusuf', gender: 'Female', dob: '2010-03-14', email: 'amina.yusuf@student.edu', phone: '+1 555-400-0101', classId: 'CLS-10A', guardianName: 'Ibrahim Yusuf', guardianPhone: '+1 555-500-0101', address: '18 Maple Street', enrollDate: '2026-09-01', status: 'Active' },
        { id: 'STU-2026-002', firstName: 'Liam', lastName: 'Carter', gender: 'Male', dob: '2010-07-22', email: 'liam.carter@student.edu', phone: '+1 555-400-0102', classId: 'CLS-10A', guardianName: 'Claire Carter', guardianPhone: '+1 555-500-0102', address: '42 Oak Avenue', enrollDate: '2026-09-01', status: 'Active' },
        { id: 'STU-2026-003', firstName: 'Sofia', lastName: 'Martinez', gender: 'Female', dob: '2010-01-09', email: 'sofia.martinez@student.edu', phone: '+1 555-400-0103', classId: 'CLS-10A', guardianName: 'Carlos Martinez', guardianPhone: '+1 555-500-0103', address: '77 Pine Road', enrollDate: '2026-09-02', status: 'Active' },
        { id: 'STU-2026-004', firstName: 'Omar', lastName: 'Farooq', gender: 'Male', dob: '2010-11-30', email: 'omar.farooq@student.edu', phone: '+1 555-400-0104', classId: 'CLS-10B', guardianName: 'Tariq Farooq', guardianPhone: '+1 555-500-0104', address: '105 Cedar Lane', enrollDate: '2026-09-02', status: 'Active' },
        { id: 'STU-2026-005', firstName: 'Chloe', lastName: 'Nguyen', gender: 'Female', dob: '2010-05-18', email: 'chloe.nguyen@student.edu', phone: '+1 555-400-0105', classId: 'CLS-10B', guardianName: 'Minh Nguyen', guardianPhone: '+1 555-500-0105', address: '9 Birch Court', enrollDate: '2026-09-03', status: 'Active' },
        { id: 'STU-2026-006', firstName: 'Daniel', lastName: 'Brooks', gender: 'Male', dob: '2009-08-12', email: 'daniel.brooks@student.edu', phone: '+1 555-400-0106', classId: 'CLS-11A', guardianName: 'Hannah Brooks', guardianPhone: '+1 555-500-0106', address: '61 Elm Drive', enrollDate: '2025-09-01', status: 'Active' },
        { id: 'STU-2026-007', firstName: 'Layla', lastName: 'Hassan', gender: 'Female', dob: '2009-04-27', email: 'layla.hassan@student.edu', phone: '+1 555-400-0107', classId: 'CLS-11A', guardianName: 'Samir Hassan', guardianPhone: '+1 555-500-0107', address: '29 Willow Way', enrollDate: '2025-09-01', status: 'Active' },
        { id: 'STU-2026-008', firstName: 'Noah', lastName: 'Patel', gender: 'Male', dob: '2009-12-03', email: 'noah.patel@student.edu', phone: '+1 555-400-0108', classId: 'CLS-11A', guardianName: 'Priya Patel', guardianPhone: '+1 555-500-0108', address: '83 Sunset Blvd', enrollDate: '2025-09-03', status: 'Active' },
        { id: 'STU-2026-009', firstName: 'Zainab', lastName: 'Ali', gender: 'Female', dob: '2008-06-15', email: 'zainab.ali@student.edu', phone: '+1 555-400-0109', classId: 'CLS-12A', guardianName: 'Kareem Ali', guardianPhone: '+1 555-500-0109', address: '14 Harbor Street', enrollDate: '2024-09-01', status: 'Active' },
        { id: 'STU-2026-010', firstName: 'Ethan', lastName: 'Kim', gender: 'Male', dob: '2008-10-08', email: 'ethan.kim@student.edu', phone: '+1 555-400-0110', classId: 'CLS-12A', guardianName: 'Grace Kim', guardianPhone: '+1 555-500-0110', address: '302 Ridge Ave', enrollDate: '2024-09-01', status: 'Active' },
        { id: 'STU-2026-011', firstName: 'Maya', lastName: 'Johnson', gender: 'Female', dob: '2008-02-20', email: 'maya.johnson@student.edu', phone: '+1 555-400-0111', classId: 'CLS-12A', guardianName: 'Robert Johnson', guardianPhone: '+1 555-500-0111', address: '54 Lakeview Ter', enrollDate: '2024-09-04', status: 'Inactive' },
        { id: 'STU-2026-012', firstName: 'Yusuf', lastName: 'Abdi', gender: 'Male', dob: '2010-09-11', email: 'yusuf.abdi@student.edu', phone: '+1 555-400-0112', classId: 'CLS-10B', guardianName: 'Halima Abdi', guardianPhone: '+1 555-500-0112', address: '215 Park Place', enrollDate: '2026-09-05', status: 'Active' }
      ],
      attendance: [
        // Day 0 (Today) - CLS-10A
        { id: 'ATT-001', date: today, classId: 'CLS-10A', studentId: 'STU-2026-001', status: 'Present', note: '' },
        { id: 'ATT-002', date: today, classId: 'CLS-10A', studentId: 'STU-2026-002', status: 'Present', note: '' },
        { id: 'ATT-003', date: today, classId: 'CLS-10A', studentId: 'STU-2026-003', status: 'Late', note: 'Bus delayed 10m' },
        // Day 1 - CLS-10A & CLS-11A
        { id: 'ATT-004', date: d1, classId: 'CLS-10A', studentId: 'STU-2026-001', status: 'Present', note: '' },
        { id: 'ATT-005', date: d1, classId: 'CLS-10A', studentId: 'STU-2026-002', status: 'Absent', note: 'Medical appointment' },
        { id: 'ATT-006', date: d1, classId: 'CLS-10A', studentId: 'STU-2026-003', status: 'Present', note: '' },
        { id: 'ATT-007', date: d1, classId: 'CLS-11A', studentId: 'STU-2026-006', status: 'Present', note: '' },
        { id: 'ATT-008', date: d1, classId: 'CLS-11A', studentId: 'STU-2026-007', status: 'Present', note: '' },
        { id: 'ATT-009', date: d1, classId: 'CLS-11A', studentId: 'STU-2026-008', status: 'Excused', note: 'Science fair prep' },
        // Day 2 - CLS-10B & CLS-12A
        { id: 'ATT-010', date: d2, classId: 'CLS-10B', studentId: 'STU-2026-004', status: 'Present', note: '' },
        { id: 'ATT-011', date: d2, classId: 'CLS-10B', studentId: 'STU-2026-005', status: 'Present', note: '' },
        { id: 'ATT-012', date: d2, classId: 'CLS-10B', studentId: 'STU-2026-012', status: 'Present', note: '' },
        { id: 'ATT-013', date: d2, classId: 'CLS-12A', studentId: 'STU-2026-009', status: 'Present', note: '' },
        { id: 'ATT-014', date: d2, classId: 'CLS-12A', studentId: 'STU-2026-010', status: 'Present', note: '' },
        { id: 'ATT-015', date: d2, classId: 'CLS-12A', studentId: 'STU-2026-011', status: 'Absent', note: 'Unexcused' },
        // Day 3 & 4
        { id: 'ATT-016', date: d3, classId: 'CLS-10A', studentId: 'STU-2026-001', status: 'Present', note: '' },
        { id: 'ATT-017', date: d3, classId: 'CLS-10A', studentId: 'STU-2026-002', status: 'Present', note: '' },
        { id: 'ATT-018', date: d3, classId: 'CLS-10A', studentId: 'STU-2026-003', status: 'Present', note: '' },
        { id: 'ATT-019', date: d4, classId: 'CLS-11A', studentId: 'STU-2026-006', status: 'Late', note: 'Traffic' },
        { id: 'ATT-020', date: d4, classId: 'CLS-11A', studentId: 'STU-2026-007', status: 'Present', note: '' },
        { id: 'ATT-021', date: d4, classId: 'CLS-11A', studentId: 'STU-2026-008', status: 'Present', note: '' }
      ],
      grades: [
        { id: 'GRD-001', studentId: 'STU-2026-001', courseId: 'CRS-101', term: 'Term 1 - 2026', score: 94, maxScore: 100, remarks: 'Outstanding problem-solving skills.', date: '2026-12-04' },
        { id: 'GRD-002', studentId: 'STU-2026-001', courseId: 'CRS-103', term: 'Term 1 - 2026', score: 89, maxScore: 100, remarks: 'Strong analytical essay.', date: '2026-12-06' },
        { id: 'GRD-003', studentId: 'STU-2026-002', courseId: 'CRS-101', term: 'Term 1 - 2026', score: 78, maxScore: 100, remarks: 'Consistent improvement.', date: '2026-12-04' },
        { id: 'GRD-004', studentId: 'STU-2026-002', courseId: 'CRS-103', term: 'Term 1 - 2026', score: 84, maxScore: 100, remarks: 'Engaged in class discussions.', date: '2026-12-06' },
        { id: 'GRD-005', studentId: 'STU-2026-003', courseId: 'CRS-101', term: 'Term 1 - 2026', score: 91, maxScore: 100, remarks: 'Very solid grasp of trigonometry.', date: '2026-12-04' },
        { id: 'GRD-006', studentId: 'STU-2026-004', courseId: 'CRS-103', term: 'Term 1 - 2026', score: 72, maxScore: 100, remarks: 'Needs more citation practice.', date: '2026-12-07' },
        { id: 'GRD-007', studentId: 'STU-2026-005', courseId: 'CRS-101', term: 'Term 1 - 2026', score: 88, maxScore: 100, remarks: 'Great work on weekly quizzes.', date: '2026-12-05' },
        { id: 'GRD-008', studentId: 'STU-2026-006', courseId: 'CRS-104', term: 'Term 1 - 2026', score: 82, maxScore: 100, remarks: 'Good lab report structure.', date: '2026-12-08' },
        { id: 'GRD-009', studentId: 'STU-2026-007', courseId: 'CRS-104', term: 'Term 1 - 2026', score: 96, maxScore: 100, remarks: 'Top scorer in Mechanics.', date: '2026-12-08' },
        { id: 'GRD-010', studentId: 'STU-2026-007', courseId: 'CRS-105', term: 'Term 1 - 2026', score: 92, maxScore: 100, remarks: 'Excellent lab precision.', date: '2026-12-09' },
        { id: 'GRD-011', studentId: 'STU-2026-008', courseId: 'CRS-105', term: 'Term 1 - 2026', score: 63, maxScore: 100, remarks: 'Review stoichiometry chapters.', date: '2026-12-09' },
        { id: 'GRD-012', studentId: 'STU-2026-009', courseId: 'CRS-102', term: 'Term 1 - 2026', score: 95, maxScore: 100, remarks: 'Built a clean capstone prototype.', date: '2026-12-10' },
        { id: 'GRD-013', studentId: 'STU-2026-010', courseId: 'CRS-102', term: 'Term 1 - 2026', score: 86, maxScore: 100, remarks: 'Strong frontend & debugging skills.', date: '2026-12-10' },
        { id: 'GRD-014', studentId: 'STU-2026-011', courseId: 'CRS-102', term: 'Term 1 - 2026', score: 49, maxScore: 100, remarks: 'Missed project milestone; schedule tutoring.', date: '2026-12-10' },
        { id: 'GRD-015', studentId: 'STU-2026-012', courseId: 'CRS-101', term: 'Term 1 - 2026', score: 79, maxScore: 100, remarks: 'Solid progress this month.', date: '2026-12-11' }
      ],
      payments: [
        { id: 'INV-2026-101', studentId: 'STU-2026-001', title: 'Term 1 Tuition Fee', category: 'Tuition', amount: 1200, paidAmount: 1200, dueDate: '2026-10-15', paidDate: '2026-10-10', method: 'Bank Transfer', status: 'Paid', notes: 'Receipt verified' },
        { id: 'INV-2026-102', studentId: 'STU-2026-002', title: 'Term 1 Tuition Fee', category: 'Tuition', amount: 1200, paidAmount: 800, dueDate: '2026-12-28', paidDate: '2026-11-18', method: 'Card', status: 'Partial', notes: 'Remaining $400 due end of month' },
        { id: 'INV-2026-103', studentId: 'STU-2026-003', title: 'Term 1 Tuition Fee', category: 'Tuition', amount: 1200, paidAmount: 1200, dueDate: '2026-10-15', paidDate: '2026-10-12', method: 'Online Portal', status: 'Paid', notes: '' },
        { id: 'INV-2026-104', studentId: 'STU-2026-004', title: 'Science Lab & Library Fee', category: 'Lab Fee', amount: 250, paidAmount: 0, dueDate: '2026-12-01', paidDate: '', method: '', status: 'Overdue', notes: 'Reminder sent to guardian' },
        { id: 'INV-2026-105', studentId: 'STU-2026-005', title: 'Term 1 Tuition Fee', category: 'Tuition', amount: 1200, paidAmount: 1200, dueDate: '2026-10-15', paidDate: '2026-10-14', method: 'Bank Transfer', status: 'Paid', notes: '' },
        { id: 'INV-2026-106', studentId: 'STU-2026-006', title: 'Term 1 Tuition Fee', category: 'Tuition', amount: 1350, paidAmount: 1350, dueDate: '2026-10-20', paidDate: '2026-10-19', method: 'Cash', status: 'Paid', notes: '' },
        { id: 'INV-2026-107', studentId: 'STU-2026-007', title: 'Term 1 Tuition Fee', category: 'Tuition', amount: 1350, paidAmount: 1350, dueDate: '2026-10-20', paidDate: '2026-10-08', method: 'Online Portal', status: 'Paid', notes: '' },
        { id: 'INV-2026-108', studentId: 'STU-2026-008', title: 'Transport Pass - Fall', category: 'Transport', amount: 300, paidAmount: 0, dueDate: '2026-12-30', paidDate: '', method: '', status: 'Pending', notes: '' },
        { id: 'INV-2026-109', studentId: 'STU-2026-009', title: 'Term 1 Tuition Fee', category: 'Tuition', amount: 1450, paidAmount: 1450, dueDate: '2026-10-20', paidDate: '2026-10-15', method: 'Bank Transfer', status: 'Paid', notes: '' },
        { id: 'INV-2026-110', studentId: 'STU-2026-010', title: 'Exam Registration Fee', category: 'Exam Fee', amount: 180, paidAmount: 180, dueDate: '2026-11-15', paidDate: '2026-11-10', method: 'Card', status: 'Paid', notes: '' },
        { id: 'INV-2026-111', studentId: 'STU-2026-011', title: 'Term 1 Tuition Fee', category: 'Tuition', amount: 1450, paidAmount: 400, dueDate: '2026-11-30', paidDate: '2026-09-28', method: 'Cash', status: 'Overdue', notes: 'Follow up required' },
        { id: 'INV-2026-112', studentId: 'STU-2026-012', title: 'Term 1 Tuition Fee', category: 'Tuition', amount: 1200, paidAmount: 1200, dueDate: '2026-10-15', paidDate: '2026-10-11', method: 'Mobile Money', status: 'Paid', notes: '' }
      ],
      activities: [
        { id: 'ACT-001', type: 'attendance', message: 'Daily attendance recorded for Grade 10 - A (3 students).', timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString() },
        { id: 'ACT-002', type: 'grade', message: 'Term 1 grades published for Advanced Mathematics (MATH-101).', timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString() },
        { id: 'ACT-003', type: 'payment', message: 'Received $1,200 tuition payment from Yusuf Abdi.', timestamp: new Date(Date.now() - 5 * 3600 * 1000).toISOString() },
        { id: 'ACT-004', type: 'student', message: 'Enrolled new student Amina Yusuf into Grade 10 - A.', timestamp: new Date(Date.now() - 22 * 3600 * 1000).toISOString() },
        { id: 'ACT-005', type: 'course', message: 'Updated course schedule for Web & Software Systems (CS-204).', timestamp: new Date(Date.now() - 48 * 3600 * 1000).toISOString() },
        { id: 'ACT-006', type: 'teacher', message: 'Assigned Dr. David Okafor as homeroom teacher for Grade 11 - Science.', timestamp: new Date(Date.now() - 72 * 3600 * 1000).toISOString() }
      ]
    };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedData();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw);
      // Merge default settings keys so upgrades stay safe
      const seed = createSeedData();
      return {
        settings: Object.assign({}, seed.settings, parsed.settings || {}),
        teachers: Array.isArray(parsed.teachers) ? parsed.teachers : seed.teachers,
        classes: Array.isArray(parsed.classes) ? parsed.classes : seed.classes,
        courses: Array.isArray(parsed.courses) ? parsed.courses : seed.courses,
        students: Array.isArray(parsed.students) ? parsed.students : seed.students,
        attendance: Array.isArray(parsed.attendance) ? parsed.attendance : seed.attendance,
        grades: Array.isArray(parsed.grades) ? parsed.grades : seed.grades,
        payments: Array.isArray(parsed.payments) ? parsed.payments : seed.payments,
        activities: Array.isArray(parsed.activities) ? parsed.activities : seed.activities
      };
    } catch (err) {
      console.warn('Could not load localStorage data, using fresh seed:', err);
      return createSeedData();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to save to localStorage:', err);
    }
    if (typeof window.SMS.onStoreChange === 'function') {
      window.SMS.onStoreChange();
    }
  }

  function generateId(prefix, collection) {
    const year = new Date().getFullYear();
    const list = state[collection] || [];
    let maxNum = 0;
    list.forEach(function (item) {
      const match = String(item.id || '').match(/(\d+)$/);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    const next = maxNum + 1;
    if (prefix === 'STU') return `STU-${year}-${String(next).padStart(3, '0')}`;
    if (prefix === 'INV') return `INV-${year}-${String(Math.max(101, next)).padStart(3, '0')}`;
    return `${prefix}-${String(Math.max(101, next)).padStart(3, '0')}`;
  }

  function logActivity(type, message) {
    state.activities.unshift({
      id: 'ACT-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      type: type || 'info',
      message,
      timestamp: new Date().toISOString()
    });
    if (state.activities.length > 60) {
      state.activities = state.activities.slice(0, 60);
    }
  }

  // Generic CRUD
  function getAll(col) {
    return state[col] || [];
  }

  function getById(col, id) {
    return (state[col] || []).find(function (x) { return x.id === id; }) || null;
  }

  function add(col, item, activityType, activityMsg) {
    if (!state[col]) state[col] = [];
    state[col].unshift(item);
    if (activityMsg) logActivity(activityType || col, activityMsg);
    save();
    return item;
  }

  function update(col, id, patch, activityType, activityMsg) {
    const idx = (state[col] || []).findIndex(function (x) { return x.id === id; });
    if (idx === -1) return null;
    state[col][idx] = Object.assign({}, state[col][idx], patch);
    if (activityMsg) logActivity(activityType || col, activityMsg);
    save();
    return state[col][idx];
  }

  function remove(col, id, activityType, activityMsg) {
    const idx = (state[col] || []).findIndex(function (x) { return x.id === id; });
    if (idx === -1) return false;
    state[col].splice(idx, 1);
    if (activityMsg) logActivity(activityType || col, activityMsg);
    save();
    return true;
  }

  function saveAttendanceBatch(classId, date, entries) {
    // Replace existing entries for the same classId & date
    state.attendance = state.attendance.filter(function (rec) {
      return !(rec.classId === classId && rec.date === date);
    });
    entries.forEach(function (e, i) {
      state.attendance.push({
        id: 'ATT-' + Date.now() + '-' + i,
        date: date,
        classId: classId,
        studentId: e.studentId,
        status: e.status,
        note: e.note || ''
      });
    });
    const cls = getById('classes', classId);
    logActivity('attendance', `Attendance saved for ${cls ? cls.name : classId} on ${date} (${entries.length} students).`);
    save();
  }

  function getSettings() {
    return state.settings;
  }

  function updateSettings(patch) {
    state.settings = Object.assign({}, state.settings, patch);
    logActivity('settings', 'System settings updated.');
    save();
    return state.settings;
  }

  function computeGradeInfo(score, maxScore) {
    const pct = maxScore > 0 ? Math.round((Number(score) / Number(maxScore)) * 1000) / 10 : 0;
    const scale = (state.settings.gradingScale || []).slice().sort(function (a, b) { return b.min - a.min; });
    const match = scale.find(function (s) { return pct >= Number(s.min); }) || { grade: 'F', gpa: 0 };
    return { percentage: pct, grade: match.grade, gpa: Number(match.gpa), passed: match.grade !== 'F' };
  }

  function studentName(studentId) {
    const s = getById('students', studentId);
    return s ? `${s.firstName} ${s.lastName}` : 'Unknown Student';
  }

  function teacherName(teacherId) {
    const t = getById('teachers', teacherId);
    return t ? t.name : 'Unassigned';
  }

  function className(classId) {
    const c = getById('classes', classId);
    return c ? c.name : 'Unassigned';
  }

  function courseName(courseId) {
    const c = getById('courses', courseId);
    return c ? c.name : 'Unknown Course';
  }

  function getPaymentStatus(p) {
    const amt = Number(p.amount) || 0;
    const paid = Number(p.paidAmount) || 0;
    if (paid >= amt && amt > 0) return 'Paid';
    const today = new Date().toISOString().slice(0, 10);
    if (p.dueDate && p.dueDate < today && paid < amt) return 'Overdue';
    if (paid > 0 && paid < amt) return 'Partial';
    return 'Pending';
  }

  function exportJSON() {
    return JSON.stringify(state, null, 2);
  }

  function importJSON(raw) {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.students)) {
      throw new Error('Invalid backup file format.');
    }
    const seed = createSeedData();
    state = {
      settings: Object.assign({}, seed.settings, parsed.settings || {}),
      teachers: Array.isArray(parsed.teachers) ? parsed.teachers : [],
      classes: Array.isArray(parsed.classes) ? parsed.classes : [],
      courses: Array.isArray(parsed.courses) ? parsed.courses : [],
      students: Array.isArray(parsed.students) ? parsed.students : [],
      attendance: Array.isArray(parsed.attendance) ? parsed.attendance : [],
      grades: Array.isArray(parsed.grades) ? parsed.grades : [],
      payments: Array.isArray(parsed.payments) ? parsed.payments : [],
      activities: Array.isArray(parsed.activities) ? parsed.activities : []
    };
    logActivity('settings', 'Backup data imported successfully.');
    save();
  }

  function resetDemo() {
    state = createSeedData();
    save();
  }

  return {
    getAll,
    getById,
    add,
    update,
    remove,
    saveAttendanceBatch,
    getSettings,
    updateSettings,
    computeGradeInfo,
    generateId,
    logActivity,
    studentName,
    teacherName,
    className,
    courseName,
    getPaymentStatus,
    exportJSON,
    importJSON,
    resetDemo
  };
})();
