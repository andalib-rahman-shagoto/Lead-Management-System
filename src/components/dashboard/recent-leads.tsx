export type Lead = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  message: string | null;
  status: "New" | "Contacted" | "Qualified" | "Closed";
  created_at: string;
  updated_at: string;
};

type RecentLeadsProps = {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
};

const statusStyles: Record<Lead["status"], string> = {
  New: "bg-blue-100 text-blue-700",
  Contacted: "bg-amber-100 text-amber-700",
  Qualified: "bg-green-100 text-green-700",
  Closed: "bg-slate-100 text-slate-700",
};

export default function RecentLeads({
  leads,
  onSelectLead,
}: RecentLeadsProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 p-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Recent Leads
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your latest incoming leads
          </p>
        </div>

        <span className="text-sm text-slate-500">
          {leads.length} shown
        </span>
      </div>

      {leads.length === 0 ? (
        <div className="p-10 text-center">
          <p className="font-medium text-slate-700">
            No leads found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            New leads will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">Lead</th>
                <th className="px-5 py-3 font-medium">Company</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => onSelectLead(lead)}
                      className="text-left cursor-pointer"
                    >
                      <p className="font-medium text-indigo-700 hover:underline">
                        {lead.name}
                      </p>
                      <p className="text-slate-500">
                        {lead.email}
                      </p>
                    </button>
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {lead.company || "—"}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[lead.status]}`}
                    >
                      {lead.status}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                    {lead.created_at
                      ? new Date(lead.created_at).toLocaleDateString()
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
