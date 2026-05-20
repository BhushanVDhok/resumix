import { useDispatch, useSelector } from "react-redux";
import { LogOut, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { logout } from "../app/features/authSlice";
import type { RootState } from "../app/store";
import ResumixWordmark from "./brand/ResumixWordmark";

const Navbar = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logoutUser = () => {
    navigate("/");
    dispatch(logout());
  };

  return (
    <div className="rounded-[30px] border border-white/75 bg-white/86 px-4 py-3 shadow-[0_20px_80px_-52px_rgba(15,23,42,0.55)] backdrop-blur-xl">
      <nav className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <ResumixWordmark />

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-700">
            <Sparkles className="size-3.5" />
            Workspace
          </div>
          <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-600">
            Hi, <span className="font-semibold text-slate-950">{user?.name ?? "User"}</span>
          </div>
          <button
            onClick={logoutUser}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <LogOut className="size-4" />
            Logout
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
