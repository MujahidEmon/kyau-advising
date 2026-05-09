require("dotenv").config({ path: "backend/.env" });
const { ObjectId } = require("mongodb");
const { connectDB } = require("./config/db");
const { hashPassword } = require("./utils/passwordUtils");

const now = () => new Date();

const seed = async () => {
  const db = await connectDB();

  await db.collection("users").createIndex({ email: 1 }, { unique: true, sparse: true });
  await db.collection("users").createIndex({ facultyId: 1 }, { unique: true, sparse: true });
  await db.collection("users").createIndex({ studentId: 1 }, { unique: true, sparse: true });
  await db.collection("students").createIndex({ studentId: 1 }, { unique: true });
  await db.collection("faculties").createIndex({ facultyId: 1 }, { unique: true });

  const adminPassword = await hashPassword("admin123");
  const facultyPassword = await hashPassword(process.env.FACULTY_STATIC_PASSWORD || "faculty123");
  const studentPassword = await hashPassword(process.env.STUDENT_STATIC_PASSWORD || "student123");

  await db.collection("users").updateOne(
    { email: "admin@kyau.edu.bd" },
    {
      $setOnInsert: {
        name: "Super Admin",
        email: "admin@kyau.edu.bd",
        role: "superAdmin",
        password: adminPassword,
        mustChangePassword: false,
        isActive: true,
        createdAt: now(),
      },
      $set: { updatedAt: now() },
    },
    { upsert: true }
  );

  const facultySeeds = [
    {
      name: "Dr. Nusrat Jahan",
      facultyId: "FAC-1001",
      email: "nusrat@kyau.edu.bd",
      phone: "01700000001",
      designation: "Associate Professor",
      department: "Computer Science & Engineering",
      assignedBatches: ["CSE-14"],
    },
    {
      name: "Md. Tanvir Ahmed",
      facultyId: "FAC-1002",
      email: "tanvir@kyau.edu.bd",
      phone: "01700000002",
      designation: "Assistant Professor",
      department: "Computer Science & Engineering",
      assignedBatches: ["CSE-15"],
    },
    {
      name: "Dr. Farhana Islam",
      facultyId: "FAC-1003",
      email: "farhana@kyau.edu.bd",
      phone: "01700000003",
      designation: "Professor",
      department: "Computer Science & Engineering",
      assignedBatches: ["CSE-13"],
    },
  ];

  for (const faculty of facultySeeds) {
    await db.collection("users").updateOne(
      { facultyId: faculty.facultyId },
      {
        $setOnInsert: {
          createdAt: now(),
        },
        $set: {
          name: faculty.name,
          email: faculty.email,
          facultyId: faculty.facultyId,
          phone: faculty.phone,
          role: "faculty",
          password: facultyPassword,
          mustChangePassword: true,
          isActive: true,
          updatedAt: now(),
        },
      },
      { upsert: true }
    );

    const user = await db.collection("users").findOne({ facultyId: faculty.facultyId });

    await db.collection("faculties").updateOne(
      { facultyId: faculty.facultyId },
      {
        $set: {
          userId: user._id,
          name: faculty.name,
          facultyId: faculty.facultyId,
          email: faculty.email,
          phone: faculty.phone,
          designation: faculty.designation,
          department: faculty.department,
          assignedBatches: faculty.assignedBatches,
          updatedAt: now(),
        },
        $setOnInsert: { createdAt: now() },
      },
      { upsert: true }
    );
  }

  const nusrat = await db.collection("users").findOne({ facultyId: "FAC-1001" });
  const tanvir = await db.collection("users").findOne({ facultyId: "FAC-1002" });
  const farhana = await db.collection("users").findOne({ facultyId: "FAC-1003" });

  const studentSeeds = [
    {
      userObjectId: new ObjectId("69fe263b5aa7c5872e5a9c21"),
      studentObjectId: new ObjectId("69fe263b5aa7c5872e5a9c22"),
      studentId: "0622220105101033",
      batch: "CSE-14",
      bloodGroup: "B+",
      currentSemester: 4.2,
      email: "ayesha@student.kyau.edu.bd",
      guardianPhone: "01900000001",
      name: "Ayesha Rahman",
      phone: "01800000001",
      creditsEarned: 108,
      photo: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2w==",
    },
    {
      studentId: "0622220105101034",
      batch: "CSE-14",
      bloodGroup: "A+",
      currentSemester: 4.2,
      email: "rakib@student.kyau.edu.bd",
      guardianPhone: "01900000002",
      name: "Rakib Hasan",
      phone: "01800000002",
      creditsEarned: 106,
    },
    {
      studentId: "0622220105101035",
      batch: "CSE-14",
      bloodGroup: "O+",
      currentSemester: 4.2,
      email: "mim@student.kyau.edu.bd",
      guardianPhone: "01900000003",
      name: "Mim Akter",
      phone: "01800000003",
      creditsEarned: 104,
    },
    {
      studentId: "0622220105101036",
      batch: "CSE-14",
      bloodGroup: "AB+",
      currentSemester: 4.1,
      email: "sajid@student.kyau.edu.bd",
      guardianPhone: "01900000004",
      name: "Sajid Karim",
      phone: "01800000004",
      creditsEarned: 100,
    },
    {
      studentId: "0622220105101037",
      batch: "CSE-14",
      bloodGroup: "B-",
      currentSemester: 3.2,
      email: "nadia@student.kyau.edu.bd",
      guardianPhone: "01900000005",
      name: "Nadia Sultana",
      phone: "01800000005",
      creditsEarned: 90,
    },
  ];

  const demoNames = [
    "Ayesha Rahman", "Rakib Hasan", "Mim Akter", "Sajid Karim", "Nadia Sultana",
    "Tanvir Islam", "Farhana Akter", "Mehedi Hasan", "Nusrat Jahan", "Sabbir Ahmed",
    "Tahia Tabassum", "Arif Hossain", "Samia Noor", "Fahim Rahman", "Jannatul Ferdous",
    "Rafi Chowdhury", "Mahiya Khan", "Imran Hossain", "Sadia Islam", "Mahmudul Hasan",
    "Raisa Ahmed", "Nayeem Uddin", "Shaila Parvin", "Omar Faruk", "Tasnim Jahan",
    "Khalid Hasan", "Rubaiya Sultana", "Shuvo Roy", "Mst. Lima Akter", "Hasibul Islam",
    "Priya Das", "Ashikur Rahman", "Tahmid Alam", "Maliha Chowdhury", "Nahid Hasan",
    "Rumana Akter", "Sakib Mahmud", "Faria Zaman", "Joy Sarker", "Sumaiya Afrin",
  ];

  ["CSE-14", "CSE-15", "CSE-16", "CSE-17", "CSE-18", "CSE-19", "CSE-20", "CSE-21", "CSE-22", "CSE-23", "CSE-24"].forEach((batch, batchIndex) => {
    demoNames.forEach((name, index) => {
      const serial = (batchIndex + 14) * 1000 + index + 1;
      studentSeeds.push({
        studentId: `06222201051${String(batchIndex + 14).padStart(2, "0")}${String(index + 1).padStart(3, "0")}`,
        batch,
        bloodGroup: ["A+", "B+", "O+", "AB+"][index % 4],
        currentSemester: Math.max(1, 8 - batchIndex),
        email: `${name.toLowerCase().replaceAll(" ", ".")}.${batch.toLowerCase()}@student.kyau.edu.bd`,
        guardianPhone: `019${String(serial).padStart(8, "0")}`,
        name,
        phone: `018${String(serial).padStart(8, "0")}`,
        creditsEarned: Math.max(0, 150 - batchIndex * 12),
      });
    });
  });

  for (const student of studentSeeds) {
    const userSetOnInsert = {
      createdAt: now(),
    };

    if (student.userObjectId) userSetOnInsert._id = student.userObjectId;

    const userFilter = student.userObjectId ? { _id: student.userObjectId } : { studentId: student.studentId };

    await db.collection("users").updateOne(
      userFilter,
      {
        $setOnInsert: userSetOnInsert,
        $set: {
          name: student.name,
          email: student.email,
          studentId: student.studentId,
          role: "student",
          password: studentPassword,
          mustChangePassword: true,
          isActive: true,
          updatedAt: now(),
        },
      },
      { upsert: true }
    );

    const user = await db.collection("users").findOne(userFilter);
    const studentSetOnInsert = { createdAt: now() };
    if (student.studentObjectId) studentSetOnInsert._id = student.studentObjectId;
    const studentFilter = student.studentObjectId ? { _id: student.studentObjectId } : { studentId: student.studentId };

    await db.collection("students").updateOne(
      studentFilter,
      {
        $set: {
          userId: user._id,
          name: student.name,
          studentId: student.studentId,
          batch: student.batch,
          phone: student.phone,
          email: student.email,
          guardianPhone: student.guardianPhone,
          bloodGroup: student.bloodGroup,
          currentSemester: student.currentSemester,
          creditsEarned: student.creditsEarned,
          photo: student.photo || null,
          updatedAt: now(),
        },
        $setOnInsert: studentSetOnInsert,
      },
      { upsert: true }
    );
  }

  const assignments = [
    { batch: "CSE-14", facultyUserId: nusrat._id },
    { batch: "CSE-15", facultyUserId: tanvir._id },
    { batch: "CSE-13", facultyUserId: farhana._id },
  ];

  for (const assignment of assignments) {
    await db.collection("advisorAssignments").updateOne(
      { batch: assignment.batch },
      {
        $set: { ...assignment, updatedAt: now() },
        $setOnInsert: { createdAt: now() },
      },
      { upsert: true }
    );
  }

  const ayeshaUser = await db.collection("users").findOne({ studentId: "0622220105101033" });
  const resultSeeds = [
    ["1.1", 3.55],
    ["1.2", 3.6],
    ["2.1", 3.65],
    ["2.2", 3.7],
    ["3.1", 3.68],
    ["3.2", 3.72],
    ["4.1", 3.74],
    ["4.2", 3.72],
  ];

  for (const [semester, cgpa] of resultSeeds) {
    await db.collection("results").updateOne(
      { studentUserId: ayeshaUser._id, semester },
      {
        $set: {
          studentUserId: ayeshaUser._id,
          semester,
          cgpa,
          updatedAt: now(),
        },
        $setOnInsert: { createdAt: now() },
      },
      { upsert: true }
    );
  }

  const notices = [
    {
      title: "CSE-14 Advising Schedule",
      message: "CSE-14 students should review their course plan before the next advising session.",
      batch: "CSE-14",
      facultyUserId: nusrat._id,
    },
    {
      title: "Result Upload Window",
      message: "The result upload window will be opened by the super admin after final verification.",
      batch: "all",
      facultyUserId: nusrat._id,
    },
  ];

  for (const notice of notices) {
    await db.collection("notices").updateOne(
      { title: notice.title, batch: notice.batch },
      {
        $set: { ...notice, updatedAt: now() },
        $setOnInsert: { createdAt: now() },
      },
      { upsert: true }
    );
  }

  await db.collection("meetingRequests").updateOne(
    { studentUserId: ayeshaUser._id, reason: "Need advice about final year course planning." },
    {
      $set: {
        studentUserId: ayeshaUser._id,
        facultyUserId: nusrat._id,
        studentName: "Ayesha Rahman",
        studentId: "0622220105101033",
        reason: "Need advice about final year course planning.",
        requestedAt: new Date("2026-05-12"),
        status: "pending",
        updatedAt: now(),
      },
      $setOnInsert: { createdAt: now() },
    },
    { upsert: true }
  );

  await db.collection("settings").updateOne(
    { key: "resultUploadWindow" },
    {
      $setOnInsert: {
        key: "resultUploadWindow",
        isOpen: false,
        startDate: null,
        endDate: null,
        createdAt: now(),
      },
      $set: { updatedAt: now() },
    },
    { upsert: true }
  );

  console.log("Seed completed");
  console.log("Admin: admin@kyau.edu.bd / admin123");
  console.log("Faculty: FAC-1001 / faculty123");
  console.log("Student: 0622220105101033 / student123");
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
