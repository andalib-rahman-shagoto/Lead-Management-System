
import { NextResponse } from "next/server";
import pool from "@/lib/db";
import type { RowDataPacket } from "mysql2";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type LeadRow = RowDataPacket & {
  id: number;
};

type AnalysisRow = RowDataPacket & {
  id: number;
  lead_id: number;
  classification: "Hot" | "Warm" | "Cold";
  summary: string;
  recommended_action: string;
  created_at: Date;
};

export async function GET(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { id } = await params;
    const leadId = Number(id);

    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid lead ID" },
        { status: 400 }
      );
    }

    // Check whether the lead exists.
    const [leadRows] = await pool.execute<LeadRow[]>(
      "SELECT id FROM leads WHERE id = ?",
      [leadId]
    );

    if (leadRows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Lead not found" },
        { status: 404 }
      );
    }

    // Retrieve the most recent AI analysis.
    const [analysisRows] = await pool.execute<AnalysisRow[]>(
      `SELECT id, lead_id, classification, summary,
              recommended_action, created_at
       FROM lead_analyses
       WHERE lead_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT 1`,
      [leadId]
    );

    return NextResponse.json({
      success: true,
      data: analysisRows.length > 0 ? analysisRows[0] : null,
    });
  } catch (error) {
    console.error("Fetch lead analysis error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch lead analysis" },
      { status: 500 }
    );
  }
}
