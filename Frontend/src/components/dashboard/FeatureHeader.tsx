import type { FC, ReactNode } from "react";

type FeatureMetric = {
  label: string;
  value: string;
  hint?: string;
};

type FeatureHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  metrics?: FeatureMetric[];
  actions?: ReactNode;
};

const FeatureHeader: FC<FeatureHeaderProps> = ({
  eyebrow,
  title,
  description,
  metrics = [],
  actions,
}) => {
  return (
    <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-end">
      <div className="space-y-4">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.34em] text-cyan-700">
          {eyebrow}
        </p>
        <div className="space-y-3">
          <h1 className="max-w-3xl text-4xl font-semibold tracking-[-0.05em] text-slate-950 md:text-5xl">
            {title}
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
            {description}
          </p>
        </div>
      </div>

      {actions && <div className="flex flex-wrap gap-3 xl:justify-end">{actions}</div>}

      {metrics.length > 0 && (
        <div className="xl:col-span-2 grid gap-4 md:grid-cols-3">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-[24px] border border-white/80 bg-white/75 px-5 py-4 shadow-[0_18px_60px_-48px_rgba(15,23,42,0.55)] backdrop-blur"
            >
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                {metric.label}
              </p>
              <p className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950">
                {metric.value}
              </p>
              {metric.hint && (
                <p className="mt-1 text-xs leading-5 text-slate-500">{metric.hint}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default FeatureHeader;
