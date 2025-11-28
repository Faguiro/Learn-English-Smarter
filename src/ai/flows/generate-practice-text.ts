'use server';

/**
 * @fileOverview Generates a random English sentence for pronunciation practice.
 *
 * - generatePracticeText - A function that generates a random sentence.
 * - GeneratePracticeTextOutput - The return type for the generatePracticeText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePracticeTextOutputSchema = z.object({
  text: z.string().describe('The generated English sentence for practice.'),
});
export type GeneratePracticeTextOutput = z.infer<typeof GeneratePracticeTextOutputSchema>;

export async function generatePracticeText(): Promise<GeneratePracticeTextOutput> {
  return generatePracticeTextFlow();
}

const generatePracticeTextPrompt = ai.definePrompt({
  name: 'generatePracticeTextPrompt',
  output: {schema: GeneratePracticeTextOutputSchema},
  prompt: `Gere uma frase em inglês para praticar a pronúncia. A frase deve ser mais longa e complexa, adequada para um aluno de nível intermediário ou avançado. Inclua uma variedade de sons e estruturas de frases.`,
});

const generatePracticeTextFlow = ai.defineFlow(
  {
    name: 'generatePracticeTextFlow',
    outputSchema: GeneratePracticeTextOutputSchema,
  },
  async () => {
    const {output} = await generatePracticeTextPrompt();
    return output!;
  }
);
