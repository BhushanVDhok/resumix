import type { ChangeEvent, FC } from "react";
import { GraduationCap, Plus, Trash2 } from "lucide-react";

type EducationItem = {
  institution: string;
  degree: string;
  field: string;
  graduationDate: string;
  grade: string;
};

type EducationFormProps = {
  data: EducationItem[];
  onChange: (value: EducationItem[]) => void;
};

const createEmptyEducation = (): EducationItem => ({
  institution: "",
  degree: "",
  field: "",
  graduationDate: "",
  grade: "",
});

const EducationForm: FC<EducationFormProps> = ({ data, onChange }) => {
  const items = Array.isArray(data) ? data : [];

  const handleAdd = (): void => {
    onChange([...items, createEmptyEducation()]);
  };

  const handleRemove = (index: number): void => {
    const next = [...items];
    next.splice(index, 1);
    onChange(next);
  };

  const handleChange =
    (index: number, field: keyof EducationItem) =>
    (event: ChangeEvent<HTMLInputElement>): void => {
      const next = [...items];
      next[index] = {
        ...next[index],
        [field]: event.target.value,
      };
      onChange(next);
    };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Education
          </h3>
          <p className="text-sm text-slate-500">
            List your most relevant degrees and certifications.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add education
        </button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-xs text-slate-500">
          <GraduationCap className="size-6 text-slate-400" />
          <p>No education added yet.</p>
          <p>Use &quot;Add education&quot; to get started.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((edu, index) => (
            <div
              key={index}
              className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">
                  Education #{index + 1}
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

              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-slate-700">
                  Institution
                </label>
                <input
                  type="text"
                  value={edu.institution}
                  onChange={handleChange(index, "institution")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  placeholder="University or college name"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    Degree
                  </label>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={handleChange(index, "degree")}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    placeholder="e.g. B.Tech in Computer Science"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    Field of study
                  </label>
                  <input
                    type="text"
                    value={edu.field}
                    onChange={handleChange(index, "field")}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    placeholder="e.g. Computer Science"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    Graduation year
                  </label>
                  <input
                    type="text"
                    value={edu.graduationDate}
                    onChange={handleChange(index, "graduationDate")}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    placeholder="YYYY"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    Grade / CGPA
                  </label>
                  <input
                    type="text"
                    value={edu.grade}
                    onChange={handleChange(index, "grade")}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    placeholder="e.g. 8.4 / 10"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EducationForm;
