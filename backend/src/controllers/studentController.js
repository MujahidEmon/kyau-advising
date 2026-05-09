const { getDB } = require("../config/db");

const getStudentHome = async (req, res) => {
  const db = getDB();
  const student = await db.collection("students").findOne({ userId: req.user._id });
  const assignment =
    (await db.collection("studentAdvisorAssignments").findOne({ studentUserId: req.user._id })) ||
    (await db.collection("advisorAssignments").findOne({ batch: student?.batch }));

  const advisor = assignment
    ? await db.collection("users").findOne(
        { _id: assignment.facultyUserId },
        { projection: { password: 0 } }
      )
    : null;
  const facultyProfile = advisor
    ? await db.collection("faculties").findOne({ userId: advisor._id })
    : null;

  const notices = await db
    .collection("notices")
    .find({
      audience: { $in: [null, "students"] },
      $or: [{ batch: student?.batch }, { batch: "all" }],
    })
    .sort({ createdAt: -1 })
    .limit(5)
    .toArray();

  const results = await db.collection("results").find({ studentUserId: req.user._id }).toArray();
  const averageCgpa = results.length
    ? Number((results.reduce((sum, item) => sum + Number(item.cgpa || 0), 0) / results.length).toFixed(2))
    : 0;

  res.json({
    student,
    advisor: advisor
      ? {
          ...advisor,
          designation: facultyProfile?.designation,
          department: facultyProfile?.department,
          phone: facultyProfile?.phone || advisor.phone,
          email: facultyProfile?.email || advisor.email,
        }
      : null,
    notices,
    currentCgpa: averageCgpa,
  });
};

const getMyResults = async (req, res) => {
  const db = getDB();
  const results = await db
    .collection("results")
    .find({ studentUserId: req.user._id })
    .sort({ semester: 1 })
    .toArray();

  const averageCgpa = results.length
    ? Number((results.reduce((sum, item) => sum + Number(item.cgpa || 0), 0) / results.length).toFixed(2))
    : 0;

  res.json({ results, averageCgpa });
};

const getMyNotices = async (req, res) => {
  const db = getDB();
  const student = await db.collection("students").findOne({ userId: req.user._id });

  if (!student) {
    return res.status(404).json({ message: "Student profile not found" });
  }

  const notices = await db
    .collection("notices")
    .find({
      audience: { $in: [null, "students"] },
      $or: [{ batch: student.batch }, { batch: "all" }],
    })
    .sort({ createdAt: -1 })
    .toArray();

  res.json({ notices });
};

const getStudentProfile = async (req, res) => {
  const db = getDB();
  const student = await db.collection("students").findOne({ userId: req.user._id });

  if (!student) {
    return res.status(404).json({ message: "Student profile not found" });
  }

  res.json({
    profile: {
      ...student,
      name: req.user.name || student.name,
      email: req.user.email || student.email,
      studentId: req.user.studentId || student.studentId,
    },
  });
};

const uploadResult = async (req, res) => {
  const { semester, cgpa, courses = [] } = req.body;
  const db = getDB();
  const settings = await db.collection("settings").findOne({ key: "resultUploadWindow" });
  const courseSettings = await db.collection("settings").findOne({ key: "courseUploadWindow" });
  const studentOverride = await db.collection("studentAccess").findOne({ studentUserId: req.user._id });

  if (!settings?.isOpen && !studentOverride?.resultUploadOpen) {
    return res.status(403).json({ message: "Result upload window is closed" });
  }

  if (courses.length && !courseSettings?.isOpen && !studentOverride?.courseUploadOpen) {
    return res.status(403).json({ message: "Course upload window is closed" });
  }

  if (!semester || cgpa === undefined || Number(cgpa) < 0 || Number(cgpa) > 4) {
    return res.status(400).json({ message: "Valid semester and CGPA are required" });
  }

  await db.collection("results").updateOne(
    { studentUserId: req.user._id, semester },
    {
      $set: {
        studentUserId: req.user._id,
        semester,
        cgpa: Number(cgpa),
        courses: courses.map((course) => ({
          name: String(course.name || "").trim(),
          credit: Number(course.credit || 0),
        })).filter((course) => course.name && course.credit > 0),
        updatedAt: new Date(),
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true }
  );

  res.status(201).json({ message: "Result saved successfully" });
};

const updateStudentProfile = async (req, res) => {
  const studentFields = ["name", "email", "phone", "guardianPhone", "bloodGroup", "photo"];
  const studentUpdates = {};

  studentFields.forEach((field) => {
    if (req.body[field] !== undefined) studentUpdates[field] = req.body[field];
  });

  const db = getDB();

  if (studentUpdates.email) {
    const emailTaken = await db.collection("users").findOne({
      email: studentUpdates.email.toLowerCase(),
      _id: { $ne: req.user._id },
    });

    if (emailTaken) {
      return res.status(409).json({ message: "Email is already used by another user" });
    }
  }

  const userUpdates = {};
  if (studentUpdates.name) userUpdates.name = studentUpdates.name;
  if (studentUpdates.email) userUpdates.email = studentUpdates.email.toLowerCase();

  if (Object.keys(userUpdates).length) {
    await db.collection("users").updateOne(
      { _id: req.user._id },
      { $set: { ...userUpdates, updatedAt: new Date() } }
    );
  }

  await db.collection("students").updateOne(
    { userId: req.user._id },
    { $set: { ...studentUpdates, updatedAt: new Date() } }
  );

  const profile = await db.collection("students").findOne({ userId: req.user._id });

  res.json({ message: "Profile updated successfully", profile });
};

module.exports = { getStudentHome, getMyResults, getMyNotices, getStudentProfile, uploadResult, updateStudentProfile };
