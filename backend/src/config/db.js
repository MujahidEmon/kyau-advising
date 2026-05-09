const { MongoClient } = require("mongodb");

let db;

const connectDB = async () => {
  if (db) return db;

  const client = new MongoClient(process.env.MONGO_URI);
  await client.connect();

  db = client.db(process.env.DB_NAME || "kyau_advising");
  console.log(`MongoDB connected: ${db.databaseName}`);
  return db;
};

const getDB = () => {
  if (!db) {
    throw new Error("Database is not connected");
  }

  return db;
};

module.exports = { connectDB, getDB };
