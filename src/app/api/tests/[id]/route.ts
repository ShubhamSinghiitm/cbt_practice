import { NextResponse } from "next/server";
import { dbService } from "@/lib/dbService";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/tests/[id]
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get("mode");

    const test = await dbService.getTestById(id);
    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }

    // If in exam mode, strip answers and explanations to prevent cheating in devtools
    if (mode === "exam") {
      const sanitizedQuestions = test.questions.map((q: any) => {
        const { correctAnswer, explanation, ...sanitized } = q;
        return sanitized;
      });

      return NextResponse.json({
        ...test,
        questions: sanitizedQuestions,
      });
    }

    return NextResponse.json(test);
  } catch (error: any) {
    console.error("API GET test error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch test" }, { status: 500 });
  }
}

// DELETE /api/tests/[id]
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    await dbService.deleteTest(id);
    return NextResponse.json({ success: true, message: "Test deleted successfully" });
  } catch (error: any) {
    console.error("API DELETE test error:", error);
    return NextResponse.json({ error: error.message || "Failed to delete test" }, { status: 500 });
  }
}
