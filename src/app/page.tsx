
"use client";

import { useEffect, useState, useCallback } from "react";
import StatsCard from "@/components/dashboard/stats-card";
import RecentLeads, {
  type Lead,
} from "@/components/dashboard/recent-leads";
import Button from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import LeadForm from "@/components/dashboard/lead-form";
import LeadDetails from "@/components/dashboard/lead-details";

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [notification, setNotification] = useState("");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchLeads = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/leads");

      if (!response.ok) {
        throw new Error("Could not load leads.");
      }

      const result = await response.json();

      if (!result.success || !Array.isArray(result.data)) {
        throw new Error("Invalid response from leads API.");
      }

      setLeads(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  async function handleLeadCreated() {
    setIsAddModalOpen(false);
    setNotification("Lead created successfully!");

    await fetchLeads();

    setTimeout(() => {
      setNotification("");
    }, 4000);
  }

  function handleSelectLead(lead: Lead) {
    setSelectedLead(lead);
    setIsDetailsOpen(true);
  }

  async function handleLeadUpdated() {
    setIsEditModalOpen(false);
    setIsDetailsOpen(false);
    setSelectedLead(null);
    setNotification("Lead updated successfully!");

    await fetchLeads();

    setTimeout(() => {
      setNotification("");
    }, 4000);
  }

  function handleDeleteRequest(lead: Lead) {
    setLeadToDelete(lead);
    setIsDetailsOpen(false);
    setIsDeleteModalOpen(true);
    setDeleteError("");
  }

  async function handleDeleteLead() {
    if (!leadToDelete) return;

    setDeleting(true);
    setDeleteError("");

    try {
      const response = await fetch(
        `/api/leads/${leadToDelete.id}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete lead.");
      }

      setIsDeleteModalOpen(false);
      setIsDetailsOpen(false);
      setSelectedLead(null);
      setLeadToDelete(null);
      setNotification("Lead deleted successfully!");

      await fetchLeads();

      setTimeout(() => {
        setNotification("");
      }, 4000);
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setDeleting(false);
    }
  }

  const newLeads = leads.filter(
    (lead) => lead.status === "New"
  ).length;

  const qualifiedLeads = leads.filter(
    (lead) => lead.status === "Qualified"
  ).length;

  const closedLeads = leads.filter(
    (lead) => lead.status === "Closed"
  ).length;

  const stats = [
    {
      title: "Total Leads",
      value: leads.length,
      description: "All leads in your database",
      icon: "◉",
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "New Leads",
      value: newLeads,
      description: "Awaiting initial contact",
      icon: "✦",
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Qualified Leads",
      value: qualifiedLeads,
      description: "Potential customers",
      icon: "✓",
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Closed Leads",
      value: closedLeads,
      description: "Successfully closed or completed",
      icon: "▣",
      color: "bg-slate-100 text-slate-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">

      {/* Sidebar */}
      <aside className="w-full border-b border-slate-200 bg-white px-6 py-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
            L
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight">
              LeadFlow
            </h1>
            <p className="text-xs text-slate-500">
              AI Lead Management
            </p>
          </div>
        </div>

        <nav className="mt-8 flex gap-2 md:flex-col">
          <a
            href="/"
            className="flex items-center gap-3 rounded-lg bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700"
          >
            <span>▦</span> Dashboard
          </a>

          <a
            href="#recent-leads"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            <span>♧</span> Leads
          </a>
        </nav>

        <div className="mt-10 hidden rounded-xl bg-slate-50 p-4 md:block">
          <p className="text-sm font-semibold">
            AI-powered insights
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Understand your leads and discover the next best action.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10">

        {/* Header */}
        <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Overview
            </p>

            <h2 className="mt-1 text-2xl font-bold tracking-tight">
              Dashboard
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Track and manage your sales leads in one place.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Button onClick={() => setIsAddModalOpen(true)}>
              + Add New Lead
            </Button>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                A
              </div>

              <div>
                <p className="text-sm font-semibold">Administrator</p>
                <p className="text-xs text-slate-500">Workspace</p>
              </div>
            </div>
          </div>
        </header>

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatsCard
              key={stat.title}
              title={stat.title}
              value={loading ? 0 : stat.value}
              description={stat.description}
              icon={stat.icon}
              color={stat.color}
            />
          ))}
        </section>

        {/* Loading / Error */}
        {loading && (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading dashboard data...
          </div>
        )}

        {!loading && error && (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Recent Leads */}
        {!loading && !error && (
          <section id="recent-leads" className="mt-8">
            <RecentLeads
              leads={leads.slice(0, 8)}
              onSelectLead={handleSelectLead}
            />
          </section>
        )}

        <p className="mt-6 text-center text-xs text-slate-400">
          LeadFlow · AI-powered lead management
        </p>

        {notification && (
          <div
            role="status"
            className="fixed bottom-5 right-5 z-50 rounded-lg bg-green-600 px-5 py-3 text-sm font-medium text-white shadow-lg"
          >
            {notification}
          </div>
        )}

        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Add New Lead"
          description="Enter the details of your new sales lead."
        >
          <LeadForm
            onSuccess={handleLeadCreated}
            onCancel={() => setIsAddModalOpen(false)}
          />
        </Modal>

        <Modal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedLead(null);
          }}
          title="Edit Lead"
          description="Update the information for this lead."
        >
          <LeadForm
            lead={selectedLead}
            onSuccess={handleLeadUpdated}
            onCancel={() => {
              setIsEditModalOpen(false);
              setSelectedLead(null);
            }}
          />
        </Modal>

        <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            if (deleting) return;

            setIsDeleteModalOpen(false);
            setLeadToDelete(null);
            setDeleteError("");
          }}
          title="Delete Lead"
          description="This action cannot be undone."
        >
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Are you sure you want to delete{" "}
              <strong>{leadToDelete?.name}</strong>?
              All associated AI analyses will also be deleted.
            </p>

            {deleteError && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {deleteError}
              </div>
            )}

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <Button
                variant="secondary"
                disabled={deleting}
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setLeadToDelete(null);
                  setDeleteError("");
                }}
              >
                Cancel
              </Button>

              <Button
                variant="danger"
                disabled={deleting}
                onClick={handleDeleteLead}
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </Button>
            </div>
          </div>
        </Modal>

        <LeadDetails
          lead={selectedLead}
          isOpen={isDetailsOpen}
          onClose={() => {
            setIsDetailsOpen(false);
            setSelectedLead(null);
          }}
          onEdit={(lead) => {
            setSelectedLead(lead);
            setIsDetailsOpen(false);
            setIsEditModalOpen(true);
          }}
          onDelete={handleDeleteRequest}
        />
      </main>
    </div>
  );
}
