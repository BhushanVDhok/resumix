import type { FC } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const CallToAction: FC = () => {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-[34px] border border-slate-200 bg-[linear-gradient(135deg,#0f172a,#111827_45%,#0f766e_120%)] px-6 py-10 text-white shadow-[0_42px_120px_-60px_rgba(15,23,42,1)] sm:px-10">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.34em] text-cyan-300/80">
          Start polishing your job-search
        </p>
        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-[-0.05em] md:text-4xl">
              Move from scattered tools to one confident workflow with Resumix.
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-300 md:text-base">
              Create the resume, measure the fit, plan the upskilling, and practice the
              interview in one consistent interface.
            </p>
          </div>

          
            <Link
              to="/login?state=signup"
              className="inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-semibold transition"
            >
              Get started
              <ArrowRight className="size-4" />
            </Link>
         
        </div>
      </div>
    </section>
  );
};

export default CallToAction;
