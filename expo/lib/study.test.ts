import { describe, expect, it } from "bun:test";

import { getOptionText, shuffleQuestionOptions, type StudyQuestion } from "./study";

const question: StudyQuestion = {
  id: "2ca55e31-a8d2-48c6-a18a-b2c83ad5c9b2",
  questionText: "Qual alternativa está correcta?",
  optionA: "Distractor A",
  optionB: "Resposta certa",
  optionC: "Distractor C",
  optionD: "Distractor D",
  correctAnswer: "B",
  explanation: "A opção B é a resposta certa.",
  tip: null,
  difficulty: "facil",
  source: "AUTHORED",
  sourceDocument: null,
  categoryId: null,
  imageUrl: null,
  legalReference: null,
  isVerified: true,
};

describe("Android question option shuffle", () => {
  it("keeps the correct option attached to its text when answer letters move", () => {
    const shuffled = shuffleQuestionOptions(question, () => 0.99);

    expect(getOptionText(shuffled, shuffled.correctAnswer as "A" | "B" | "C" | "D")).toBe("Resposta certa");
    expect([shuffled.optionA, shuffled.optionB, shuffled.optionC, shuffled.optionD].sort()).toEqual(
      [question.optionA, question.optionB, question.optionC, question.optionD].sort(),
    );
  });

  it("does not leave every answer in its original letter", () => {
    const shuffled = shuffleQuestionOptions(question, () => 0.99);

    expect(shuffled.correctAnswer).not.toBe(question.correctAnswer);
  });
});