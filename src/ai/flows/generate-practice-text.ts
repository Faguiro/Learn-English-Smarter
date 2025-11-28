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
  prompt: `Gere uma frase curta e simples em inglês para praticar a pronúncia. A frase deve ser adequada para um iniciante.`,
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
