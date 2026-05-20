import type { FC } from "react";
import { useState } from "react";
import { Check, Palette } from "lucide-react";

type ColorPickerProps = {
  selectedColor: string;
  onColorChange: (value: string) => void;
};

const COLORS: { name: string; value: string }[] = [
  { name: "Black", value: "#000000" },
  { name: "Dark Gray", value: "#1F2937" },
  { name: "Gray", value: "#4B5563" },
  { name: "Light Gray", value: "#9CA3AF" },
  { name: "Lightest Gray", value: "#E5E7EB" },
  { name: "Blue", value: "#3B82F6" },
  { name: "Dark Blue", value: "#2563EB" },
  { name: "Red", value: "#EF4444" },
  { name: "Dark Red", value: "#B91C1C" },
  { name: "Green", value: "#10B981" },
  { name: "Dark Green", value: "#047857" },
  { name: "Purple", value: "#8B5CF6" },
  { name: "Dark Purple", value: "#6D28D9" },
  { name: "Pink", value: "#EC4899" },
  { name: "Dark Pink", value: "#DB2777" },
  { name: "Yellow", value: "#F59E0B" },
  { name: "Indigo", value: "#4F46E5" },
  { name: "Dark Indigo", value: "#4338CA" },
  { name: "Teal", value: "#14B8A6" },
  { name: "Dark Teal", value: "#0F766E" },
];

const ColorPicker: FC<ColorPickerProps> = ({
  selectedColor,
  onColorChange,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const current =
    COLORS.find((color) => color.value === selectedColor)?.name ??
    "Select color";

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
      >
        <Palette className="h-4 w-4" />
        <span className="max-sm:hidden">Accent</span>
        <span className="truncate max-w-[6rem]">{current}</span>
      </button>
      {isOpen && (
        <div className="absolute right-0 z-10 mt-3 w-56 rounded-[26px] border border-white/80 bg-white/95 p-2 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.45)] backdrop-blur">
          {COLORS.map((color) => (
            <button
              key={color.value}
              type="button"
              onClick={() => {
                onColorChange(color.value);
                setIsOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-[18px] px-3 py-2 text-sm transition hover:bg-slate-50"
            >
              <span
                className="h-3.5 w-3.5 rounded-full border border-slate-200"
                style={{ backgroundColor: color.value }}
              />
              <span className="text-slate-700">
                {color.name}
              </span>
              {selectedColor === color.value && (
                <span className="ml-auto text-indigo-600">
                  <Check className="h-3 w-3" />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ColorPicker;
