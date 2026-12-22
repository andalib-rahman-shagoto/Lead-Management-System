
import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { analyzeLead } from "@/lib/gemini";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

type LeadRow = RowDataPacket & {
  id: number;
  name: string;
  email: string;
  company: string | null;
  message: string | null;
};

type AnalysisRow = RowDataPacket & {
  id: number;
  lead_id: number;
  classification: "Hot" | "Warm" | "Cold";
  summary: string;
  recommended_action: string;
  created_at: Date;
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const leadId = Number(body.leadId);

    // Validate lead ID
    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid lead ID is required",
        },
        { status: 400 }
      );
    }

    // Retrieve lead from database
    const [leadRows] = await pool.execute<LeadRow[]>(
      "SELECT id, name, email, company, message FROM leads WHERE id = ?",
      [leadId]
    );

    if (leadRows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Lead not found",
        },
        { status: 404 }
      );
    }

    const lead = leadRows[0];

    // Analyze lead using Gemini
    const analysis = await analyzeLead({
      name: lead.name,
      email: lead.email,
      company: lead.company,
      message: lead.message,
    });

    // Save AI analysis in database
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO lead_analyses
       (lead_id, classification, summary, recommended_action)
       VALUES (?, ?, ?, ?)`,
      [
        leadId,
        analysis.classification,
        analysis.summary,
        analysis.recommendedAction,
      ]
    );

    // Retrieve saved analysis
    const [savedRows] = await pool.execute<AnalysisRow[]>(
      "SELECT * FROM lead_analyses WHERE id = ?",
      [result.insertId]
    );

    return NextResponse.json(
      {
        success: true,
        message: "Lead analyzed successfully",
        data: savedRows[0],
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("AI analysis error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to analyze lead",
      },
      { status: 500 }
    );
  }
}
