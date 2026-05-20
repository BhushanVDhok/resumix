import type { ChangeEvent, FC } from "react";

type CertificationItem = {
  name: string;
  issuer: string;
  year: string;
};

type CertificationFormProps = {
  data: CertificationItem[];
  onChange: (value: CertificationItem[]) => void;
};

const createEmptyCertification = (): CertificationItem => ({
  name: "",
  issuer: "",
  year: "",
});

const CertificationForm: FC<CertificationFormProps> = ({ data, onChange }) => {
  const items = Array.isArray(data) ? data : [];

  const handleAdd = (): void => {
    onChange([...items, createEmptyCertification()]);
  };

  const handleRemove = (index: number): void => {
    const next = [...items];
    next.splice(index, 1);
    onChange(next);
  };

  const handleChange =
    (index: number, field: keyof CertificationItem) =>
    (event: ChangeEvent<HTMLInputElement>): void => {
      const next = [...items];
      next[index] = {
        ...next[index],
        [field]: event.target.value,
      };
      onChange(next);
    };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold text-slate-900">
          Certifications
        </h3>
        <p className="text-sm text-slate-500">
          Highlight relevant certifications that support your profile.
        </p>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-slate-500">
          Optional but useful for cloud, security or specialist roles.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((cert, index) => (
            <div
              key={index}
              className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-sm sm:grid-cols-3"
            >
              <input
                type="text"
                value={cert.name}
                onChange={handleChange(index, "name")}
                placeholder="Certification name"
                className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <input
                type="text"
                value={cert.issuer}
                onChange={handleChange(index, "issuer")}
                placeholder="Issuer (e.g. AWS, Meta)"
                className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={cert.year}
                  onChange={handleChange(index, "year")}
                  placeholder="Year"
                  className="flex-1 rounded-lg border border-slate-300 px-2 py-1.5 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  className="rounded-full border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={handleAdd}
        className="inline-flex items-center gap-1 rounded-full border border-dashed border-slate-300 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
      >
        + Add certification
      </button>
    </div>
  );
};

export default CertificationForm;
