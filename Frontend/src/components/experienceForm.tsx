import { useState, type ChangeEvent, type FC } from "react";
import { Briefcase, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import type { RootState } from "../app/store";
import api from "../configs/api";

type ExperienceItem = {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
  isCurrent: boolean;
};

type ExperienceFormProps = {
  data: ExperienceItem[];
  onChange: (value: ExperienceItem[]) => void;
};

const createEmptyExperience = (): ExperienceItem => ({
  company: "",
  position: "",
  startDate: "",
  endDate: "",
  description: "",
  isCurrent: false,
});

const ExperienceForm: FC<ExperienceFormProps> = ({ data, onChange }) => {
  const { token } = useSelector((state: RootState) => state.auth);
  const [generatingIndex, setGeneratingIndex] = useState(-1);
  const experiences = Array.isArray(data) ? data : [];

  const handleAdd = (): void => {
    onChange([...experiences, createEmptyExperience()]);
  };

  const handleRemove = (index: number): void => {
    const next = [...experiences];
    next.splice(index, 1);
    onChange(next);
  };

  const handleChange =
    (index: number, field: keyof ExperienceItem) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
      const next = [...experiences];
      next[index] = {
        ...next[index],
        [field]:
          field === "isCurrent" && "checked" in event.target
            ? (event.target as HTMLInputElement).checked
            : event.target.value,
      } as ExperienceItem;
      onChange(next);
    };

  const updateExperience = (
    index: number,
    field: keyof ExperienceItem,
    value: ExperienceItem[keyof ExperienceItem]
  ): void => {
    const next = [...experiences];
    next[index] = {
      ...next[index],
      [field]: value,
    } as ExperienceItem;
    onChange(next);
  };

  const generateDescription = async (index: number): Promise<void> => {
    const experience = experiences[index];
    if (!experience) return;

    if (!token) {
      toast.error("Please log in to use AI enhancement");
      return;
    }

    if (!experience.position.trim() || !experience.company.trim()) {
      toast.error("Add company and position before enhancing");
      return;
    }

    setGeneratingIndex(index);
    const prompt = `Enhance this job description: ${experience.description}. Role: ${experience.position}. Company: ${experience.company}.`;

    try {
      const { data: response } = await api.post(
        "/api/ai/enhance-job-desc",
        { userContent: prompt },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      updateExperience(index, "description", response.enhancedContent || "");
      toast.success("Description enhanced");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to enhance description";
      toast.error(message);
    } finally {
      setGeneratingIndex(-1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Experience
          </h3>
          <p className="text-sm text-slate-500">
            Add your most relevant roles, starting from the latest.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add experience
        </button>
      </div>

      {experiences.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-xs text-slate-500">
          <Briefcase className="size-6 text-slate-400" />
          <p>No experience added yet.</p>
          <p>Use &quot;Add experience&quot; to start filling this section.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {experiences.map((exp, index) => (
            <div
              key={index}
              className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">
                  Experience #{index + 1}
                </p>
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700"
                >
                  <Trash2 className="size-3.5" />
                  Remove
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    Company
                  </label>
                  <input
                    type="text"
                    value={exp.company}
                    onChange={handleChange(index, "company")}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    placeholder="Company name"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    Position
                  </label>
                  <input
                    type="text"
                    value={exp.position}
                    onChange={handleChange(index, "position")}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    placeholder="Job title"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    Start date
                  </label>
                  <input
                    type="text"
                    value={exp.startDate}
                    onChange={handleChange(index, "startDate")}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    placeholder="MM/YYYY"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    End date
                  </label>
                  <input
                    type="text"
                    value={exp.endDate}
                    onChange={handleChange(index, "endDate")}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    placeholder="MM/YYYY or Present"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={exp.description}
                  onChange={handleChange(index, "description")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  placeholder="Highlight your key responsibilities and impact."
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={exp.isCurrent}
                  onChange={handleChange(index, "isCurrent")}
                  className="size-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Currently working here
              </label>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Job Description
                  </label>
                  <button
                    type="button"
                    onClick={() => generateDescription(index)}
                    disabled={
                      generatingIndex === index ||
                      !exp.position.trim() ||
                      !exp.company.trim()
                    }
                    className="flex items-center gap-1 px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded hover:bg-purple-200 transition-colors disabled:opacity-50"
                  >
                   {generatingIndex === index ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                   ) : (
                    <Sparkles className="w-3 h-3" />
                   )}
                    Enhance with AI
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExperienceForm;

