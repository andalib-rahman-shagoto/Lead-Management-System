
"use client";

import type { Lead } from "@/components/dashboard/recent-leads";
import Modal from "@/components/ui/modal";
import Button from "@/components/ui/button";
import { useEffect, useState } from "react";
import LeadAnalysis from "@/components/dashboard/lead-analysis";

type LeadDetailsProps = {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
};

type LeadAnalysisData = {
  id: number;
  lead_id: number;
  classification: "Hot" | "Warm" | "Cold";
  summary: string;
  recommended_action: string;
  created_at: string;
};

const statusStyles: Record<Lead["status"], string> = {
  New: "bg-blue-100 text-blue-700",
  Contacted: "bg-amber-100 text-amber-700",
  Qualified: "bg-green-100 text-green-700",
  Closed: "bg-slate-100 text-slate-700",
};

export default function LeadDetails({
  lead,
  isOpen,
  onClose,
  onEdit,
  onDelete,
}: LeadDetailsProps) {
  const [analysis, setAnalysis] = useState<LeadAnalysisData | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  
  // Load the latest saved AI analysis when the modal opens.
  useEffect(() => {
    if (!lead || !isOpen) return;

    const leadId = lead.id;
    let cancelled = false;

    async function fetchLatestAnalysis() {
      setAnalysis(null);
      setAnalysisError("");
      setLoadingAnalysis(true);

      try {
        const response = await fetch(
          `/api/leads/${leadId}/analysis`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load saved analysis."
          );
        }

        if (!cancelled) {
          setAnalysis(result.data);
        }
      } catch (error) {
        if (!cancelled) {
          setAnalysisError(
            error instanceof Error
              ? error.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingAnalysis(false);
        }
      }
    }

    fetchLatestAnalysis();

    return () => {
      cancelled = true;
    };
  }, [lead?.id, isOpen]);

  async function handleAnalyze() {
    if (!lead) return;

    setAnalyzing(true);
    setAnalysisError("");

    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          leadId: lead.id,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to analyze lead."
        );
      }

      setAnalysis(result.data);
    } catch (error) {
      setAnalysisError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  if (!lead) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Lead Details"
      description={`Lead #${lead.id}`}
    >
      <div className="space-y-5">

        {/* Lead Name and Status */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              {lead.name}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {lead.company || "No company provided"}
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[lead.status]}`}
          >
            {lead.status}
          </span>
        </div>

        {/* Contact Information */}
        <div className="rounded-xl bg-slate-50 p-4">
          <h4 className="mb-3 text-sm font-semibold text-slate-800">
            Contact Information
          </h4>

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-slate-500">Email</p>
              <p className="mt-1 font-medium text-slate-800">
                {lead.email}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Phone</p>
              <p className="mt-1 font-medium text-slate-800">
                {lead.phone || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Company</p>
              <p className="mt-1 font-medium text-slate-800">
                {lead.company || "Not provided"}
              </p>
            </div>
          </div>
        </div>

        {/* Message */}
        <div>
          <h4 className="mb-2 text-sm font-semibold text-slate-800">
            Lead Message
          </h4>

          <div className="rounded-xl border border-slate-200 p-4 text-sm leading-6 text-slate-600">
            {lead.message || "No message provided."}
          </div>
        </div>

        {/* AI Analysis */}
        <LeadAnalysis
          analysis={analysis}
          loading={analyzing || loadingAnalysis}
          error={analysisError}
          onAnalyze={handleAnalyze}
        />

        {/* Date */}
        <div>
          <p className="text-xs text-slate-500">Date Added</p>
          <p className="mt-1 text-sm font-medium text-slate-800">
            {lead.created_at
              ? new Date(lead.created_at).toLocaleString()
              : "Not available"}
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <Button variant="danger" onClick={() => onDelete(lead)}>
            Delete
          </Button>

          <Button onClick={() => onEdit(lead)}>
            Edit Lead
          </Button>
        </div>
      </div>
    </Modal>
  );
}
