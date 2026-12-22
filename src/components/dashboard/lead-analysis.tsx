
"use client";

type LeadAnalysisData = {
  id: number;
  lead_id: number;
  classification: "Hot" | "Warm" | "Cold";
  summary: string;
  recommended_action: string;
  created_at: string;
};

type LeadAnalysisProps = {
  analysis: LeadAnalysisData | null;
  loading: boolean;
  error: string;
  onAnalyze: () => void;
};

const classificationStyles = {
  Hot: "bg-red-100 text-red-700",
  Warm: "bg-amber-100 text-amber-700",
  Cold: "bg-blue-100 text-blue-700",
};

export default function LeadAnalysis({
  analysis,
  loading,
  error,
  onAnalyze,
}: LeadAnalysisProps) {
  return (
    <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h4 className="font-semibold text-slate-900">
            AI Lead Insights
          </h4>
          <p className="mt-1 text-xs text-slate-500">
            Powered by Google Gemini
          </p>
        </div>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={loading}
          className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? "Analyzing..."
            : analysis
              ? "Analyze Again"
              : "Analyze with AI"}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && (
        <p className="mt-4 text-sm text-indigo-700">
          Gemini is analyzing this lead. Please wait...
        </p>
      )}

      {!analysis && !loading && !error && (
        <p className="mt-4 text-sm text-slate-500">
          No AI analysis available yet. Click the button to analyze this lead.
        </p>
      )}

      {analysis && !loading && (
        <div className="mt-5 space-y-4">
          <div>
            <p className="mb-2 text-xs font-medium text-slate-500">
              Lead Classification
            </p>

            <span
              className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${classificationStyles[analysis.classification]}`}
            >
              {analysis.classification} Lead
            </span>
          </div>

          <div>
            <h5 className="text-sm font-semibold text-slate-800">
              AI Summary
            </h5>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {analysis.summary}
            </p>
          </div>

          <div className="rounded-lg border border-indigo-100 bg-white p-3">
            <h5 className="text-sm font-semibold text-indigo-800">
              Recommended Next Action
            </h5>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {analysis.recommended_action}
            </p>
          </div>

          <p className="text-xs text-slate-400">
            Last analyzed:{" "}
            {new Date(analysis.created_at).toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
}
