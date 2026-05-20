import { Check, Layout } from "lucide-react";
import { useState, type FC } from "react";

type TemplateId = "classic" | "modern" | "minimal-image" | "minimal";

type TemplateSelectorProps = {
  selectedTemplate: string;
  onTemplateChange: (templateId: TemplateId) => void;
};

const templates: Array<{
  id: TemplateId;
  name: string;
  preview: string;
}> = [
  {
    id: "classic",
    name: "Classic",
    preview:
      "A clean and traditional layout with a focus on readability and organization.",
  },
  {
    id: "modern",
    name: "Modern",
    preview:
      "A sleek and contemporary design with bold typography and creative use of color.",
  },
  {
    id: "minimal-image",
    name: "Minimal Image",
    preview:
      "A minimalist design that incorporates a profile image for a personal touch.",
  },
  {
    id: "minimal",
    name: "Minimal",
    preview:
      "A simple and elegant layout that emphasizes content with ample white space.",
  },
];

const TemplateSelector: FC<TemplateSelectorProps> = ({
  selectedTemplate,
  onTemplateChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
      >
        <Layout className="size-4" />
        {templates.find((template) => template.id === selectedTemplate)?.name ||
          "Select Template"}
      </button>
      {isOpen && (
        <div className="absolute right-0 z-10 mt-3 w-80 rounded-[26px] border border-white/80 bg-white/95 p-2 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.45)] backdrop-blur">
          {templates.map((template) => (
            <button
              key={template.id}
              type="button"
              className="w-full rounded-[20px] p-3 text-left transition hover:bg-slate-50"
              onClick={() => {
                onTemplateChange(template.id);
                setIsOpen(false);
              }}
            >
              <div className="mb-1 flex items-center gap-2">
                {selectedTemplate === template.id && (
                  <span className="inline-flex items-center justify-center rounded-full bg-slate-950 p-0.5 text-white">
                    <Check className="w-3 h-3" />
                  </span>
                )}
                <h4 className="font-semibold text-slate-950">{template.name}</h4>
              </div>
              <p className="text-xs leading-5 text-slate-500">{template.preview}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default TemplateSelector;
