import type { ChangeEvent, FC } from "react";

type SkillFormProps = {
  data: string[];
  onChange: (value: string[]) => void;
};

const SkillForm: FC<SkillFormProps> = ({ data, onChange }) => {
  const skills = Array.isArray(data) ? data : [];

  const handleAdd = (): void => {
    onChange([...skills, ""]);
  };

  const handleRemove = (index: number): void => {
    const next = [...skills];
    next.splice(index, 1);
    onChange(next);
  };

  const handleChange =
    (index: number) =>
    (event: ChangeEvent<HTMLInputElement>): void => {
      const next = [...skills];
      next[index] = event.target.value;
      onChange(next);
    };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold text-slate-900">
          Skills
        </h3>
        <p className="text-sm text-slate-500">
          Add a concise, role‑relevant list of your key skills.
        </p>
      </div>

      <div className="space-y-2">
        {skills.map((skill, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="text"
              value={skill}
              onChange={handleChange(index)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              placeholder="e.g. React, TypeScript, Tailwind"
            />
            <button
              type="button"
              onClick={() => handleRemove(index)}
              className="rounded-full border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-50"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className="inline-flex items-center gap-1 rounded-full border border-dashed border-slate-300 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
      >
        + Add skill
      </button>
    </div>
  );
};

export default SkillForm;
