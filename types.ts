export type QuestionType = 'single' | 'multiple';

export interface Question {
  id: number;
  type: QuestionType;
  question: string;
  options: {
    label: string;
    text: string;
  }[];
  answer: string[]; // e.g., ['A'] or ['A', 'B']
  explanation?: string;
}

export interface QuizState {
  currentQuestionIndex: number;
  answers: Record<number, string[]>; // questionId -> selected options
  score: number;
  showResult: boolean; // whether the user has "submitted" the current question (mostly for multi-choice)
}
