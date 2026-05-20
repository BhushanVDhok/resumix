import type { FC } from "react";
import { useSectionReveal } from "../../hooks/useSectionReveal";

const principles = [
  {
    title: "Use real product language",
    body: "The landing page now describes concrete workflows and removes fabricated social proof that made the experience feel less credible.",
  },
  {
    title: "Let utility drive the visuals",
    body: "Cards, shadows, spacing, and typography are tuned to support scanning and editing first, with motion layered in only where it adds clarity.",
  },
  {
    title: "Keep expansion practical",
    body: "Shared components, GSAP utilities, and more deliberate routing make it easier to keep improving Resumix without creating more design drift.",
  },
];

const Testimonials: FC = () => {
  const sectionRef = useSectionReveal<HTMLElement>();

  return (
    <section
      id="principles"
      ref={sectionRef}
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div data-reveal className="max-w-2xl space-y-3">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.34em] text-cyan-700">
          Principles
        </p>
        <h2 className="text-3xl font-semibold tracking-[-0.05em] text-slate-950 md:text-4xl">
          The frontend should feel useful first and impressive second.
        </h2>
        <p className="text-sm leading-7 text-slate-600 md:text-base">
          This pass focuses on making Resumix feel more handcrafted, more credible, and
          easier to extend like a real SaaS product.
        </p>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {principles.map((item) => (
          <article
            key={item.title}
            data-reveal
            className="rounded-[30px] border border-white/75 bg-white/82 px-6 py-6 shadow-[0_24px_80px_-52px_rgba(15,23,42,0.42)] backdrop-blur"
          >
            <p className="text-lg font-semibold tracking-[-0.04em] text-slate-950">{item.title}</p>
            <p className="mt-4 text-sm leading-7 text-slate-600">{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;
