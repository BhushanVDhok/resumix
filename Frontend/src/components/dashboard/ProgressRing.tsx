import type { FC } from "react";
import { useRef } from "react";
import { gsap, useGSAP } from "../../lib/gsap";

type ProgressRingProps = {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  tone?: "cyan" | "emerald" | "amber" | "rose";
};

const toneMap: Record<NonNullable<ProgressRingProps["tone"]>, string> = {
  cyan: "#0891b2",
  emerald: "#059669",
  amber: "#d97706",
  rose: "#e11d48",
};

const ProgressRing: FC<ProgressRingProps> = ({
  value,
  size = 168,
  strokeWidth = 12,
  label,
  tone = "cyan",
}) => {
  const circleRef = useRef<SVGCircleElement | null>(null);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const boundedValue = Math.max(0, Math.min(100, value));
  const offset = circumference - (boundedValue / 100) * circumference;

  useGSAP(() => {
    if (!circleRef.current) {
      return;
    }

    gsap.fromTo(
      circleRef.current,
      { strokeDashoffset: circumference },
      {
        strokeDashoffset: offset,
        duration: 1.1,
        ease: "power3.out",
      }
    );
  }, [offset]);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(148, 163, 184, 0.18)"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          ref={circleRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={toneMap[tone]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-semibold tracking-[-0.05em] text-slate-950">
          {boundedValue}
        </span>
        <span className="text-[0.72rem] uppercase tracking-[0.28em] text-slate-500">
          {label ?? "Score"}
        </span>
      </div>
    </div>
  );
};

export default ProgressRing;
