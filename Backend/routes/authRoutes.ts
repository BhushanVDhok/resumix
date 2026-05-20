import express, { Router } from "express";
import jwt from "jsonwebtoken";
import passport from "../configs/passport";

const authRouter: Router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;
const FRONTEND_URL = process.env.FRONTEND_URL;

const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
};

authRouter.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

authRouter.get(
  "/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: "/login" }),
  (req, res) => {
    const user = req.user as { _id?: { toString: () => string } | string } | undefined;

    if (!user?._id) {
      res.redirect(`${FRONTEND_URL}/login?error=google_auth_failed`);
      return;
    }

    const token = generateToken(String(user._id));
    res.redirect(`${FRONTEND_URL}/google-success?token=${token}`);
  }
);

export default authRouter;
