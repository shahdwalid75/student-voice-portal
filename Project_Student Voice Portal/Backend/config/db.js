import mongoose from "mongoose";

export async function connectDB() {
  const url = process.env.MONGO_URL;
  if (!url) {
    throw new Error("MONGO_URL is missing in .env");
  }
  await mongoose.connect(url);
  console.log("MongoDB connected successfully");
}