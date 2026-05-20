import type { Response } from "express";
import User from "../models/User";
import Resume from "../models/Resume";
import jwt from "jsonwebtoken";
import type { AuthRequest } from "../middlewares/authMiddleware";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-change-in-production";

const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
};

type UserResponse = {
  _id: string;
  name: string;
  email: string;
  role?: string;
  createdAt: string;
  updatedAt: string;
};

const toUserResponse = (user: { _id: unknown; name: string; email: string; role?: string; createdAt: Date; updatedAt: Date }): UserResponse => {
  const obj = user as { _id: { toString: () => string }; name: string; email: string; role?: string; createdAt: Date; updatedAt: Date };
  return {
    _id: typeof obj._id === "object" && obj._id && "toString" in obj._id ? obj._id.toString() : String(obj._id),
    name: obj.name,
    email: obj.email,
    role: obj.role,
    createdAt: obj.createdAt?.toISOString?.() ?? String(obj.createdAt),
    updatedAt: obj.updatedAt?.toISOString?.() ?? String(obj.updatedAt),
  };
};

export const registerUser = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ message: "Missing required fields: name, email, password" });
      return;
    }

    const existingUser = await User.findOne({ email: String(email).toLowerCase() });
    if (existingUser) {
      res.status(400).json({ message: "User already exists with this email" });
      return;
    }

    const newUser = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password: String(password),
    });

    const token = generateToken(String(newUser._id));
    const userResponse = toUserResponse(newUser);

    res.status(201).json({
      message: "User created successfully",
      token,
      user: userResponse,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      message: error instanceof Error ? error.message : "Registration failed",
    });
  }
};

export const loginUser = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: "Missing email or password" });
      return;
    }

    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const isMatch = await user.comparePassword(String(password));
    if (!isMatch) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const token = generateToken(String(user._id));
    const userResponse = toUserResponse(user);

    res.status(200).json({
      message: "Login successful",
      token,
      user: userResponse,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      message: error instanceof Error ? error.message : "Login failed",
    });
  }
};

export const getUserById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const user = await User.findById(userId).select("-password");
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    const userResponse = toUserResponse(user);
    res.status(200).json({ user: userResponse });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      message: error instanceof Error ? error.message : "Failed to fetch user",
    });
  }
};

export const getUserResumes = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const resumes = await Resume.find({ userId })
      .select("_id title updatedAt createdAt uploadedFile")
      .sort({ updatedAt: -1 });

    res.status(200).json({ resumes });
  } catch (error) {
    console.error("Get resumes error:", error);
    res.status(500).json({
      message:
        error instanceof Error ? error.message : "Failed to fetch resumes",
    });
  }
};
