import type { FC } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useSectionReveal } from "../../hooks/useSectionReveal";

const Showcase: FC = () => {
  const sectionRef = useSectionReveal<HTMLElement>();

  return (
    <section
      id="workflow"
      ref={sectionRef}
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(340px,0.88fr)]">
        <div
          data-reveal
          className="overflow-hidden rounded-[32px] border border-white/75 bg-slate-950 p-6 text-white shadow-[0_36px_110px_-56px_rgba(15,23,42,0.95)]"
        >
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.34em] text-cyan-300/80">
            Workflow
          </p>
          <h3 className="mt-4 text-3xl font-semibold tracking-[-0.05em]">
            The product is strongest when each step feeds the next one naturally.
          </h3>
          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">
            The goal is not to add more AI-looking surfaces. It is to help someone move
            from editing to evaluation to practice without losing context or confidence.
          </p>

          <div className="mt-8 grid gap-4">
            {[
              "Start with a structured resume draft and a reliable live preview.",
              "Compare that resume against a real role with clearer ATS feedback.",
              "Turn missing skills into a roadmap instead of a generic list.",
              "Practice answers in a calmer interview surface with guided feedback.",
            ].map((item) => (
              <div
                key={item}
                className="rounded-[24px] border border-white/10 bg-white/6 px-4 py-4"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 size-5 text-cyan-300" />
                  <p className="text-sm leading-6 text-slate-200">{item}</p>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/login?state=signup"
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200"
          >
            Create an account
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid gap-4">
          {[
            {
              title: "Avoid dead ends",
              body: "Important actions stay close to the content they affect, so users do not bounce between disconnected screens to finish one task.",
            },
            {
              title: "Stay legible under pressure",
              body: "Sharper hierarchy, calmer surfaces, and fewer decorative flourishes make the product easier to trust during real application work.",
            },
            {
              title: "Use motion with restraint",
              body: "Animations now support orientation and feedback instead of competing with the content or trying to manufacture novelty.",
            },
          ].map((item) => (
            <div
              key={item.title}
              data-reveal
              className="rounded-[30px] border border-white/75 bg-white/80 px-6 py-6 shadow-[0_24px_80px_-52px_rgba(15,23,42,0.45)] backdrop-blur"
            >
              <p className="text-lg font-semibold tracking-[-0.04em] text-slate-950">
                {item.title}
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Showcase;
