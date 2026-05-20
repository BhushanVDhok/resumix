import { useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";

type UseSectionRevealOptions = {
  selector?: string;
  y?: number;
  stagger?: number;
};

export const useSectionReveal = <T extends HTMLElement>({
  selector = "[data-reveal]",
  y = 28,
  stagger = 0.08,
}: UseSectionRevealOptions = {}) => {
  const ref = useRef<T | null>(null);

  useGSAP(
    () => {
      if (!ref.current) {
        return;
      }

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const elements = gsap.utils.toArray<HTMLElement>(selector, ref.current);
      const animations: gsap.core.Tween[] = [];

      if (elements.length === 0) {
        return;
      }

      if (reduceMotion) {
        gsap.set(elements, { clearProps: "all", opacity: 1, y: 0 });
        return;
      }

      gsap.set(elements, { opacity: 0, y });

      elements.forEach((element, index) => {
        const animation = gsap.to(element, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          delay: index * stagger,
          scrollTrigger: {
            trigger: element,
            start: "top 86%",
            once: true,
          },
        });

        animations.push(animation);
      });

      return () => {
        animations.forEach((animation) => {
          animation.scrollTrigger?.kill();
          animation.kill();
        });
      };
    },
    { scope: ref }
  );

  return ref;
};
