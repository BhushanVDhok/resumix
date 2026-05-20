import type { FC } from "react";
import { useRef } from "react";
import ClassicTemplate from "./templates/ClassicTemplate";
import MinimalImageTemplate from "./templates/MinimalImageTemplate";
import MinimalTemplate from "./templates/MinimalTemplate";
import ModernTemplate from "./templates/ModernTemplate";
import { gsap, useGSAP } from "../lib/gsap";

type ResumePreviewProps = {
  data: object;
  template: string;
  accentColor: string;
  classes?: string;
};

const ResumePreview: FC<ResumePreviewProps> = ({
  data,
  template,
  accentColor,
  classes = "",
}) => {
  const previewRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (!previewRef.current) {
        return;
      }

      gsap.fromTo(
        previewRef.current,
        { opacity: 0.45, y: 18, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "power3.out" }
      );
    },
    { dependencies: [template, accentColor] }
  );

  const renderResumeTemplate = () => {
    switch (template) {
      case "modern":
        return <ModernTemplate data={data} accentColor={accentColor} />;
      case "minimal":
        return <MinimalTemplate data={data} accentColor={accentColor} />;
      case "minimal-image":
        return <MinimalImageTemplate data={data} accentColor={accentColor} />;
      default:
        return <ClassicTemplate data={data} accentColor={accentColor} />;
    }
  };

  return (
    <div className="w-full rounded-[24px] bg-white">
      <div
        ref={previewRef}
        id="resume-preview"
        className={`rounded-[24px] border border-slate-200 bg-white p-4 shadow-[0_24px_70px_-50px_rgba(15,23,42,0.4)] print:border-none print:shadow-none ${classes}`}
      >
        {renderResumeTemplate()}
      </div>
      <style>
        {`
          @page {
            size: letter;
            margin: 20mm;
          }
          @media print {
            html,
            body {
              width: 210mm;
              height: 297mm;
              overflow: hidden;
            }
            body * {
              visibility: hidden;
            }
            #resume-preview,
            #resume-preview * {
              visibility: visible;
            }
            #resume-preview {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              height: auto;
              margin: 0;
              padding: 0;
              box-shadow: none !important;
              border: none !important;
            }
          }
        `}
      </style>
    </div>
  );
};

export default ResumePreview;
