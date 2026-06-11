import { db as dbOriginal } from "./db";
const db = dbOriginal as any;
import { getMockQuestions, QuestionData } from "./mockQuestions";
import fs from "fs";
import path from "path";

// Path to mock database file (inside workspace)
const MOCK_DB_PATH = path.join(process.cwd(), "src", "lib", "mockDb.json");

// Structure of local mock database
interface MockDatabaseSchema {
  tests: {
    id: string;
    title: string;
    duration: number; // in minutes
    totalMarks: number;
    createdAt: string;
  }[];
  questions: {
    id: string;
    testId: string;
    type: string;
    subject: string;
    question: string;
    options: string[] | null;
    correctAnswer: any;
    marks: number;
    negativeMarks: number;
    explanation: string;
  }[];
  attempts: {
    id: string;
    candidate: string;
    testId: string;
    score: number;
    totalQuestions: number;
    correct: number;
    incorrect: number;
    unattempted: number;
    percentage: number;
    timeTaken: number; // in seconds
    answers: any;
    submittedAt: string;
  }[];
}

// Check database availability
let isPrismaAvailable = false;
let dbCheckDone = false;

async function checkPrisma() {
  if (dbCheckDone) return isPrismaAvailable;

  const url = process.env.DATABASE_URL;
  if (!db || !url || url.includes("localhost:5432/mydb") || url.trim() === "") {
    isPrismaAvailable = false;
    dbCheckDone = true;
    return false;
  }

  try {
    // Try to run a simple query to verify connection
    await (db as any).$queryRaw`SELECT 1`;
    isPrismaAvailable = true;
  } catch (error) {
    console.warn("Prisma connection check failed. Falling back to local file database.", error);
    isPrismaAvailable = false;
  }
  dbCheckDone = true;
  return isPrismaAvailable;
}

// Initialize local JSON database if not exists
function getLocalDb(): MockDatabaseSchema {
  try {
    if (!fs.existsSync(MOCK_DB_PATH)) {
      // Create default seed mock db
      const mockQs = getMockQuestions();
      const testId = "default-mock-test-id";
      
      const questionsWithIds = mockQs.map((q, idx) => ({
        id: `q-${idx + 1}`,
        testId,
        type: q.type,
        subject: q.subject,
        question: q.question,
        options: q.options || null,
        correctAnswer: q.correctAnswer,
        marks: q.marks,
        negativeMarks: q.negativeMarks,
        explanation: q.explanation,
      }));

      const totalMarks = questionsWithIds.reduce((sum, q) => sum + q.marks, 0);

      const initialDb: MockDatabaseSchema = {
        tests: [
          {
            id: testId,
            title: "CBT Comprehensive Practice Exam - Set 1",
            duration: 90,
            totalMarks,
            createdAt: new Date().toISOString(),
          },
        ],
        questions: questionsWithIds,
        attempts: [],
      };

      fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(initialDb, null, 2), "utf8");
      return initialDb;
    }

    const fileContent = fs.readFileSync(MOCK_DB_PATH, "utf8");
    return JSON.parse(fileContent);
  } catch (error) {
    console.error("Error loading local mock database:", error);
    return { tests: [], questions: [], attempts: [] };
  }
}

function saveLocalDb(data: MockDatabaseSchema) {
  try {
    const dir = path.dirname(MOCK_DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error("Error saving local mock database:", error);
  }
}

// Utility to score attempts
export function gradeAttempt(questions: any[], userAnswers: Record<string, { answer: any; status: string }>) {
  let score = 0;
  let correct = 0;
  let incorrect = 0;
  let unattempted = 0;
  const gradedAnswers: Record<string, any> = {};

  for (const q of questions) {
    const userAnsObj = userAnswers[q.id];
    const uAns = userAnsObj?.answer;
    const isAnswered = userAnsObj?.status === "ANSWERED" || userAnsObj?.status === "ANSWERED_AND_MARKED_FOR_REVIEW";

    if (!isAnswered || uAns === undefined || uAns === null || uAns === "" || (Array.isArray(uAns) && uAns.length === 0)) {
      unattempted++;
      gradedAnswers[q.id] = {
        answer: null,
        status: userAnsObj?.status || "NOT_VISITED",
        isCorrect: false,
        marksAwarded: 0,
      };
    } else {
      let isCorrect = false;

      if (q.type === "multiple") {
        const userArr = Array.isArray(uAns) ? [...uAns].sort() : [uAns].sort();
        const correctArr = Array.isArray(q.correctAnswer) ? [...q.correctAnswer].sort() : [q.correctAnswer].sort();
        isCorrect = JSON.stringify(userArr) === JSON.stringify(correctArr);
      } else {
        // Single or Numerical
        const userStr = String(uAns).trim().toLowerCase();
        const correctStr = String(q.correctAnswer).trim().toLowerCase();
        isCorrect = userStr === correctStr;
      }

      if (isCorrect) {
        correct++;
        score += q.marks;
        gradedAnswers[q.id] = {
          answer: uAns,
          status: userAnsObj.status,
          isCorrect: true,
          marksAwarded: q.marks,
        };
      } else {
        incorrect++;
        score -= q.negativeMarks;
        gradedAnswers[q.id] = {
          answer: uAns,
          status: userAnsObj.status,
          isCorrect: false,
          marksAwarded: -q.negativeMarks,
        };
      }
    }
  }

  const totalQuestions = questions.length;
  const percentage = totalQuestions > 0 ? parseFloat(((score / questions.reduce((sum, q) => sum + q.marks, 0)) * 100).toFixed(2)) : 0;

  return {
    score,
    correct,
    incorrect,
    unattempted,
    percentage,
    answers: gradedAnswers,
  };
}

export const dbService = {
  async getTests() {
    const usePrisma = await checkPrisma();
    if (usePrisma) {
      try {
        return await db.test.findMany({
          orderBy: { createdAt: "desc" },
          include: {
            _count: {
              select: { questions: true },
            },
          },
        });
      } catch (err) {
        console.error("Prisma error in getTests, falling back.", err);
      }
    }

    // Local DB fallback
    const local = getLocalDb();
    return local.tests.map((t) => ({
      ...t,
      _count: {
        questions: local.questions.filter((q) => q.testId === t.id).length,
      },
    }));
  },

  async getTestById(id: string) {
    const usePrisma = await checkPrisma();
    if (usePrisma) {
      try {
        return await db.test.findUnique({
          where: { id },
          include: {
            questions: {
              orderBy: { createdAt: "asc" },
            },
          },
        });
      } catch (err) {
        console.error(`Prisma error in getTestById(${id}), falling back.`, err);
      }
    }

    // Local DB fallback
    const local = getLocalDb();
    const test = local.tests.find((t) => t.id === id);
    if (!test) return null;

    const questions = local.questions.filter((q) => q.testId === id);
    return {
      ...test,
      questions,
    };
  },

  async submitAttempt(candidate: string, testId: string, userAnswers: Record<string, { answer: any; status: string }>, timeTaken: number) {
    const usePrisma = await checkPrisma();
    
    // Get questions first to score
    let questions: any[] = [];
    let testTitle = "";
    let testDuration = 90;

    if (usePrisma) {
      try {
        const test = await db.test.findUnique({
          where: { id: testId },
          include: { questions: true },
        });
        if (test) {
          questions = test.questions;
          testTitle = test.title;
          testDuration = test.duration;
        }
      } catch (err) {
        console.error("Prisma error fetching test for grading, falling back to local.", err);
      }
    }

    if (questions.length === 0) {
      const local = getLocalDb();
      const test = local.tests.find((t) => t.id === testId);
      if (test) {
        questions = local.questions.filter((q) => q.testId === testId);
        testTitle = test.title;
        testDuration = test.duration;
      }
    }

    // Calculate score & statistics
    const grading = gradeAttempt(questions, userAnswers);

    if (usePrisma) {
      try {
        return await db.attempt.create({
          data: {
            candidate,
            testId,
            score: grading.score,
            totalQuestions: questions.length,
            correct: grading.correct,
            incorrect: grading.incorrect,
            unattempted: grading.unattempted,
            percentage: grading.percentage,
            timeTaken,
            answers: grading.answers,
          },
        });
      } catch (err) {
        console.error("Prisma error saving attempt, falling back to local.", err);
      }
    }

    // Local DB fallback
    const local = getLocalDb();
    const newAttempt = {
      id: `attempt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      candidate,
      testId,
      score: grading.score,
      totalQuestions: questions.length,
      correct: grading.correct,
      incorrect: grading.incorrect,
      unattempted: grading.unattempted,
      percentage: grading.percentage,
      timeTaken,
      answers: grading.answers,
      submittedAt: new Date().toISOString(),
    };

    local.attempts.push(newAttempt);
    saveLocalDb(local);
    return newAttempt;
  },

  async getAttemptById(id: string) {
    const usePrisma = await checkPrisma();
    if (usePrisma) {
      try {
        return await db.attempt.findUnique({
          where: { id },
        });
      } catch (err) {
        console.error(`Prisma error in getAttemptById(${id}), falling back.`, err);
      }
    }

    // Local DB fallback
    const local = getLocalDb();
    const attempt = local.attempts.find((a) => a.id === id);
    return attempt || null;
  },

  async createTest(title: string, duration: number, questions: Omit<QuestionData, "id">[]) {
    const usePrisma = await checkPrisma();
    const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);

    if (usePrisma) {
      try {
        return await db.test.create({
          data: {
            title,
            duration,
            totalMarks,
            questions: {
              create: questions.map((q) => ({
                type: q.type,
                subject: q.subject,
                question: q.question,
                options: q.options ? (q.options as any) : undefined,
                correctAnswer: q.correctAnswer as any,
                marks: q.marks,
                negativeMarks: q.negativeMarks,
                explanation: q.explanation,
              })),
            },
          },
          include: { questions: true },
        });
      } catch (err) {
        console.error("Prisma error in createTest, falling back.", err);
      }
    }

    // Local DB fallback
    const local = getLocalDb();
    const testId = `test-${Date.now()}`;
    const newTest = {
      id: testId,
      title,
      duration,
      totalMarks,
      createdAt: new Date().toISOString(),
    };

    const newQuestions = questions.map((q, idx) => ({
      id: `q-${testId}-${idx + 1}-${Math.floor(Math.random() * 1000)}`,
      testId,
      type: q.type,
      subject: q.subject,
      question: q.question,
      options: q.options || null,
      correctAnswer: q.correctAnswer,
      marks: q.marks,
      negativeMarks: q.negativeMarks,
      explanation: q.explanation,
    }));

    local.tests.push(newTest);
    local.questions.push(...newQuestions);
    saveLocalDb(local);

    return {
      ...newTest,
      questions: newQuestions,
    };
  },

  async deleteTest(id: string) {
    const usePrisma = await checkPrisma();
    if (usePrisma) {
      try {
        return await db.test.delete({
          where: { id },
        });
      } catch (err) {
        console.error(`Prisma error in deleteTest(${id}), falling back.`, err);
      }
    }

    // Local DB fallback
    const local = getLocalDb();
    local.tests = local.tests.filter((t) => t.id !== id);
    local.questions = local.questions.filter((q) => q.testId !== id);
    local.attempts = local.attempts.filter((a) => a.testId !== id);
    saveLocalDb(local);
    return { id };
  },

  async getAttempts() {
    const usePrisma = await checkPrisma();
    if (usePrisma) {
      try {
        return await db.attempt.findMany({
          orderBy: { submittedAt: "desc" },
        });
      } catch (err) {
        console.error("Prisma error in getAttempts, falling back.", err);
      }
    }

    // Local DB fallback
    const local = getLocalDb();
    return [...local.attempts].sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }
};
