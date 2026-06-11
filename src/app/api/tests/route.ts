import { NextResponse } from "next/server";
import { dbService } from "@/lib/dbService";

// GET /api/tests
export async function GET() {
  try {
    const tests = await dbService.getTests();
    return NextResponse.json(tests);
  } catch (error: any) {
    console.error("API GET tests error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch tests" }, { status: 500 });
  }
}

// POST /api/tests
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, duration, questions } = body;

    if (!title || !duration || !questions || !Array.isArray(questions)) {
      return NextResponse.json({ error: "Missing required fields or invalid questions structure" }, { status: 400 });
    }

    const newTest = await dbService.createTest(title, parseInt(duration), questions);
    return NextResponse.json(newTest, { status: 201 });
  } catch (error: any) {
    console.error("API POST tests error:", error);
    return NextResponse.json({ error: error.message || "Failed to create test" }, { status: 500 });
  }
}
