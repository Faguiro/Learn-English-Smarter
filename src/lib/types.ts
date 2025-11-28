import type { GeneratePersonalizedLessonOutput } from '@/ai/flows/generate-personalized-lesson';

export type Lesson = GeneratePersonalizedLessonOutput['lesson'];
export type VocabularyWord = Lesson['vocabulario'][0];
export type GrammarPoint = Lesson['gramatica'][0];
export type Exercise = Lesson['exercicios'][0];
export type Dialogue = Lesson['dialogo'][0];
export type DialogueTurn = Lesson['dialogo'][0];
