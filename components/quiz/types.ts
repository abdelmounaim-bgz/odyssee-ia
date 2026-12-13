import type { Question } from "@/content/schema";

export interface QuestionProps<T extends Question> {
  question: T;
  seed: string;
  accent: string;
  /** True once the answer was checked: show correct / incorrect states. */
  revealed: boolean;
  /** Report the current answer: true/false = correct or not, null = not ready to check. */
  onAnswerChange: (correct: boolean | null) => void;
}

export type QuestionOf<K extends Question["type"]> = Extract<Question, { type: K }>;
