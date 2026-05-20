import mongoose from "mongoose";

const connectDb = async (): Promise<void> => {
  try {
    const mongodbURI =
      process.env.MONGO_URI || process.env.MONGODB_URI;

    if (!mongodbURI) {
      throw new Error(
        "MONGO_URI or MONGODB_URI environment variable must be set"
      );
    }

    mongoose.connection.on("connected", () => {
      console.log("MongoDB Atlas connected successfully");
    });

    mongoose.connection.on("error", (error: Error) => {
      console.error("MongoDB connection error:", error);
    });

    mongoose.connection.on("disconnected", () => {
      console.log("MongoDB disconnected");
    });

    await mongoose.connect(mongodbURI, {
      dbName: process.env.MONGODB_DB_NAME || "ai_career_pilot",
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });

    console.log(
      "Connected to database:",
      mongoose.connection.name || process.env.MONGODB_DB_NAME || "ai_career_pilot"
    );
  } catch (error) {
    console.error(
      "Error connecting to MongoDB:",
      error instanceof Error ? error.message : String(error)
    );
    process.exit(1);
  }
};

export default connectDb;
