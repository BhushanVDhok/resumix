import { useState, type ChangeEvent, type FC } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { useSelector } from "react-redux";
import api from "../configs/api";
import toast from "react-hot-toast";
import type { RootState } from "../app/store";
import { getErrorMessage } from "../lib/errors";

type ProfessionalSummaryFormProps = {
  data: string;
  onChange: (value: string) => void;
};

const ProfessionalSummaryForm: FC<ProfessionalSummaryFormProps> = ({
  data,
  onChange,
}) => {
  const {token} = useSelector((state: RootState) => state.auth)
  const [isGenerating, setIsGenerating] = useState(false)

  const generateSummary = async() => {
    try {
      setIsGenerating(true)
      if (!token) {
        toast.error("Please log in first");
        return;
      }
      const response = await api.post('/api/ai/enhance-pro-sum', { userContent: data }, { headers: { Authorization: `Bearer ${token}` } })
      onChange(response.data.enhancedContent)
      toast.success("Summary enhanced!")
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to enhance summary"))
    }
    finally {
      setIsGenerating(false)
    }
  }
  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>): void => {
    onChange(event.target.value);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Professional summary
          </h3>
          <p className="text-sm text-slate-500">
            Summarize your experience, strengths and what you&apos;re looking
            for next.
          </p>
        </div>
        <button
          disabled={isGenerating}
          onClick={generateSummary}
          type="button"
          className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors"
        >
          {isGenerating ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          {isGenerating ? "Enhancing..." : "AI Enhance"}
        </button>
      </div>
      <div className="flex flex-col gap-2">
        <textarea
          rows={7}
          value={data}
          onChange={handleChange}
          className="border border-slate-300 rounded-lg p-3 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 resize-none"
          placeholder="Write 2–4 lines that highlight your most relevant experience, skills and impact."
        />
        <p className="text-xs text-slate-500">
          Keep it specific and outcome-oriented. You can refine this further
          after you pick a template.
        </p>
      </div>
    </div>
  );
};

export default ProfessionalSummaryForm;

