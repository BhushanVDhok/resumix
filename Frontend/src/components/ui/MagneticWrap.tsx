import type { FC, ReactNode } from "react";
import { useRef } from "react";
import { gsap } from "../../lib/gsap";

type MagneticWrapProps = {
  children: ReactNode;
  className?: string;
  strength?: number;
};

const MagneticWrap: FC<MagneticWrapProps> = ({
  children,
  className = "",
  strength = 0.32,
}) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!outerRef.current || !innerRef.current) {
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      return;
    }

    const bounds = outerRef.current.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;

    gsap.to(innerRef.current, {
      x: x * strength,
      y: y * strength,
      duration: 0.35,
      ease: "power3.out",
    });
  };

  const resetPosition = () => {
    if (!innerRef.current) {
      return;
    }

    gsap.to(innerRef.current, {
      x: 0,
      y: 0,
      duration: 0.45,
      ease: "elastic.out(1, 0.4)",
    });
  };

  return (
    <div
      ref={outerRef}
      className={`inline-flex ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPosition}
    >
      <div ref={innerRef} className="inline-flex">
        {children}
      </div>
    </div>
  );
};

export default MagneticWrap;
