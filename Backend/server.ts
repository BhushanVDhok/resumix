import express, { type Express } from "express";
import cors from "cors";
import "dotenv/config";
import session from "express-session";
import connectDb from "./configs/db";
import userRouter from "./routes/userRoute";
import resumeRouter from "./routes/resumeRoutes";
import aiRouter from "./routes/aiRoutes";
import authRouter from "./routes/authRoutes";
import passport from "./configs/passport";
import errorHandler from "./middlewares/errorHandler";

const app: Express = express();
const PORT = process.env.PORT || 5000;
const REQUEST_BODY_LIMIT = process.env.REQUEST_BODY_LIMIT || "10mb";
const isProduction = process.env.NODE_ENV === "production";

const allowedOrigins = Array.from(
  new Set(
    [
      process.env.FRONTEND_URL,
      ...(process.env.CORS_ORIGINS || "").split(","),
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ]
      .map((origin) => origin?.trim())
      .filter((origin): origin is string => Boolean(origin))
  )
);

const bootstrap = async (): Promise<void> => {
  await connectDb();

  if (isProduction) {
    app.set("trust proxy", 1);
  }

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }

        callback(new Error("Origin not allowed by CORS"));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: REQUEST_BODY_LIMIT }));
  app.use(express.urlencoded({ extended: true, limit: REQUEST_BODY_LIMIT }));
  app.use(
    session({
      secret:
        process.env.SESSION_SECRET ||
        process.env.JWT_SECRET ||
        "fallback-session-secret-change-in-production",
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: isProduction,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    })
  );
  app.use(passport.initialize());
  app.use(passport.session());

  app.get("/", (_req, res) => {
    res.send("ResumePilot API is running.");
  });

  app.get("/api/health", (_req, res) => {
    res.status(200).json({ ok: true, service: "ResumePilot API" });
  });

  app.use("/api/users", userRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/resumes", resumeRouter);
  app.use("/api/ai", aiRouter);

  app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`ResumePilot API listening on port ${PORT}`);
  });
};

void bootstrap();
