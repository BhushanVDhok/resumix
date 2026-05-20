import type { ChangeEvent, FC } from "react";
import { Plus, Trash2 } from "lucide-react";

type ProjectItem = {
  name: string;
  role: string;
  description: string;
};

type ProjectFormProps = {
  data: ProjectItem[];
  onChange: (value: ProjectItem[]) => void;
};

const createEmptyProject = (): ProjectItem => ({
  name: "",
  role: "",
  description: "",
});

const ProjectForm: FC<ProjectFormProps> = ({ data, onChange }) => {
  const projects = Array.isArray(data) ? data : [];

  const handleAdd = (): void => {
    onChange([...projects, createEmptyProject()]);
  };

  const handleRemove = (index: number): void => {
    const next = [...projects];
    next.splice(index, 1);
    onChange(next);
  };

  const handleChange =
    (index: number, field: keyof ProjectItem) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
      const next = [...projects];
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
            Projects
          </h3>
          <p className="text-sm text-slate-500">
            Showcase impactful projects that support your target role.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add project
        </button>
      </div>

      {projects.length === 0 ? (
        <p className="text-xs text-slate-500">
          Add 1–3 strong projects that demonstrate relevant skills and impact.
        </p>
      ) : (
        <div className="space-y-4">
          {projects.map((project, index) => (
            <div
              key={index}
              className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">
                  Project #{index + 1}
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
                  Project name
                </label>
                <input
                  type="text"
                  value={project.name}
                  onChange={handleChange(index, "name")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  placeholder="e.g. Resumix resume platform"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-slate-700">
                  Your role
                </label>
                <input
                  type="text"
                  value={project.role}
                  onChange={handleChange(index, "role")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  placeholder="e.g. Lead frontend engineer"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={project.description}
                  onChange={handleChange(index, "description")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  placeholder="Focus on outcomes, metrics and technologies used."
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectForm;
