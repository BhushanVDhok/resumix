import { useEffect, useRef, useState, type FC } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Menu, Sparkles, X } from "lucide-react";
import type { RootState } from "../../app/store";
import { gsap, useGSAP } from "../../lib/gsap";
import SplitType from "split-type";
import ResumixWordmark from "../brand/ResumixWordmark";

const Hero: FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [menuOpen, setMenuOpen] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const orbRefs = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    document.title = "Resumix | Resume creation, ATS scoring, skills, and interview prep";
  }, []);

  useGSAP(
    () => {
      if (!headlineRef.current || !heroRef.current) {
        return;
      }

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const split = new SplitType(headlineRef.current, { types: "words" });

      if (reduceMotion) {
        gsap.set([split.words, "[data-hero-copy]", cardRef.current], {
          clearProps: "all",
          opacity: 1,
          y: 0,
        });
        return () => split.revert();
      }

      gsap.from(split.words, {
        yPercent: 100,
        opacity: 0,
        stagger: 0.05,
        duration: 1.05,
        ease: "power4.out",
      });

      gsap.from("[data-hero-copy]", {
        opacity: 0,
        y: 24,
        duration: 0.9,
        stagger: 0.08,
        delay: 0.16,
        ease: "power3.out",
      });

      if (cardRef.current) {
        gsap.from(cardRef.current, {
          opacity: 0,
          y: 34,
          scale: 0.97,
          duration: 1.05,
          delay: 0.2,
          ease: "power3.out",
        });
      }

      orbRefs.current.forEach((orb, index) => {
        gsap.to(orb, {
          y: index % 2 === 0 ? -18 : 18,
          x: index % 2 === 0 ? 10 : -10,
          duration: 5.5 + index,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      return () => split.revert();
    },
    { scope: heroRef }
  );

  const isLoggedIn = Boolean(user);
  const primaryHref = isLoggedIn ? "/app" : "/login?state=signup";
  const primaryLabel = isLoggedIn ? "Open the dashboard" : "Start with Resumix";
  const navPrimaryLabel = isLoggedIn ? "Dashboard" : "Sign up";

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden px-4 pb-20 pt-5 sm:px-6 lg:px-8"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.2),transparent_32%),radial-gradient(circle_at_top_right,rgba(59,130,246,0.16),transparent_34%),linear-gradient(180deg,#f7fbff_0%,#edf6ff_36%,#f8fafc_100%)]" />
      {[
        "left-[8%] top-[14%] h-28 w-28 bg-cyan-300/30",
        "right-[16%] top-[18%] h-36 w-36 bg-sky-400/25",
        "left-[18%] bottom-[20%] h-40 w-40 bg-indigo-300/20",
      ].map((className, index) => (
        <div
          key={className}
          ref={(element) => {
            if (element) {
              orbRefs.current[index] = element;
            }
          }}
          className={`pointer-events-none absolute rounded-full blur-3xl ${className}`}
        />
      ))}

      <div className="relative mx-auto max-w-7xl">
        <nav className="flex items-center justify-between gap-4 rounded-[28px] border border-white/70 bg-white/75 px-4 py-3 shadow-[0_18px_80px_-52px_rgba(15,23,42,0.55)] backdrop-blur-xl sm:px-6">
          <ResumixWordmark />

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 lg:flex">
            <a href="#features" className="relative border-b-2 border-transparent pb-1 transition-colors duration-200 hover:text-slate-950 hover:border-slate-950 cursor-pointer">
              Features
            </a>
            <a href="#workflow" className="relative border-b-2 border-transparent pb-1 transition-colors duration-200 hover:text-slate-950 hover:border-slate-950 cursor-pointer">
              Workflow
            </a>
            <a href="#principles" className="relative border-b-2 border-transparent pb-1 transition-colors duration-200 hover:text-slate-950 hover:border-slate-950 cursor-pointer">
              Principles
            </a>
            <a href="#contact" className="relative border-b-2 border-transparent pb-1 transition-colors duration-200 hover:text-slate-950 hover:border-slate-950 cursor-pointer">
              Contact
            </a>
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            {!isLoggedIn && (
              <Link
                to="/login?state=login"
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-black hover:bg-slate-50 focus-visible:border-black"
              >
                Log in
              </Link>
            )}
          
              <Link
                to={primaryHref}
                aria-label={isLoggedIn ? "Open dashboard " : "Create a Resumix account"}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-black hover:bg-slate-50 focus-visible:border-black"
              >
                <span>{navPrimaryLabel}</span>
                <ArrowRight className="size-4" />
              </Link>
          </div>

          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full border border-slate-200 p-2 text-slate-700 lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </nav>

        {menuOpen && (
          <div className="mt-3 rounded-[28px] border border-white/70 bg-white/90 p-5 shadow-[0_18px_80px_-52px_rgba(15,23,42,0.55)] backdrop-blur-xl lg:hidden">
            <div className="flex flex-col gap-4 text-sm font-medium text-slate-600">
              <a href="#features" onClick={() => setMenuOpen(false)} className="relative border-b-2 border-transparent pb-1 transition-colors duration-200 hover:text-slate-950 hover:border-slate-950 cursor-pointer">
                Features
              </a>
              <a href="#workflow" onClick={() => setMenuOpen(false)} className="relative border-b-2 border-transparent pb-1 transition-colors duration-200 hover:text-slate-950 hover:border-slate-950 cursor-pointer">
                Workflow
              </a>
              <a href="#principles" onClick={() => setMenuOpen(false)} className="relative border-b-2 border-transparent pb-1 transition-colors duration-200 hover:text-slate-950 hover:border-slate-950 cursor-pointer">
                Principles
              </a>
              <a href="#contact" onClick={() => setMenuOpen(false)} className="relative border-b-2 border-transparent pb-1 transition-colors duration-200 hover:text-slate-950 hover:border-slate-950 cursor-pointer">
                Contact
              </a>
              {!isLoggedIn && (
                <Link
                  to="/login?state=login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-black hover:bg-slate-50 focus-visible:border-black"
                >
                  Log in
                </Link>
              )}
              <Link
                to={primaryHref}
                onClick={() => setMenuOpen(false)}
                className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-black hover:bg-slate-50 focus-visible:border-black"
              >
                {navPrimaryLabel}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        )}

        <div className="grid gap-10 pb-8 pt-14 lg:grid-cols-[minmax(0,1.02fr)_minmax(360px,0.98fr)] lg:items-center lg:pt-20">
          <div className="space-y-7">
            <div
              data-hero-copy
              className="inline-flex items-center gap-2 rounded-full border border-cyan-100 bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-[0.26em] text-cyan-700 shadow-[0_12px_40px_-30px_rgba(8,145,178,0.8)]"
            >
              <Sparkles className="size-3.5" />
              Career operating system
            </div>

            <div className="space-y-5">
              <h1
                ref={headlineRef}
                className="max-w-3xl text-[2.9rem] font-semibold leading-[0.98] tracking-[-0.07em] text-slate-950 sm:text-[3.7rem] lg:text-[4.75rem]"
              >
                Build the resume, score the fit, close the skill gap, and rehearse the interview.
              </h1>
              <p
                data-hero-copy
                className="max-w-2xl text-base leading-8 text-slate-600 sm:text-lg"
              >
                Resumix brings resume creation, ATS scoring, role planning, and interview
                preparation into one focused workflow that stays readable, fast, and easy
                to trust when you are actually job hunting.
              </p>
            </div>

            <div data-hero-copy className="flex flex-wrap items-center gap-4">
              
                <Link
                  to={primaryHref}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-black hover:bg-slate-50 focus-visible:border-black"
                >
                  {primaryLabel}
                  <ArrowRight className="size-4" />
                </Link>
    
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-white"
              >
                Explore the platform
              </a>
            </div>

            <div data-hero-copy className="grid gap-4 sm:grid-cols-3">
              {[
                ["Live preview", "Edit the resume and see the result immediately."],
                ["Role-aware analysis", "Compare against a real job description, not a generic score."],
                ["Interview rehearsal", "Move from resume edits into answer practice without switching tools."],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-[24px] border border-white/75 bg-white/70 px-5 py-4 backdrop-blur"
                >
                  <p className="text-lg font-semibold tracking-[-0.05em] text-slate-950">
                    {value}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div ref={cardRef} className="relative">
            <div className="absolute -inset-4 rounded-[34px] bg-[linear-gradient(135deg,rgba(34,211,238,0.22),rgba(59,130,246,0.12),rgba(15,23,42,0.08))] blur-2xl" />
            <div className="relative overflow-hidden rounded-[34px] border border-white/80 bg-slate-950 p-4 shadow-[0_40px_120px_-52px_rgba(15,23,42,0.9)]">
              <div className="rounded-[26px] border border-white/10 bg-[linear-gradient(180deg,rgba(15,23,42,0.96),rgba(15,23,42,0.9))] p-5 text-white">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-cyan-300/80">
                      Resumix Workspace includes:
                    </p>
                    <p className="mt-2 text-xl font-semibold tracking-[-0.04em]">
                      One calm workspace for the messy parts of job search
                    </p>
                  </div>

                </div>

                <div className="mt-5 grid gap-4">
                  {[
                    {
                      title: "Resume Creator",
                      body: "Switch templates, edit in real time, and keep preview quality high while content changes.",
                    },
                    {
                      title: "ATS Score Analyzer",
                      body: "Turn a job description into score breakdowns, keyword gaps, and section-level feedback that is easier to act on.",
                    },
                    {
                      title: "Skill Gap Analyzer",
                      body: "Compare your current profile with a target role, see what is already covered, and get project ideas plus practical learning recommendations.",
                    },
                    
                    {
                      title: "Interview Preparation",
                      body: "Generate role-aware prompts and iterate on answers with AI feedback presented like a guided conversation.",
                    },
                  ].map((item, index) => (
                    <div
                      key={item.title}
                      className={`rounded-[24px] border border-white/10 px-4 py-4 ${
                        index === 0
                          ? "bg-white/10"
                          : "bg-[linear-gradient(180deg,rgba(30,41,59,0.8),rgba(15,23,42,0.55))]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold">{item.title}</p>
                        <CheckCircle2 className="size-4 text-cyan-300" />
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-300">{item.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
