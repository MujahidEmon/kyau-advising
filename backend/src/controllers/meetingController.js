const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const { sendPushToUsers } = require("../services/pushNotificationService");

const requestMeeting = async (req, res) => {
  const { reason, requestedAt } = req.body;

  if (!reason || !requestedAt) {
    return res.status(400).json({ message: "Reason and requested date are required" });
  }

  const db = getDB();
  const student = await db.collection("students").findOne({ userId: req.user._id });
  const assignment =
    (await db.collection("studentAdvisorAssignments").findOne({ studentUserId: req.user._id })) ||
    (await db.collection("advisorAssignments").findOne({ batch: student?.batch }));

  if (!assignment) {
    return res.status(404).json({ message: "Advisor is not assigned yet" });
  }

  const meeting = {
    studentUserId: req.user._id,
    facultyUserId: assignment.facultyUserId,
    studentName: student.name,
    studentId: student.studentId,
    reason,
    requestedAt: new Date(requestedAt),
    status: "pending",
    createdAt: new Date(),
  };

  await db.collection("meetingRequests").insertOne(meeting);
  await sendPushToUsers({
    userIds: [assignment.facultyUserId],
    title: "New meeting request",
    body: `${student.name} requested an advising meeting.`,
    data: { type: "meeting_request" },
  });
  res.status(201).json({ message: "Meeting request sent", meeting });
};

const getMyMeetings = async (req, res) => {
  const db = getDB();
  const filter =
    req.user.role === "faculty"
      ? { facultyUserId: req.user._id }
      : { studentUserId: req.user._id };

  const meetings = await db.collection("meetingRequests").find(filter).sort({ createdAt: -1 }).toArray();
  res.json({ meetings });
};

const updateMeetingStatus = async (req, res) => {
  const { status, meetingTime, responseMessage } = req.body;

  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({ message: "Status must be approved or rejected" });
  }

  if (status === "approved" && !meetingTime) {
    return res.status(400).json({ message: "Meeting time is required for approval" });
  }

  const db = getDB();
  const meeting = await db.collection("meetingRequests").findOne({
    _id: new ObjectId(req.params.id),
    facultyUserId: req.user._id,
  });

  if (!meeting) {
    return res.status(404).json({ message: "Meeting request not found" });
  }

  const result = await db.collection("meetingRequests").updateOne(
    { _id: new ObjectId(req.params.id), facultyUserId: req.user._id },
    {
      $set: {
        status,
        meetingTime: meetingTime || null,
        responseMessage: responseMessage || "",
        updatedAt: new Date(),
      },
    }
  );

  if (!result.matchedCount) return res.status(404).json({ message: "Meeting request not found" });

  await sendPushToUsers({
    userIds: [meeting.studentUserId],
    title: status === "approved" ? "Meeting approved" : "Meeting updated",
    body: status === "approved" ? `Your advisor approved ${meetingTime}.` : "Your advisor responded to your meeting request.",
    data: { type: "meeting_status", status },
  });

  res.json({ message: `Meeting ${status}` });
};

module.exports = { requestMeeting, getMyMeetings, updateMeetingStatus };
