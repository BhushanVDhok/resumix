import type { FC } from "react";
import { useSectionReveal } from "../../hooks/useSectionReveal";

const facts = [
  {
    title: "Single workspace",
    body: "Resume creation, ATS scoring, skill analysis, and interview prep now feel connected instead of stitched together.",
  },
  {
    title: "Less context switching",
    body: "Recent-resume autofill and consistent controls reduce the amount of repetitive setup across tools.",
  },
  {
    title: "Built for editing",
    body: "The preview, section navigation, and result panels are designed for iteration, not just one-off demos.",
  },
];

const Stats: FC = () => {
  const sectionRef = useSectionReveal<HTMLElement>();

  return (
    <section ref={sectionRef} className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-4 md:grid-cols-3">
        {facts.map((fact) => (
          <div
            key={fact.title}
            data-reveal
            className="rounded-[30px] border border-white/80 bg-white/78 px-6 py-6 shadow-[0_24px_80px_-52px_rgba(15,23,42,0.45)] backdrop-blur"
          >
            <p className="text-xl font-semibold tracking-[-0.05em] text-slate-950">{fact.title}</p>
            <p className="mt-3 text-sm leading-7 text-slate-600">{fact.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Stats;
