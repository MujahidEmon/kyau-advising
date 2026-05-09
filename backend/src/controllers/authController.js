const { getDB } = require("../config/db");
const generateToken = require("../utils/generateToken");
const { comparePassword, hashPassword } = require("../utils/passwordUtils");
const { sendPushToUsers } = require("../services/pushNotificationService");

const login = async (req, res) => {
  const { loginId, password, role } = req.body;
  const normalizedLoginId = String(loginId || "").trim();

  if (!normalizedLoginId || !password || !role) {
    return res.status(400).json({ message: "Login ID, password, and role are required" });
  }

  const db = getDB();
  const queryByRole = {
    superAdmin: { email: normalizedLoginId.toLowerCase(), role: "superAdmin" },
    faculty: { facultyId: normalizedLoginId, role: "faculty" },
    student: { studentId: normalizedLoginId, role: "student" },
  };

  if (!queryByRole[role]) {
    return res.status(400).json({ message: "Invalid user role" });
  }

  const user = await db.collection("users").findOne({
    ...queryByRole[role],
    isActive: true,
  });

  if (!user || !(await comparePassword(password, user.password))) {
    return res.status(401).json({ message: "Invalid login credentials" });
  }

  res.json({
    token: generateToken(user),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      facultyId: user.facultyId,
      studentId: user.studentId,
      photo: user.photo,
      mustChangePassword: user.mustChangePassword,
    },
  });
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: "Current password and a 6 character new password are required" });
  }

  const db = getDB();
  const user = await db.collection("users").findOne({ _id: req.user._id });

  if (!user || !(await comparePassword(currentPassword, user.password))) {
    return res.status(401).json({ message: "Current password is incorrect" });
  }

  await db.collection("users").updateOne(
    { _id: user._id },
    {
      $set: {
        password: await hashPassword(newPassword),
        mustChangePassword: false,
        updatedAt: new Date(),
      },
    }
  );

  res.json({ message: "Password changed successfully" });
};

const requestPasswordReset = async (req, res) => {
  const { loginId, role, note = "" } = req.body;
  const normalizedLoginId = String(loginId || "").trim();

  if (!normalizedLoginId || !["student", "faculty"].includes(role)) {
    return res.status(400).json({ message: "Student or faculty account ID is required" });
  }

  const queryByRole = {
    faculty: { facultyId: normalizedLoginId, role: "faculty" },
    student: { studentId: normalizedLoginId, role: "student" },
  };

  const db = getDB();
  const user = await db.collection("users").findOne({
    ...queryByRole[role],
    isActive: true,
  });

  if (!user) {
    return res.status(404).json({ message: "No active account found with this information" });
  }

  let approverUserId = null;
  let approverRole = "superAdmin";

  if (role === "student") {
    const student = await db.collection("students").findOne({ userId: user._id });
    const assignment =
      (await db.collection("studentAdvisorAssignments").findOne({ studentUserId: user._id })) ||
      (await db.collection("advisorAssignments").findOne({ batch: student?.batch }));
    approverUserId = assignment?.facultyUserId || null;
    approverRole = "faculty";

    if (!approverUserId) {
      return res.status(404).json({ message: "Advisor is not assigned yet. Please contact the department office." });
    }
  }

  await db.collection("passwordResetRequests").insertOne({
    userId: user._id,
    loginId: normalizedLoginId,
    role,
    requesterName: user.name,
    approverUserId,
    approverRole,
    note,
    status: "pending",
    createdAt: new Date(),
  });

  const adminIds =
    role === "faculty"
      ? (await db.collection("users").find({ role: "superAdmin", isActive: true }).project({ _id: 1 }).toArray()).map((admin) => admin._id)
      : [];

  await sendPushToUsers({
    userIds: role === "student" ? [approverUserId] : adminIds,
    title: "Password reset request",
    body: `${user.name} requested password reset approval.`,
    data: { type: "password_reset_request", role },
  });

  res.status(201).json({ message: role === "student" ? "Password reset request sent to advisor" : "Password reset request sent to admin" });
};

const resetApprovedPassword = async (req, res) => {
  const { loginId, role, newPassword } = req.body;
  const normalizedLoginId = String(loginId || "").trim();

  if (!normalizedLoginId || !["student", "faculty"].includes(role) || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: "Approved account ID, role, and a 6 character new password are required" });
  }

  const db = getDB();
  const request = await db.collection("passwordResetRequests").findOne(
    {
      loginId: normalizedLoginId,
      role,
      status: "approved",
      usedAt: { $exists: false },
    },
    { sort: { approvedAt: -1 } }
  );

  if (!request) {
    return res.status(403).json({ message: "Your reset request is not approved yet" });
  }

  await db.collection("users").updateOne(
    { _id: request.userId },
    {
      $set: {
        password: await hashPassword(newPassword),
        mustChangePassword: false,
        updatedAt: new Date(),
      },
    }
  );

  await db.collection("passwordResetRequests").updateOne(
    { _id: request._id },
    { $set: { status: "used", usedAt: new Date() } }
  );

  res.json({ message: "Password reset successfully. You can login with the new password." });
};

const me = async (req, res) => {
  res.json({ user: req.user });
};

module.exports = { login, changePassword, requestPasswordReset, resetApprovedPassword, me };
