import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { createLeadSchema } from "@/lib/validations/lead";
import { sendNewLeadNotification } from "@/lib/resend";

export async function GET() {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM leads ORDER BY created_at DESC"
    );

    return NextResponse.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    console.error("Database error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve leads",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate incoming lead data
    const validation = createLeadSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      name,
      email,
      phone,
      company,
      message,
    } = validation.data;

    // Save lead in database
    const [result] = await pool.execute(
      `INSERT INTO leads
       (name, email, phone, company, message)
       VALUES (?, ?, ?, ?, ?)`,
      [
        name,
        email,
        phone || null,
        company || null,
        message || null,
      ]
    );

    const leadId = (result as { insertId: number }).insertId;

    const lead = {
      id: leadId,
      name,
      email,
      phone: phone || null,
      company: company || null,
      message: message || null,
    };

    // Send notification email
    let emailStatus: "Success" | "Failed" = "Success";
    let emailMessage = "Notification email sent successfully";

    try {
      await sendNewLeadNotification(lead);
    } catch (emailError) {
      emailStatus = "Failed";
      emailMessage =
        emailError instanceof Error
          ? emailError.message
          : "Unknown email error";

      console.error("Resend notification failed:", emailError);
    }

    // Log email integration result
    await pool.execute(
      `INSERT INTO integration_logs
       (service, action, status, response_message, lead_id)
       VALUES (?, ?, ?, ?, ?)`,
      [
        "Resend",
        "New lead notification",
        emailStatus,
        emailMessage,
        leadId,
      ]
    );

    return NextResponse.json(
      {
        success: true,
        message: "Lead created successfully",
        data: lead,
        notification: {
          status: emailStatus,
          message: emailMessage,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Lead creation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create lead",
      },
      { status: 500 }
    );
  }
}
