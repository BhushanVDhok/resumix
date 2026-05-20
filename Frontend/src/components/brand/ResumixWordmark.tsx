import type { FC } from "react";
import { useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap, useGSAP } from "../../lib/gsap";

type ResumixWordmarkProps = {
  to?: string;
  compact?: boolean;
  className?: string;
};

const BRAND_NAME = "Resumix";

const ResumixWordmark: FC<ResumixWordmarkProps> = ({
  to = "/",
  compact = false,
  className = "",
}) => {
  const rootRef = useRef<HTMLAnchorElement | null>(null);
  const markRef = useRef<HTMLSpanElement | null>(null);
  const sheenRef = useRef<HTMLSpanElement | null>(null);
  const glowRef = useRef<HTMLSpanElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const echoRef = useRef<HTMLSpanElement | null>(null);
  const cursorRef = useRef<HTMLSpanElement | null>(null);
  const loopRef = useRef<gsap.core.Timeline | null>(null);
  const cursorTweenRef = useRef<gsap.core.Tween | null>(null);
  const brandMark = useMemo(
    () => (
      <span
        ref={markRef}
        className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl border border-white/70 bg-[linear-gradient(135deg,#0f172a,#1d4ed8_58%,#7dd3fc)] shadow-[0_14px_40px_-22px_rgba(14,116,144,0.85)]"
      >
        <span
          ref={glowRef}
          className="absolute inset-0 rounded-2xl bg-cyan-300/40 opacity-0 blur-xl"
        />
        <span className="absolute inset-[1px] rounded-[15px] bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.24),transparent_42%),linear-gradient(135deg,rgba(255,255,255,0.12),transparent_60%)]" />
        <span
          ref={sheenRef}
          className="absolute inset-y-0 left-[-65%] w-1/2 rotate-[18deg] bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.65),transparent)] opacity-0"
        />
        <span className="relative text-base font-semibold tracking-[0.18em] text-white">
          R
        </span>
      </span>
    ),
    []
  );

  const setCharacters = (count: number) => {
    if (textRef.current) {
      textRef.current.textContent = BRAND_NAME.slice(0, count);
    }
    if (echoRef.current) {
      echoRef.current.textContent = BRAND_NAME.slice(0, count);
    }
  };

  const createTypingTween = (from: number, to: number, duration: number) => {
    const state = { count: from };

    return gsap.to(state, {
      count: to,
      duration,
      ease: "none",
      onUpdate: () => setCharacters(Math.round(state.count)),
    });
  };

  const stopHoverLoop = () => {
    loopRef.current?.kill();
    cursorTweenRef.current?.kill();
    loopRef.current = null;
    cursorTweenRef.current = null;

    if (cursorRef.current) {
      gsap.set(cursorRef.current, { opacity: 1 });
    }
    if (rootRef.current) {
      gsap.to(rootRef.current, {
        scale: 1,
        duration: 0.3,
        ease: "power2.out",
      });
    }
    if (markRef.current) {
      gsap.to(markRef.current, {
        rotate: 0,
        y: 0,
        duration: 0.35,
        ease: "power2.out",
      });
    }
    if (glowRef.current) {
      gsap.to(glowRef.current, {
        opacity: 0,
        scale: 1,
        duration: 0.3,
        ease: "power2.out",
      });
    }
    if (echoRef.current) {
      gsap.to(echoRef.current, {
        x: 0,
        y: 0,
        opacity: 0.14,
        filter: "blur(7px)",
        duration: 0.34,
        ease: "power2.out",
      });
    }

    createTypingTween(textRef.current?.textContent?.length ?? BRAND_NAME.length, BRAND_NAME.length, 0.22);
  };

  const startHoverLoop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      return;
    }

    stopHoverLoop();
    setCharacters(0);

    if (rootRef.current) {
      gsap.to(rootRef.current, {
        scale: 1.02,
        duration: 0.35,
        ease: "power2.out",
      });
    }
    if (markRef.current) {
      gsap.to(markRef.current, {
        rotate: -3,
        y: -1,
        duration: 0.35,
        ease: "power2.out",
      });
    }
    if (glowRef.current) {
      gsap.to(glowRef.current, {
        opacity: 0.8,
        scale: 1.14,
        duration: 0.35,
        ease: "power2.out",
      });
    }
    if (sheenRef.current) {
      gsap.fromTo(
        sheenRef.current,
        { xPercent: 0, opacity: 0 },
        {
          xPercent: 240,
          opacity: 0.9,
          duration: 0.8,
          ease: "power2.out",
        }
      );
    }
    if (echoRef.current) {
      gsap.to(echoRef.current, {
        x: 3,
        y: -1,
        opacity: 0.22,
        filter: "blur(9px)",
        duration: 0.35,
        ease: "power2.out",
      });
    }

    if (cursorRef.current) {
      cursorTweenRef.current = gsap.to(cursorRef.current, {
        opacity: 0,
        duration: 0.52,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
      });
    }

    const timeline = gsap.timeline({ repeat: -1 });
    timeline
      .add(createTypingTween(0, BRAND_NAME.length, 0.9))
      .to({}, { duration: 0.24 })
      .add(createTypingTween(BRAND_NAME.length, 0, 0.62))
      .to({}, { duration: 0.18 });

    loopRef.current = timeline;
  };

  useGSAP(
    () => {
      setCharacters(BRAND_NAME.length);
    },
    { scope: rootRef }
  );

  return (
    <Link
      ref={rootRef}
      to={to}
      className={`group inline-flex items-center gap-3 text-slate-950 ${className}`}
      onMouseEnter={startHoverLoop}
      onMouseLeave={stopHoverLoop}
      aria-label="Resumix home"
    >
      {brandMark}
      {!compact && (
        <span className="relative inline-flex items-center text-lg font-semibold tracking-[-0.04em] text-slate-950">
          <span
            ref={echoRef}
            className="pointer-events-none absolute left-0 top-0 text-cyan-500/20 blur-[7px]"
            aria-hidden="true"
          />
          <span ref={textRef} className="relative" />
          <span
            ref={cursorRef}
            className="ml-0.5 inline-block h-5 w-[2px] rounded-full bg-cyan-500 group-hover:animate-cursor-blink"
            aria-hidden="true"
          />
        </span>
      )}
    </Link>
  );
};

export default ResumixWordmark;
