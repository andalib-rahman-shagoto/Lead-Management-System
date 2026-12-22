
import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { updateLeadSchema } from "@/lib/validations/lead";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    // Validate ID
    const leadId = Number(id);

    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid lead ID",
        },
        { status: 400 }
      );
    }

    // Find lead
    const [rows] = await pool.execute(
      "SELECT * FROM leads WHERE id = ?",
      [leadId]
    );

    const leads = rows as Record<string, unknown>[];

    // Check if lead exists
    if (leads.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Lead not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: leads[0],
    });

  } catch (error) {
    console.error("GET single lead error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve lead",
      },
      { status: 500 }
    );
  }
}


export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { id } = await params;
    const leadId = Number(id);

    // Validate ID
    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid lead ID",
        },
        { status: 400 }
      );
    }

    const body = await request.json();

    // Validate request body using Zod
    const validation = updateLeadSchema.safeParse(body);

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
      status,
    } = validation.data;

    // Check whether lead exists
    const [existingRows] = await pool.execute(
      "SELECT id FROM leads WHERE id = ?",
      [leadId]
    );

    const existingLeads = existingRows as { id: number }[];

    if (existingLeads.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Lead not found",
        },
        { status: 404 }
      );
    }

    // Build update query using only supplied fields
    const updates: string[] = [];
    const values: (string | null)[] = [];

    if (name !== undefined) {
      updates.push("name = ?");
      values.push(name);
    }

    if (email !== undefined) {
      updates.push("email = ?");
      values.push(email);
    }

    if (phone !== undefined) {
      updates.push("phone = ?");
      values.push(phone || null);
    }

    if (company !== undefined) {
      updates.push("company = ?");
      values.push(company || null);
    }

    if (message !== undefined) {
      updates.push("message = ?");
      values.push(message || null);
    }

    if (status !== undefined) {
      updates.push("status = ?");
      values.push(status);
    }

    // Execute update
    await pool.execute(
      `UPDATE leads SET ${updates.join(", ")} WHERE id = ?`,
      [...values, leadId]
    );

    // Retrieve updated lead
    const [updatedRows] = await pool.execute(
      "SELECT * FROM leads WHERE id = ?",
      [leadId]
    );

    const updatedLeads = updatedRows as Record<string, unknown>[];

    return NextResponse.json({
      success: true,
      message: "Lead updated successfully",
      data: updatedLeads[0],
    });

  } catch (error) {
    console.error("PATCH lead error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update lead",
      },
      { status: 500 }
    );
  }
}


export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { id } = await params;
    const leadId = Number(id);

    // Validate ID
    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid lead ID",
        },
        { status: 400 }
      );
    }

    // Check whether lead exists
    const [existingRows] = await pool.execute(
      "SELECT id FROM leads WHERE id = ?",
      [leadId]
    );

    const existingLeads = existingRows as { id: number }[];

    if (existingLeads.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Lead not found",
        },
        { status: 404 }
      );
    }

    // Delete lead
    await pool.execute(
      "DELETE FROM leads WHERE id = ?",
      [leadId]
    );

    return NextResponse.json({
      success: true,
      message: "Lead deleted successfully",
    });

  } catch (error) {
    console.error("DELETE lead error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete lead",
      },
      { status: 500 }
    );
  }
}
