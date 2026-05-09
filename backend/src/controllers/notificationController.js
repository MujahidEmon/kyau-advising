const { registerPushToken, unregisterPushToken } = require("../services/pushNotificationService");

const register = async (req, res) => {
  const result = await registerPushToken({
    user: req.user,
    expoPushToken: req.body.expoPushToken,
    platform: req.body.platform,
    deviceName: req.body.deviceName,
  });

  res.status(result.registered ? 201 : 400).json({
    message: result.registered ? "Push token registered" : "Invalid Expo push token",
  });
};

const unregister = async (req, res) => {
  await unregisterPushToken({ user: req.user, expoPushToken: req.body.expoPushToken });
  res.json({ message: "Push token removed" });
};

module.exports = { register, unregister };
