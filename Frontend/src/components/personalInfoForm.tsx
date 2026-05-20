import type { ChangeEvent, FC } from "react";

type PersonalInfo = {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
};

type PersonalInfoFormProps = {
  data: PersonalInfo;
  onChange: (value: PersonalInfo) => void;
  removeBackground: boolean;
  setRemoveBackground: (value: boolean) => void;
};

const emptyPersonalInfo: PersonalInfo = {
  fullName: "",
  title: "",
  email: "",
  phone: "",
  location: "",
};

const PersonalInfoForm: FC<PersonalInfoFormProps> = ({
  data,
  onChange,
  removeBackground,
  setRemoveBackground,
}) => {
  const safeData: PersonalInfo = {
    ...emptyPersonalInfo,
    ...data,
  };

  const handleChange =
    (field: keyof PersonalInfo) =>
    (event: ChangeEvent<HTMLInputElement>): void => {
      onChange({
        ...safeData,
        [field]: event.target.value,
      });
    };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">
          Personal information
        </h3>
        <p className="text-xs text-slate-500">
          These details appear at the top of your resume.
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-slate-700">
            Full name
          </label>
          <input
            type="text"
            value={safeData.fullName}
            onChange={handleChange("fullName")}
            placeholder="e.g. Aizen Sosuke"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-slate-700">
            Professional title
          </label>
          <input
            type="text"
            value={safeData.title}
            onChange={handleChange("title")}
            placeholder="e.g. Senior Frontend Engineer"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-slate-700">
              Email
            </label>
            <input
              type="email"
              value={safeData.email}
              onChange={handleChange("email")}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-slate-700">
              Phone
            </label>
            <input
              type="tel"
              value={safeData.phone}
              onChange={handleChange("phone")}
              placeholder="+91 98765 43210"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-slate-700">
            Location
          </label>
          <input
            type="text"
            value={safeData.location}
            onChange={handleChange("location")}
            placeholder="City, Country"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-slate-600">
        <input
          type="checkbox"
          checked={removeBackground}
          onChange={(event) => setRemoveBackground(event.target.checked)}
          className="size-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
        />
        Remove colored background behind header section
      </label>
    </div>
  );
};

export default PersonalInfoForm;

