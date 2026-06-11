import { NextResponse } from "next/server";
import { dbService } from "@/lib/dbService";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// POST /api/tests/[id]/submit
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id: testId } = await params;
    const body = await request.json();
    const { candidate, answers, timeTaken } = body;

    if (!candidate || !answers) {
      return NextResponse.json({ error: "Missing candidate name or answers payload" }, { status: 400 });
    }

    const attempt = await dbService.submitAttempt(
      candidate,
      testId,
      answers,
      timeTaken ? parseInt(timeTaken) : 0
    );

    return NextResponse.json(attempt, { status: 201 });
  } catch (error: any) {
    console.error("API POST submit attempt error:", error);
    return NextResponse.json({ error: error.message || "Failed to submit attempt" }, { status: 500 });
  }
}
