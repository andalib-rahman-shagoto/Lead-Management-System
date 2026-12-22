
import { Resend } from "resend";
import { env } from "@/lib/env";

const resend = new Resend(env.RESEND_API_KEY);

export async function sendNewLeadNotification(lead: {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  message?: string | null;
}) {
  const { data, error } = await resend.emails.send({
    from: env.RESEND_FROM_EMAIL!,
    to: [env.NOTIFICATION_EMAIL!],
    subject: `New Lead Received: ${lead.name}`,
    html: `
      <h2>New Lead Notification</h2>
      <p>A new lead has been submitted.</p>

      <h3>Lead Details</h3>
      <p><strong>Lead ID:</strong> ${lead.id}</p>
      <p><strong>Name:</strong> ${lead.name}</p>
      <p><strong>Email:</strong> ${lead.email}</p>
      <p><strong>Phone:</strong> ${lead.phone || "Not provided"}</p>
      <p><strong>Company:</strong> ${lead.company || "Not provided"}</p>
      <p><strong>Message:</strong> ${lead.message || "Not provided"}</p>
    `,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
