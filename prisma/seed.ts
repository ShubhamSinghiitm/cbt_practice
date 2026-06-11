import { PrismaClient } from "@prisma/client";
import { getMockQuestions } from "../src/lib/mockQuestions";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Delete existing tests
  await prisma.attempt.deleteMany();
  await prisma.question.deleteMany();
  await prisma.test.deleteMany();

  // Create a default TCS iON CBT Mock Test
  const test = await prisma.test.create({
    data: {
      title: "CBT Comprehensive Practice Exam - Set 1",
      duration: 90, // 90 minutes
      totalMarks: 320,
    },
  });

  const allQuestions = getMockQuestions();
  console.log(`Loaded ${allQuestions.length} questions. Seeding...`);

  let currentMarks = 0;
  for (const q of allQuestions) {
    await prisma.question.create({
      data: {
        testId: test.id,
        type: q.type,
        subject: q.subject,
        question: q.question,
        options: q.options ? (q.options as any) : undefined,
        correctAnswer: q.correctAnswer as any,
        marks: q.marks,
        negativeMarks: q.negativeMarks,
        explanation: q.explanation,
      },
    });
    currentMarks += q.marks;
  }

  // Update total marks to match exact sum
  await prisma.test.update({
    where: { id: test.id },
    data: { totalMarks: currentMarks },
  });

  console.log(`Database seeded successfully! Created Test ID: ${test.id} with ${allQuestions.length} questions (Total Marks: ${currentMarks}).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
