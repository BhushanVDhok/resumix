import type { FC } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Compass, MicVocal, ScanSearch, Sparkles, BriefcaseBusiness } from "lucide-react";
import Navbar from "../components/Navbar";
import { useSelector } from "react-redux";
import type { RootState } from "../app/store";
import Loader from "../components/Loader";
import Login from "./Login";
import { productFeatures } from "../lib/site";

type AppTab = {
  label: string;
  path: string;
  icon: typeof Compass;
  summary: string;
};

const tabs: AppTab[] = [
  {
    label: "Workspace Overview",
    path: "/app",
    icon: Compass,
    summary: "Manage resumes and launch each workflow.",
  },
  {
    label: "ATS Score Analyzer",
    path: "/app/ats-score",
    icon: ScanSearch,
    summary: "Score resume alignment and keyword coverage.",
  },
  {
    label: "Skill Gap Analyzer",
    path: "/app/skill-gap-analyzer",
    icon: BriefcaseBusiness,
    summary: "Map missing skills and learning priorities.",
  },
  {
    label: "Interview Preparation",
    path: "/app/interview-practice",
    icon: MicVocal,
    summary: "Generate questions and evaluate your answers.",
  },
];

const Layout: FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading } = useSelector((state: RootState) => state.auth);

  if (loading) {
    return <Loader />;
  }

  const isActive = (path: string): boolean => {
    if (path === "/app") {
      return (
        location.pathname === "/app" ||
        location.pathname.startsWith("/app/resume-creator")
      );
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div>
      {user ? (
        <div className="min-h-screen bg-[linear-gradient(180deg,#eef7ff_0%,#f8fbff_26%,#f8fafc_100%)]">
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="absolute left-[8%] top-14 h-56 w-56 rounded-full bg-cyan-200/30 blur-3xl" />
            <div className="absolute right-[10%] top-28 h-72 w-72 rounded-full bg-sky-200/25 blur-3xl" />
            <div className="absolute bottom-12 left-1/3 h-64 w-64 rounded-full bg-indigo-200/20 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
            <Navbar />

            <div className="mt-5 grid gap-5 xl:grid-cols-[288px_minmax(0,1fr)]">
              <aside className="space-y-4">
                <div className="rounded-[30px] border border-white/75 bg-white/82 p-5 shadow-[0_20px_80px_-52px_rgba(15,23,42,0.55)] backdrop-blur-xl">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-cyan-700">
                    Navigation
                  </p>
                  <div className="mt-4 flex flex-col gap-3">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      const active = isActive(tab.path);

                      return (
                        <button
                          key={tab.path}
                          type="button"
                          onClick={() => navigate(tab.path)}
                          className={`rounded-[24px] border px-4 py-4 text-left transition ${
                            active
                              ? "border-slate-950 bg-slate-950 text-white shadow-[0_20px_50px_-28px_rgba(15,23,42,0.9)]"
                              : "border-slate-200 bg-white/80 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${
                                active ? "bg-white/12 text-white" : "bg-slate-950 text-white"
                              }`}
                            >
                              <Icon className="size-[18px]" />
                            </span>
                            <div>
                              <p className="text-sm font-semibold">{tab.label}</p>
                              <p
                                className={`mt-1 text-xs leading-5 ${
                                  active ? "text-slate-300" : "text-slate-500"
                                }`}
                              >
                                {tab.summary}
                              </p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-[30px] border border-white/75 bg-white/82 p-5 shadow-[0_20px_80px_-52px_rgba(15,23,42,0.55)] backdrop-blur-xl">
                  <p className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-slate-500">
                    <Sparkles className="size-3.5 text-cyan-700" />
                    Tooling
                  </p>
                  <div className="mt-4 space-y-3">
                    {productFeatures.map((feature) => (
                      <div
                        key={feature.id}
                        className="rounded-[22px] border border-slate-200 bg-slate-50/90 px-4 py-3"
                      >
                        <p className="text-sm font-semibold text-slate-950">{feature.shortTitle}</p>
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {feature.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>

              <main className="min-w-0">
                <Outlet />
              </main>
            </div>
          </div>
        </div>
      ) : (
        <Login />
      )}
    </div>
  );
};

export default Layout;
