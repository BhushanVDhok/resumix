import { Mail, User2Icon, Lock } from "lucide-react";
import type { FormEvent, ChangeEvent } from "react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../configs/api";
import { useDispatch } from "react-redux";
import { login } from "../app/features/authSlice";
import toast from "react-hot-toast";
import ResumixWordmark from "../components/brand/ResumixWordmark";

const Login = () => {
  const backendUrl = import.meta.env.VITE_BASE_URL || "http://localhost:5000";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const urlState = query.get("state");

  const [state, setState] = useState<"login" | "signup">(
    (urlState === "signup" ? "signup" : "login") as "login" | "signup",
  );
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    document.title = state === "login" ? "Resumix | Log in" : "Resumix | Create account";
  }, [state]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const endpoint = state === "signup" ? "register" : "login";
      const payload =
        state === "signup"
          ? {
              name: formData.name,
              email: formData.email,
              password: formData.password,
            }
          : { email: formData.email, password: formData.password };

      const { data } = await api.post(`/api/users/${endpoint}`, payload);

      if (!data.token || !data.user) {
        toast.error("Invalid response from server");
        setIsLoading(false);
        return;
      }

      dispatch(login({ token: data.token, user: data.user }));
      localStorage.setItem("token", data.token);
      toast.success(
        data.message ||
          (state === "login" ? "Logged in" : "Signed up") + " successfully",
      );
      navigate("/app", { replace: true });
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : err instanceof Error
            ? err.message
            : "Something went wrong";
      toast.error(message ?? "Request failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#edf7ff_0%,#f8fbff_34%,#f8fafc_100%)] px-4 py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[8%] top-[12%] h-52 w-52 rounded-full bg-cyan-200/35 blur-3xl" />
        <div className="absolute right-[12%] top-[20%] h-72 w-72 rounded-full bg-sky-200/25 blur-3xl" />
        <div className="absolute bottom-[10%] left-1/3 h-60 w-60 rounded-full bg-indigo-200/20 blur-3xl" />
      </div>

      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-md rounded-[34px] border border-white/80 bg-white/88 px-8 py-9 text-center shadow-[0_32px_110px_-56px_rgba(15,23,42,0.7)] backdrop-blur-xl"
      >
        <div className="mb-8 flex items-center justify-between gap-4">
          <ResumixWordmark />
          <Link
            to="/"
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            Home
          </Link>
        </div>

        <h1 className="text-3xl font-semibold tracking-[-0.05em] text-slate-950">
          {state === "login" ? "Welcome back to Resumix" : "Create your Resumix account"}
        </h1>

        <p className="mt-3 text-sm leading-7 text-slate-500">
          {state === "login"
            ? "Pick up your resume workflow, ATS checks, and interview prep where you left off."
            : "Start building resumes, scoring role fit, and practicing interviews in one polished workspace."}
        </p>

        <div className="space-y-4 mt-6">
          {state === "signup" && (
            <div className="flex items-center w-full border border-slate-300 h-11 rounded-lg pl-4 gap-3 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
              <User2Icon size={18} className="text-slate-400 shrink-0" />
              <input
                name="name"
                placeholder="Full name"
                className="outline-none flex-1 text-sm bg-transparent text-slate-900 placeholder-slate-400"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="flex items-center w-full border border-slate-300 h-11 rounded-lg pl-4 gap-3 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
            <Mail size={18} className="text-slate-400 shrink-0" />
            <input
              name="email"
              type="email"
              placeholder="Email address"
              className="outline-none flex-1 text-sm bg-transparent text-slate-900 placeholder-slate-400"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="flex items-center w-full border border-slate-300 h-11 rounded-lg pl-4 gap-3 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
            <Lock size={18} className="text-slate-400 shrink-0" />
            <input
              type="password"
              name="password"
              placeholder="Password"
              className="outline-none flex-1 text-sm bg-transparent text-slate-900 placeholder-slate-400"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-slate-950 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <span className="h-4 w-4 border-2 border-white/40 border-t-transparent rounded-full animate-spin" />
          ) : state === "login" ? (
            "Login"
          ) : (
            "Sign Up"
          )}
        </button>

        <div className="mt-4 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-slate-400">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-slate-200" />
          <span>or</span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-slate-300 to-slate-200" />
        </div>

        <button
          type="button"
          onClick={() => {
            window.location.href = `${backendUrl}/api/auth/google`;
          }}
          className="mt-3 flex h-12 w-full items-center justify-center gap-3 rounded-full border border-slate-300 bg-white px-4 shadow-sm transition hover:bg-slate-50"
        >
          <svg className="w-5 h-5" viewBox="0 0 48 48">
            <path
              fill="#4285F4"
              d="M24 9.5c3.54 0 6.74 1.22 9.25 3.6l6.9-6.9C35.64 2.54 30.2 0 24 0 14.62 0 6.51 5.48 2.69 13.44l8.05 6.25C12.7 13.14 17.92 9.5 24 9.5z"
            />
            <path
              fill="#34A853"
              d="M46.5 24.5c0-1.64-.15-3.21-.42-4.73H24v9h12.7c-.55 2.96-2.23 5.46-4.76 7.14l7.3 5.67C43.98 37.27 46.5 31.4 46.5 24.5z"
            />
            <path
              fill="#FBBC05"
              d="M10.74 28.69A14.5 14.5 0 0 1 9.5 24c0-1.63.28-3.21.78-4.69l-8.05-6.25A23.97 23.97 0 0 0 0 24c0 3.88.93 7.55 2.58 10.78l8.16-6.09z"
            />
            <path
              fill="#EA4335"
              d="M24 48c6.2 0 11.4-2.05 15.2-5.56l-7.3-5.67c-2.02 1.36-4.6 2.17-7.9 2.17-6.08 0-11.3-3.64-13.26-8.84l-8.16 6.09C6.51 42.52 14.62 48 24 48z"
            />
          </svg>
          <span className="text-sm font-semibold text-slate-700">
            Sign in with Google
          </span>
        </button>

        <p className="text-sm mt-6 text-slate-600">
          {state === "login"
            ? "Don't have an account?"
            : "Already have an account?"}
          <button
            type="button"
            onClick={() =>
              setState((prev) => (prev === "login" ? "signup" : "login"))
            }
            className="text-indigo-600 font-semibold ml-2 hover:text-indigo-700 transition-colors"
          >
            {state === "login" ? "Sign up" : "Log in"}
          </button>
        </p>
      </form>
    </div>
  );
};

export default Login;
