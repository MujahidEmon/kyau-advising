const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const { hashPassword } = require("../utils/passwordUtils");
const { sendPushToUsers } = require("../services/pushNotificationService");

const createFaculty = async (req, res) => {
  const { name, facultyId, email, phone, photo } = req.body;

  if (!name || !facultyId || !email) {
    return res.status(400).json({ message: "Name, faculty ID, and email are required" });
  }

  const db = getDB();
  const exists = await db.collection("users").findOne({ $or: [{ facultyId }, { email: email.toLowerCase() }] });

  if (exists) {
    return res.status(409).json({ message: "Faculty already exists" });
  }

  const user = {
    name,
    facultyId,
    email: email.toLowerCase(),
    phone,
    photo,
    role: "faculty",
    password: await hashPassword(process.env.FACULTY_STATIC_PASSWORD || "faculty123"),
    mustChangePassword: true,
    isActive: true,
    createdAt: new Date(),
  };

  const result = await db.collection("users").insertOne(user);
  await db.collection("faculties").insertOne({ userId: result.insertedId, name, facultyId, email, phone, photo });

  res.status(201).json({ message: "Faculty created with static password", facultyId });
};

const createStudent = async (req, res) => {
  const { name, studentId, email, phone, guardianPhone, batch, bloodGroup, currentSemester } = req.body;

  if (!name || !studentId || !email || !batch) {
    return res.status(400).json({ message: "Name, student ID, email, and batch are required" });
  }

  const db = getDB();
  const exists = await db.collection("users").findOne({ $or: [{ studentId }, { email: email.toLowerCase() }] });

  if (exists) {
    return res.status(409).json({ message: "Student already exists" });
  }

  const user = {
    name,
    studentId,
    email: email.toLowerCase(),
    role: "student",
    password: await hashPassword(process.env.STUDENT_STATIC_PASSWORD || "student123"),
    mustChangePassword: true,
    isActive: true,
    createdAt: new Date(),
  };

  const result = await db.collection("users").insertOne(user);
  await db.collection("students").insertOne({
    userId: result.insertedId,
    name,
    studentId,
    email: email.toLowerCase(),
    phone,
    guardianPhone,
    batch,
    bloodGroup,
    currentSemester: Number(currentSemester || 1),
    creditsEarned: 0,
    createdAt: new Date(),
  });

  res.status(201).json({ message: "Student created with static password", studentId });
};

const getFaculties = async (req, res) => {
  const db = getDB();
  const faculties = await db.collection("users").find({ role: "faculty", isActive: true }, { projection: { password: 0 } }).toArray();
  res.json({ faculties });
};

const getStudents = async (req, res) => {
  const { search = "", batch = "" } = req.query;
  const db = getDB();
  const filter = {};

  if (batch && batch !== "all") filter.batch = batch;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { studentId: { $regex: search, $options: "i" } },
    ];
  }

  const students = await db.collection("students").find(filter).sort({ batch: 1, studentId: 1 }).toArray();
  res.json({ students });
};

const assignAdvisor = async (req, res) => {
  const { facultyUserId, batch, studentUserIds = [] } = req.body;

  if (!facultyUserId || (!batch && !studentUserIds.length)) {
    return res.status(400).json({ message: "Faculty and batch or selected students are required" });
  }

  const db = getDB();

  if (studentUserIds.length) {
    const facultyObjectId = new ObjectId(facultyUserId);
    const docs = studentUserIds.map((id) => ({
      updateOne: {
        filter: { studentUserId: new ObjectId(id) },
        update: {
          $set: {
            studentUserId: new ObjectId(id),
            facultyUserId: facultyObjectId,
            updatedBy: req.user._id,
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date() },
        },
        upsert: true,
      },
    }));

    await db.collection("studentAdvisorAssignments").bulkWrite(docs);
    return res.json({ message: "Selected students assigned successfully" });
  }

  await db.collection("advisorAssignments").updateOne(
    { batch },
    {
      $set: {
        facultyUserId: new ObjectId(facultyUserId),
        batch,
        updatedBy: req.user._id,
        updatedAt: new Date(),
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true }
  );

  res.json({ message: "Advisor assigned successfully" });
};

const getAdvisorAssignments = async (req, res) => {
  const db = getDB();
  const [faculties, students, batchAssignments, directAssignments] = await Promise.all([
    db.collection("users").find({ role: "faculty", isActive: true }, { projection: { password: 0 } }).sort({ name: 1 }).toArray(),
    db.collection("students").find({}).sort({ batch: 1, studentId: 1 }).toArray(),
    db.collection("advisorAssignments").find({}).toArray(),
    db.collection("studentAdvisorAssignments").find({}).toArray(),
  ]);

  const batchAdvisorMap = new Map(batchAssignments.map((item) => [item.batch, item.facultyUserId.toString()]));
  const directAdvisorMap = new Map(directAssignments.map((item) => [item.studentUserId.toString(), item.facultyUserId.toString()]));
  const facultyMap = new Map(faculties.map((faculty) => [faculty._id.toString(), faculty]));

  const assignedStudents = students.map((student) => {
    const userId = student.userId?.toString();
    const directAdvisorId = directAdvisorMap.get(userId);
    const batchAdvisorId = batchAdvisorMap.get(student.batch);
    const advisorUserId = directAdvisorId || batchAdvisorId || null;
    const advisor = advisorUserId ? facultyMap.get(advisorUserId) : null;

    return {
      ...student,
      advisorUserId,
      advisorName: advisor?.name || null,
      advisorFacultyId: advisor?.facultyId || null,
      assignmentType: directAdvisorId ? "student" : batchAdvisorId ? "batch" : "none",
    };
  });

  res.json({ faculties, students: assignedStudents });
};

const replaceAdvisorStudents = async (req, res) => {
  const { facultyUserId, studentUserIds = [] } = req.body;

  if (!facultyUserId) {
    return res.status(400).json({ message: "Faculty is required" });
  }

  const db = getDB();
  const facultyObjectId = new ObjectId(facultyUserId);
  const studentObjectIds = studentUserIds.map((id) => new ObjectId(id));

  await db.collection("studentAdvisorAssignments").deleteMany({
    $or: [
      { facultyUserId: facultyObjectId },
      ...(studentObjectIds.length ? [{ studentUserId: { $in: studentObjectIds } }] : []),
    ],
  });

  if (studentObjectIds.length) {
    await db.collection("studentAdvisorAssignments").bulkWrite(
      studentObjectIds.map((studentUserId) => ({
        updateOne: {
          filter: { studentUserId },
          update: {
            $set: {
              studentUserId,
              facultyUserId: facultyObjectId,
              updatedBy: req.user._id,
              updatedAt: new Date(),
            },
            $setOnInsert: { createdAt: new Date() },
          },
          upsert: true,
        },
      }))
    );
  }

  res.json({ message: "Advisor student list updated successfully" });
};

const publishAdminNotice = async (req, res) => {
  const { title, message, audience = "faculty", batch = "all" } = req.body;

  if (!title || !message) {
    return res.status(400).json({ message: "Notice title and message are required" });
  }

  const db = getDB();
  const notice = {
    title,
    message,
    audience,
    batch: audience === "students" ? batch : "all",
    label: "Important",
    adminUserId: req.user._id,
    createdAt: new Date(),
  };

  await db.collection("notices").insertOne(notice);
  const users =
    audience === "faculty"
      ? await db.collection("users").find({ role: "faculty", isActive: true }).project({ _id: 1 }).toArray()
      : await db
          .collection("students")
          .find(batch === "all" ? {} : { batch })
          .project({ userId: 1 })
          .toArray();

  await sendPushToUsers({
    userIds: users.map((item) => item._id || item.userId),
    title,
    body: message,
    data: { type: "notice", source: "admin", audience },
  });
  res.status(201).json({ message: "Important notice published", notice });
};

const updateResultWindow = async (req, res) => {
  const { isOpen, startDate, endDate } = req.body;
  const db = getDB();

  await db.collection("settings").updateOne(
    { key: "resultUploadWindow" },
    {
      $set: {
        key: "resultUploadWindow",
        isOpen: Boolean(isOpen),
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        updatedBy: req.user._id,
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );

  res.json({ message: `Result upload window ${isOpen ? "opened" : "closed"}` });
};

const updateCourseWindow = async (req, res) => {
  const { isOpen, totalCredits } = req.body;
  const db = getDB();

  await db.collection("settings").updateOne(
    { key: "courseUploadWindow" },
    {
      $set: {
        key: "courseUploadWindow",
        isOpen: Boolean(isOpen),
        totalCredits: Number(totalCredits || 150),
        updatedBy: req.user._id,
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );

  res.json({ message: `Course upload window ${isOpen ? "opened" : "closed"}` });
};

const updateStudentAccess = async (req, res) => {
  const { studentUserId, resultUploadOpen, courseUploadOpen } = req.body;

  if (!studentUserId) {
    return res.status(400).json({ message: "Student is required" });
  }

  const db = getDB();
  await db.collection("studentAccess").updateOne(
    { studentUserId: new ObjectId(studentUserId) },
    {
      $set: {
        studentUserId: new ObjectId(studentUserId),
        resultUploadOpen: Boolean(resultUploadOpen),
        courseUploadOpen: Boolean(courseUploadOpen),
        updatedBy: req.user._id,
        updatedAt: new Date(),
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true }
  );

  res.json({ message: "Student upload access updated" });
};

const updateFaculty = async (req, res) => {
  const allowed = ["name", "email", "phone", "photo"];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  if (updates.email) updates.email = updates.email.toLowerCase();

  const db = getDB();
  await db.collection("users").updateOne({ _id: new ObjectId(req.params.id), role: "faculty" }, { $set: { ...updates, updatedAt: new Date() } });
  await db.collection("faculties").updateOne({ userId: new ObjectId(req.params.id) }, { $set: { ...updates, updatedAt: new Date() } });
  res.json({ message: "Faculty updated successfully" });
};

const removeFaculty = async (req, res) => {
  const db = getDB();
  await db.collection("users").updateOne({ _id: new ObjectId(req.params.id), role: "faculty" }, { $set: { isActive: false, updatedAt: new Date() } });
  res.json({ message: "Faculty removed successfully" });
};

const updateStudent = async (req, res) => {
  const allowed = ["name", "email", "phone", "batch", "currentSemester", "isPassed"];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = field === "currentSemester" ? Number(req.body[field]) : req.body[field];
  });
  if (updates.email) updates.email = updates.email.toLowerCase();

  const db = getDB();
  await db.collection("students").updateOne({ _id: new ObjectId(req.params.id) }, { $set: { ...updates, updatedAt: new Date() } });
  if (updates.name || updates.email) {
    const student = await db.collection("students").findOne({ _id: new ObjectId(req.params.id) });
    await db.collection("users").updateOne({ _id: student.userId }, { $set: { name: updates.name || student.name, email: updates.email || student.email, updatedAt: new Date() } });
  }
  res.json({ message: "Student updated successfully" });
};

const getPasswordResetRequests = async (req, res) => {
  const db = getDB();
  const requests = await db
    .collection("passwordResetRequests")
    .find({ role: "faculty", status: "pending" })
    .sort({ createdAt: -1 })
    .toArray();

  res.json({ requests });
};

const approvePasswordResetRequest = async (req, res) => {
  const db = getDB();
  const result = await db.collection("passwordResetRequests").updateOne(
    { _id: new ObjectId(req.params.id), role: "faculty", status: "pending" },
    { $set: { status: "approved", approvedBy: req.user._id, approvedAt: new Date() } }
  );

  if (!result.matchedCount) {
    return res.status(404).json({ message: "Reset request not found" });
  }

  const request = await db.collection("passwordResetRequests").findOne({ _id: new ObjectId(req.params.id) });
  await sendPushToUsers({
    userIds: [request.userId],
    title: "Password reset approved",
    body: "You can now set a new password from Password Help.",
    data: { type: "password_reset_approved" },
  });

  res.json({ message: "Faculty member can now reset password from login screen" });
};

const promoteSemester = async (req, res) => {
  const { batch } = req.body;

  if (!batch) {
    return res.status(400).json({ message: "Batch is required" });
  }

  const db = getDB();
  await db.collection("students").updateMany(
    { batch },
    [
      {
        $set: {
          currentSemester: { $add: ["$currentSemester", 1] },
          isPassed: { $gte: [{ $add: ["$currentSemester", 1] }, 8] },
          updatedAt: new Date(),
        },
      },
    ]
  );

  res.json({ message: "Semester promoted successfully" });
};

module.exports = {
  createFaculty,
  createStudent,
  getFaculties,
  getStudents,
  assignAdvisor,
  getAdvisorAssignments,
  replaceAdvisorStudents,
  publishAdminNotice,
  updateResultWindow,
  updateCourseWindow,
  updateStudentAccess,
  updateFaculty,
  removeFaculty,
  updateStudent,
  getPasswordResetRequests,
  approvePasswordResetRequest,
  promoteSemester,
};
