const { getDB } = require("../config/db");

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

const isExpoPushToken = (token) =>
  typeof token === "string" && (token.startsWith("ExponentPushToken[") || token.startsWith("ExpoPushToken["));

const registerPushToken = async ({ user, expoPushToken, platform, deviceName }) => {
  if (!isExpoPushToken(expoPushToken)) {
    return { registered: false };
  }

  const db = getDB();
  await db.collection("pushTokens").updateOne(
    { expoPushToken },
    {
      $set: {
        expoPushToken,
        userId: user._id,
        role: user.role,
        platform,
        deviceName,
        isActive: true,
        updatedAt: new Date(),
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true }
  );

  return { registered: true };
};

const unregisterPushToken = async ({ user, expoPushToken }) => {
  const db = getDB();
  await db.collection("pushTokens").updateOne(
    { expoPushToken, userId: user._id },
    { $set: { isActive: false, updatedAt: new Date() } }
  );
};

const sendExpoMessages = async (messages) => {
  if (!messages.length) return;

  try {
    await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip, deflate",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(messages),
    });
  } catch (_error) {}
};

const sendPushToUsers = async ({ userIds = [], title, body, data = {} }) => {
  if (!userIds.length || !title || !body) return;

  const db = getDB();
  const tokens = await db
    .collection("pushTokens")
    .find({ userId: { $in: userIds }, isActive: true })
    .toArray();

  const messages = tokens
    .filter((token) => isExpoPushToken(token.expoPushToken))
    .map((token) => ({
      to: token.expoPushToken,
      sound: "default",
      title,
      body,
      data,
    }));

  await sendExpoMessages(messages);
};

module.exports = { registerPushToken, unregisterPushToken, sendPushToUsers };
