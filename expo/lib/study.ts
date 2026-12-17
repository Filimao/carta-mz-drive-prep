import { getStudyContent, type GetStudyContentOutput } from "@/lib/api.gen";

export type StudyQuestion = GetStudyContentOutput["questions"][number];
export type StudyCategory = GetStudyContentOutput["categories"][number];
export type AnswerLetter = "A" | "B" | "C" | "D";

const LETTERS: AnswerLetter[] = ["A", "B", "C", "D"];

export function getOptionText(question: StudyQuestion, letter: AnswerLetter): string {
  if (letter === "A") return question.optionA;
  if (letter === "B") return question.optionB;
  if (letter === "C") return question.optionC;
  return question.optionD;
}

export function shuffleStudyQuestions<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const current = shuffled[index];
    const target = shuffled[swapIndex];
    if (current === undefined || target === undefined) continue;
    shuffled[index] = target;
    shuffled[swapIndex] = current;
  }
  return shuffled;
}

export function shuffleQuestionOptions(
  question: StudyQuestion,
  random: () => number = Math.random,
): StudyQuestion {
  const options = shuffleStudyQuestions(
    LETTERS.map((letter) => ({ source: letter, text: getOptionText(question, letter) })),
    random,
  );
  const correctOption = options.findIndex((option) => option?.source === question.correctAnswer);
  const correctLetter = LETTERS[correctOption] ?? "A";
  const [optionA, optionB, optionC, optionD] = options;

  return {
    ...question,
    optionA: optionA?.text ?? question.optionA,
    optionB: optionB?.text ?? question.optionB,
    optionC: optionC?.text ?? question.optionC,
    optionD: optionD?.text ?? question.optionD,
    correctAnswer: correctLetter,
  };
}

export function loadStudyContent(categoryId?: string) {
  return getStudyContent({
    ...(categoryId ? { categoryId } : {}),
    offset: 0,
    limit: 100,
  });
}