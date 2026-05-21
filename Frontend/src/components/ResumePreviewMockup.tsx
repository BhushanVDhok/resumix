import { useRef, type FC } from "react";
import { gsap, useGSAP } from "../lib/gsap";
import { FileText } from "lucide-react";

const ResumePreviewMockup: FC = () => {
  const mockupRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (!mockupRef.current) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduceMotion) {
        gsap.set(mockupRef.current, {
          opacity: 1,
          y: 0,
        });
        return;
      }

      // Fade-up entrance animation only
      gsap.from(mockupRef.current, {
        opacity: 0,
        y: 40,
        scale: 0.96,
        duration: 1.1,
        delay: 0.35,
        ease: "power3.out",
      });
    },
    { scope: mockupRef }
  );

  return (
    <div ref={mockupRef} className="relative">
      {/* Glow effect */}
      <div className="absolute -inset-6 rounded-[32px] bg-[linear-gradient(135deg,rgba(34,211,238,0.15),rgba(59,130,246,0.08),rgba(15,23,42,0.04))] blur-3xl" />

      {/* Resume mockup card */}
      <div className="relative overflow-hidden rounded-[28px] border border-white/60 bg-white/95 shadow-[0_32px_100px_-40px_rgba(15,23,42,0.7)] backdrop-blur">
        {/* Header bar */}
        <div className="h-12 bg-gradient-to-r from-cyan-500/80 via-blue-500/80 to-indigo-600/80 flex items-center px-4">
          <FileText className="size-4 text-white" />
          <span className="ml-2 text-xs font-semibold text-white">Resume</span>
        </div>

        {/* Content with scrollable area */}
        <div className="p-5 space-y-3.5 max-h-[600px] overflow-y-auto">
          {/* Name section */}
          <div className="border-b border-slate-200 pb-2.5">
            <h3 className="text-sm font-bold text-slate-950 tracking-tight">
              Alex Johnson
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Senior Product Designer • San Francisco, CA
            </p>
          </div>

          {/* Professional Summary */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Summary
            </p>
            <p className="text-xs text-slate-600 leading-4">
              Innovative designer with 6+ years crafting user-centric digital products
            </p>
          </div>

          {/* Skills */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Skills
            </p>
            <div className="flex flex-wrap gap-1.5">
              {["React", "TypeScript", "UI/UX", "Figma", "Design Systems", "CSS"].map((skill) => (
                <span
                  key={skill}
                  className="text-xs px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 font-medium border border-cyan-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Experience
            </p>
            <div className="space-y-2">
              <div>
                <div className="flex justify-between items-baseline gap-2">
                  <p className="text-xs font-semibold text-slate-900">Senior Designer</p>
                  <p className="text-xs text-slate-400">2020 - Present</p>
                </div>
                <p className="text-xs text-slate-500 font-medium">Tech Corp</p>
                <p className="text-xs text-slate-600 leading-3 mt-0.5">
                  Led product initiatives and designed user-centric solutions for 2M+ users
                </p>
              </div>
              <div>
                <div className="flex justify-between items-baseline gap-2">
                  <p className="text-xs font-semibold text-slate-900">Product Designer</p>
                  <p className="text-xs text-slate-400">2018 - 2020</p>
                </div>
                <p className="text-xs text-slate-500 font-medium">Digital Agency</p>
                <p className="text-xs text-slate-600 leading-3 mt-0.5">
                  Designed and shipped 10+ web and mobile applications
                </p>
              </div>
            </div>
          </div>

          {/* Projects */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Projects
            </p>
            <div className="space-y-2">
              <div>
                <p className="text-xs font-semibold text-slate-900">Design System Platform</p>
                <p className="text-xs text-slate-600 leading-3">
                  Built comprehensive component library used across 50+ products
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900">Mobile App Redesign</p>
                <p className="text-xs text-slate-600 leading-3">
                  Increased user retention by 34% through UX optimization
                </p>
              </div>
            </div>
          </div>

          {/* Education */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Education
            </p>
            <div>
              <div className="flex justify-between items-baseline gap-2">
                <p className="text-xs font-semibold text-slate-900">BS in Human-Computer Interaction</p>
                <p className="text-xs text-slate-400">2018</p>
              </div>
              <p className="text-xs text-slate-500 font-medium">University of Design</p>
            </div>
          </div>

          {/* Certifications */}
          <div className="space-y-1.5 pb-2">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Certifications
            </p>
            <div className="space-y-1">
              <p className="text-xs text-slate-600">
                • Google UX Design Professional Certificate
              </p>
              <p className="text-xs text-slate-600">
                • Interaction Design Specialist
              </p>
            </div>
          </div>

          {/* Footer pulse */}
          <div className="flex gap-1 pt-2 border-t border-slate-100">
            <div className="h-1.5 flex-1 rounded-full bg-cyan-500/40" />
            <div className="h-1.5 flex-1 rounded-full bg-blue-500/40" />
            <div className="h-1.5 flex-1 rounded-full bg-indigo-500/40" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumePreviewMockup;
