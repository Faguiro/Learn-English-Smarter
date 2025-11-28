// This file is machine-generated - edit at your own risk!

'use server';

/**
 * @fileOverview Generates a personalized English lesson based on the user's level and topic.
 *
 * - generatePersonalizedLesson - A function that generates a personalized English lesson.
 * - GeneratePersonalizedLessonInput - The input type for the generatePersonalizedLesson function.
 * - GeneratePersonalizedLessonOutput - The return type for the generatePersonalizedLesson function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePersonalizedLessonInputSchema = z.object({
  level: z
    .enum(['iniciante', 'intermediario', 'avancado'])
    .describe('The level of the English lesson (iniciante, intermediario, avancado).'),
  topic: z.string().describe('The topic of the English lesson.'),
});
export type GeneratePersonalizedLessonInput = z.infer<typeof GeneratePersonalizedLessonInputSchema>;

const PalavraSchema = z.object({
  palavra: z.string().describe('The vocabulary word.'),
  definicao: z.string().describe('The definition of the vocabulary word.'),
});

const PontoGramaticalSchema = z.object({
  nome: z.string().describe('The name of the grammar point.'),
  explicacao: z.string().describe('A detailed explanation of the grammar rule.'),
  exemplos: z.array(z.string()).describe('Examples of the grammar point.'),
});

const ExercicioSchema = z.object({
  tipo: z.string().describe('The type of exercise.'),
  pergunta: z.string().describe('The exercise question.'),
  opcoes: z.array(z.string()).describe('Multiple choice options for the exercise.'),
  respostaCorreta: z.string().describe('The correct answer for the exercise.'),
});

const DialogoSchema = z.object({
  personagem1: z.string().describe('The first character in the dialogue.'),
  personagem2: z.string().describe('The second character in the dialogue.'),
  fala1: z.string().describe('The first character says.'),
  fala2: z.string().describe('The second character says.'),
});

const AulaGeradaSchema = z.object({
  id: z.string().describe('The unique identifier for the lesson.'),
  nivel: z.enum(['iniciante', 'intermediario', 'avancado']).describe('The level of the lesson.'),
  tema: z.string().describe('The theme of the lesson.'),
  vocabulario: z.array(PalavraSchema).describe('An array of vocabulary words with definitions.'),
  gramatica: z.array(PontoGramaticalSchema).describe('An array of grammar points with examples.'),
  exercicios: z.array(ExercicioSchema).describe('An array of exercises.'),
  dialogo: z.array(DialogoSchema).describe('An array of dialogues.'),
});

const GeneratePersonalizedLessonOutputSchema = z.object({
  lesson: AulaGeradaSchema.describe('The generated English lesson.'),
});

export type GeneratePersonalizedLessonOutput = z.infer<typeof GeneratePersonalizedLessonOutputSchema>;

export async function generatePersonalizedLesson(
  input: GeneratePersonalizedLessonInput
): Promise<GeneratePersonalizedLessonOutput> {
  return generatePersonalizedLessonFlow(input);
}

const generatePersonalizedLessonPrompt = ai.definePrompt({
  name: 'generatePersonalizedLessonPrompt',
  input: {schema: GeneratePersonalizedLessonInputSchema},
  output: {schema: GeneratePersonalizedLessonOutputSchema},
  prompt: `Gere uma aula de inglês para nível {{{level}}} sobre {{{topic}}}.
Inclua:
- 10 palavras de vocabulário com definições
- 2 pontos gramaticais com nome, uma explicação detalhada e exemplos
- 5 exercícios de múltipla escolha
- 1 diálogo contextual
Formato JSON estruturado.`,
});

const generatePersonalizedLessonFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedLessonFlow',
    inputSchema: GeneratePersonalizedLessonInputSchema,
    outputSchema: GeneratePersonalizedLessonOutputSchema,
  },
  async input => {
    const {output} = await generatePersonalizedLessonPrompt(input);
    return output!;
  }
);
