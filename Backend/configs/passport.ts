import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/User";

passport.serializeUser((user, done) => {
  const typedUser = user as { _id?: { toString: () => string } | string };
  done(null, typedUser._id ? String(typedUser._id) : "");
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user || false);
  } catch (error) {
    done(error, false);
  }
});

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:
        process.env.GOOGLE_CALLBACK_URL ||
        "http://localhost:5000/api/auth/google/callback",
    },
    async (
      _accessToken: string,
      _refreshToken: string,
      profile: {
        id: string;
        displayName?: string;
        emails?: Array<{ value?: string }>;
      },
      done: (error: Error | null, user?: unknown | false) => void
    ) => {
      try {
        const email = profile.emails?.[0]?.value?.toLowerCase().trim();
        if (!email) {
          done(new Error("Google account email not available"), false);
          return;
        }

        let user = await User.findOne({ googleId: profile.id });

        if (!user) {
          user = await User.findOne({ email });
        }

        if (!user) {
          user = await User.create({
            googleId: profile.id,
            name: profile.displayName || email.split("@")[0],
            email,
          });
        } else if (!user.googleId) {
          user.googleId = profile.id;
          await user.save();
        }

        done(null, user);
      } catch (error) {
        done(error instanceof Error ? error : new Error("Google auth failed"), false);
      }
    }
  )
);

export default passport;
