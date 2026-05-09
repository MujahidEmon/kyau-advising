export const demoAdvisor = {
  name: "Dr. Nusrat Jahan",
  email: "nusrat@kyau.edu.bd",
  phone: "01700000001",
  designation: "Associate Professor",
  department: "Computer Science & Engineering",
};

export const demoNotices = [
  {
    _id: "1",
    title: "Batch CSE-24 Advising Meeting",
    message: "All assigned students should attend the advising session at 11:00 AM.",
    createdAt: "2026-05-08",
  },
  {
    _id: "2",
    title: "Result Upload Reminder",
    message: "Upload your latest semester result when the admin opens the window.",
    createdAt: "2026-05-07",
  },
];

export const demoResults = [
  { _id: "r1", semester: "1st Semester", cgpa: 3.68 },
  { _id: "r2", semester: "2nd Semester", cgpa: 3.74 },
  { _id: "r3", semester: "3rd Semester", cgpa: 3.81 },
];

const studentNames = [
  "Ayesha Rahman", "Rakib Hasan", "Mim Akter", "Sajid Karim", "Nadia Sultana",
  "Tanvir Islam", "Farhana Akter", "Mehedi Hasan", "Nusrat Jahan", "Sabbir Ahmed",
  "Tahia Tabassum", "Arif Hossain", "Samia Noor", "Fahim Rahman", "Jannatul Ferdous",
  "Rafi Chowdhury", "Mahiya Khan", "Imran Hossain", "Sadia Islam", "Mahmudul Hasan",
  "Raisa Ahmed", "Nayeem Uddin", "Shaila Parvin", "Omar Faruk", "Tasnim Jahan",
  "Khalid Hasan", "Rubaiya Sultana", "Shuvo Roy", "Mst. Lima Akter", "Hasibul Islam",
  "Priya Das", "Ashikur Rahman", "Tahmid Alam", "Maliha Chowdhury", "Nahid Hasan",
  "Rumana Akter", "Sakib Mahmud", "Faria Zaman", "Joy Sarker", "Sumaiya Afrin",
];

export const demoStudents = ["CSE-14", "CSE-15", "CSE-16", "CSE-17", "CSE-18", "CSE-19", "CSE-20", "CSE-21", "CSE-22", "CSE-23", "CSE-24"].flatMap((batch, batchIndex) =>
  studentNames.map((name, index) => {
    const serial = batchIndex * 40 + index + 1;
    return {
      _id: `demo-student-${serial}`,
      userId: `demo-user-${serial}`,
      name,
      studentId: `06222201051${String(batchIndex + 14).padStart(2, "0")}${String(index + 1).padStart(3, "0")}`,
      batch,
      phone: `018${String(serial).padStart(8, "0")}`,
      email: `${name.toLowerCase().replaceAll(" ", ".")}.${batch.toLowerCase()}@student.kyau.edu.bd`,
      guardianPhone: `019${String(serial).padStart(8, "0")}`,
      bloodGroup: ["A+", "B+", "O+", "AB+"][index % 4],
      currentSemester: Math.max(1, 8 - batchIndex),
      creditsEarned: Math.max(0, 150 - batchIndex * 12),
      isPassed: batchIndex === 0,
    };
  })
);

export const demoFaculty = [
  {
    _id: "f1",
    name: "Dr. Nusrat Jahan",
    facultyId: "FAC-1001",
    email: "nusrat@kyau.edu.bd",
    phone: "01700000001",
  },
  {
    _id: "f2",
    name: "Md. Tanvir Ahmed",
    facultyId: "FAC-1002",
    email: "tanvir@kyau.edu.bd",
    phone: "01700000002",
  },
];

export const demoMeetings = [
  {
    _id: "m1",
    studentName: "Ayesha Rahman",
    studentId: "STU-2401",
    reason: "Need advice about course improvement plan.",
    status: "pending",
    requestedAt: "2026-05-10",
  },
  {
    _id: "m2",
    studentName: "Rakib Hasan",
    studentId: "STU-2402",
    reason: "Discuss semester result and internship preparation.",
    status: "approved",
    requestedAt: "2026-05-12",
  },
];
