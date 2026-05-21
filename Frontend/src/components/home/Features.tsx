import type { FC } from "react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { productFeatures } from "../../lib/site";
import { useSectionReveal } from "../../hooks/useSectionReveal";
import { gsap, useGSAP } from "../../lib/gsap";

const Features: FC = () => {
  const sectionRef = useSectionReveal<HTMLElement>();
  const cardsRef = useRef<HTMLAnchorElement[]>([]);

  useGSAP(
    () => {
      if (cardsRef.current.length === 0) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduceMotion) {
        gsap.set(cardsRef.current, {
          clearProps: "all",
          opacity: 1,
          y: 0,
        });
        return;
      }

      // Stagger animation for cards
      gsap.from(cardsRef.current, {
        opacity: 0,
        y: 30,
        stagger: 0.1,
        duration: 0.8,
        delay: 0.2,
        ease: "power3.out",
      });

      // Hover animation setup
      cardsRef.current.forEach((card) => {
        card.addEventListener("mouseenter", () => {
          gsap.to(card, {
            y: -8,
            duration: 0.3,
            ease: "power2.out",
            overwrite: "auto",
          });
        });

        card.addEventListener("mouseleave", () => {
          gsap.to(card, {
            y: 0,
            duration: 0.3,
            ease: "power2.out",
            overwrite: "auto",
          });
        });
      });

      return () => {
        cardsRef.current.forEach((card) => {
          card.removeEventListener("mouseenter", () => {});
          card.removeEventListener("mouseleave", () => {});
        });
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="features"
      ref={sectionRef}
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div
        data-reveal
        className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
      >
        <div className="max-w-2xl space-y-3">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.34em] text-cyan-700">
            Resumix Features
          </p>
          <h2 className="text-3xl font-semibold tracking-[-0.05em] text-slate-950 md:text-4xl">
            A cleaner path from draft resume to interview-ready confidence.
          </h2>
          <p className="text-sm leading-7 text-slate-600 md:text-base">
            Each workflow shares the same premium language, spacing system, and motion
            cues, so the product feels like one focused platform instead of four separate tools.
          </p>
        </div>
        <Link
          to="/login?state=signup"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-950"
        >
          Launch Resumix
          <ArrowRight className="size-4" />
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {productFeatures.map((feature, index) => {
          const Icon = feature.icon;

          return (
            <Link
              key={feature.id}
              ref={(el) => {
                if (el) cardsRef.current[index] = el;
              }}
              to={feature.path}
              data-reveal
              className="group relative overflow-hidden rounded-[30px] border border-white/75 bg-white/80 p-6 shadow-[0_24px_80px_-52px_rgba(15,23,42,0.5)] backdrop-blur transition duration-300 hover:shadow-[0_36px_90px_-50px_rgba(15,23,42,0.6)]"
            >
              <div
                className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${feature.accent}`}
              />
              <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-xl space-y-4">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
                    <Icon className="size-5" />
                  </div>
                  <div className="space-y-3">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.3em] text-slate-500">
                      {feature.shortTitle}
                    </p>
                    <h3 className="text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                      {feature.title}
                    </h3>
                    <p className="text-sm leading-7 text-slate-600">{feature.description}</p>
                  </div>
                </div>

                <div className="grid min-w-[220px] gap-3">
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50/90 px-4 py-4">
                    <p className="text-[0.65rem] uppercase tracking-[0.28em] text-slate-500">
                      Work
                    </p>
                    <p className="mt-2 text-lg font-semibold tracking-[-0.04em] text-slate-950">
                      {feature.stat}
                    </p>
                  </div>
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50/90 px-4 py-4">
                    <p className="text-[0.65rem] uppercase tracking-[0.28em] text-slate-500">
                      Benefit
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{feature.detail}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-950">
                Open workflow
                <ArrowRight className="size-4 transition group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default Features;
