import { NextResponse } from "next/server";
import { dbService } from "@/lib/dbService";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/attempts/[id]
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const attempt = await dbService.getAttemptById(id);
    
    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    const test = await dbService.getTestById(attempt.testId);
    if (!test) {
      return NextResponse.json({ error: "Associated test not found" }, { status: 404 });
    }

    return NextResponse.json({
      attempt,
      test,
    });
  } catch (error: any) {
    console.error("API GET attempt error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch attempt" }, { status: 500 });
  }
}
