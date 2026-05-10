const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const { sendPushToUsers } = require("../services/pushNotificationService");

const getFacultyHome = async (req, res) => {
  const db = getDB();
  const assignments = await db.collection("advisorAssignments").find({ facultyUserId: req.user._id }).toArray();
  const batches = assignments.map((item) => item.batch);
  const directAssignments = await db.collection("studentAdvisorAssignments").find({ facultyUserId: req.user._id }).toArray();
  const directStudentIds = directAssignments.map((item) => item.studentUserId);
  const studentCount = await db.collection("students").countDocuments({
    $or: [{ batch: { $in: batches } }, { userId: { $in: directStudentIds } }],
  });
  const pendingMeetings = await db.collection("meetingRequests").countDocuments({
    facultyUserId: req.user._id,
    status: "pending",
  });

  res.json({ batches, studentCount, pendingMeetings });
};

const getAssignedStudents = async (req, res) => {
  const { search = "", batch = "" } = req.query;
  const db = getDB();
  const assignments = await db.collection("advisorAssignments").find({ facultyUserId: req.user._id }).toArray();
  const batches = assignments.map((item) => item.batch);
  const directAssignments = await db.collection("studentAdvisorAssignments").find({ facultyUserId: req.user._id }).toArray();
  const directStudentIds = directAssignments.map((item) => item.studentUserId);
  const assignedFilter = { $or: [{ batch: { $in: batches } }, { userId: { $in: directStudentIds } }] };
  const filters = [assignedFilter];

  if (batch && batch !== "all") {
    filters.push({ batch });
  }

  if (search) {
    filters.push({
      $or: [
        { name: { $regex: search, $options: "i" } },
        { studentId: { $regex: search, $options: "i" } },
      ],
    });
  }

  const filter = { $and: filters };
  const students = await db.collection("students").find(filter).sort({ name: 1 }).toArray();
  res.json({ students, batches });
};

const publishNotice = async (req, res) => {
  const { title, message, batch = "all" } = req.body;

  if (!title || !message) {
    return res.status(400).json({ message: "Notice title and message are required" });
  }

  const db = getDB();
  const notice = {
    facultyUserId: req.user._id,
    title,
    message,
    batch,
    audience: "students",
    label: "Advisor Notice",
    createdAt: new Date(),
  };

  await db.collection("notices").insertOne(notice);
  const assignments = await db.collection("advisorAssignments").find({ facultyUserId: req.user._id }).toArray();
  const batches = batch === "all" ? assignments.map((item) => item.batch) : [batch];
  const directAssignments = await db.collection("studentAdvisorAssignments").find({ facultyUserId: req.user._id }).toArray();
  const directStudentIds = directAssignments.map((item) => item.studentUserId);
  const students = await db
    .collection("students")
    .find({ $or: [{ batch: { $in: batches } }, { userId: { $in: directStudentIds } }] })
    .project({ userId: 1 })
    .toArray();

  await sendPushToUsers({
    userIds: students.map((student) => student.userId),
    title,
    body: message,
    data: { type: "notice", source: "faculty" },
  });
  res.status(201).json({ message: "Notice published successfully", notice });
};

const getFacultyProfile = async (req, res) => {
  const db = getDB();
  const faculty = await db.collection("faculties").findOne({ userId: req.user._id });

  res.json({
    profile: {
      ...faculty,
      name: req.user.name || faculty?.name,
      email: req.user.email || faculty?.email,
      phone: req.user.phone || faculty?.phone,
      facultyId: req.user.facultyId || faculty?.facultyId,
    },
  });
};

const updateFacultyProfile = async (req, res) => {
  const allowedFields = ["name", "email", "phone", "designation", "department", "photo"];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const db = getDB();

  if (updates.email) {
    const emailTaken = await db.collection("users").findOne({
      email: updates.email.toLowerCase(),
      _id: { $ne: req.user._id },
    });

    if (emailTaken) {
      return res.status(409).json({ message: "Email is already used by another user" });
    }
  }

  const userUpdates = {};
  if (updates.name) userUpdates.name = updates.name;
  if (updates.phone !== undefined) userUpdates.phone = updates.phone;
  if (updates.photo !== undefined) userUpdates.photo = updates.photo;
  if (updates.email) userUpdates.email = updates.email.toLowerCase();

  if (Object.keys(userUpdates).length) {
    await db.collection("users").updateOne(
      { _id: req.user._id },
      { $set: { ...userUpdates, updatedAt: new Date() } }
    );
  }

  await db.collection("faculties").updateOne(
    { userId: req.user._id },
    { $set: { ...updates, updatedAt: new Date() } }
  );

  const profile = await db.collection("faculties").findOne({ userId: req.user._id });
  res.json({ message: "Profile updated successfully", profile });
};

const getFacultyNotifications = async (req, res) => {
  const db = getDB();
  const notices = await db
    .collection("notices")
    .find({ audience: "faculty" })
    .sort({ createdAt: -1 })
    .toArray();

  res.json({ notices });
};

const getPasswordResetRequests = async (req, res) => {
  const db = getDB();
  const requests = await db
    .collection("passwordResetRequests")
    .find({ approverUserId: req.user._id, role: "student", status: "pending" })
    .sort({ createdAt: -1 })
    .toArray();

  res.json({ requests });
};

const approvePasswordResetRequest = async (req, res) => {
  const db = getDB();
  const result = await db.collection("passwordResetRequests").updateOne(
    { _id: new ObjectId(req.params.id), approverUserId: req.user._id, role: "student", status: "pending" },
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

  res.json({ message: "Student can now reset password from login screen" });
};

module.exports = {
  getFacultyHome,
  getAssignedStudents,
  publishNotice,
  getFacultyProfile,
  updateFacultyProfile,
  getFacultyNotifications,
  getPasswordResetRequests,
  approvePasswordResetRequest,
};
