import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const dbName =
      process.env.NODE_ENV === "production"
        ? process.env.MONGODB_DB_PROD
        : process.env.MONGODB_DB_DEV;

    await mongoose.connect(`${process.env.MONGODB_URI}/${dbName}`);

    console.log(`MongoDB Connected (${process.env.NODE_ENV}) -> ${dbName}`);
  } catch (error) {
    console.error("MongoDB Connection Error:", error);
    process.exit(1);
  }
};

export default connectDB;