'use server';

/**
 * @fileOverview Generates a random English lesson topic.
 *
 * - generateLessonTopic - A function that generates a random lesson topic.
 * - GenerateLessonTopicOutput - The return type for the generateLessonTopic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLessonTopicOutputSchema = z.object({
  topic: z.string().describe('The generated English lesson topic.'),
});
export type GenerateLessonTopicOutput = z.infer<typeof GenerateLessonTopicOutputSchema>;

export async function generateLessonTopic(): Promise<GenerateLessonTopicOutput> {
  return generateLessonTopicFlow();
}

const generateLessonTopicPrompt = ai.definePrompt({
  name: 'generateLessonTopicPrompt',
  output: {schema: GenerateLessonTopicOutputSchema},
  prompt: `Gere um tópico criativo e interessante para uma aula de inglês. O tópico deve ser específico o suficiente para uma aula de 30 minutos, mas amplo o suficiente para incluir vocabulário, gramática e um diálogo. Seja criativo.`,
});

const generateLessonTopicFlow = ai.defineFlow(
  {
    name: 'generateLessonTopicFlow',
    outputSchema: GenerateLessonTopicOutputSchema,
  },
  async () => {
    const {output} = await generateLessonTopicPrompt();
    return output!;
  }
);
