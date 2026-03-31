import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // Generate CSV template matching your format
    const csv = `Job Number,Make/Model,Equipment Number,Equipment Notes,General Notes
JOB-001,Lindhaus LW44,EQ-001,Top board assembly worn,Machine cleaned and tested
JOB-001,Kärcher Drying,EQ-002,Suction motor weak,Scheduled for repair
JOB-002,TASKI Swingo,EQ-003,Squeegee blade damaged,Replacement ordered`;

    // Return with download headers
    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="jobs-template.csv"',
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Pragma": "no-cache",
        "Expires": "0",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to generate template",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
