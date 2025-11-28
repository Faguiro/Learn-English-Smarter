'use server';

/**
 * @fileOverview Provides pronunciation feedback to the user based on their audio input and target text.
 *
 * - receivePronunciationFeedback - A function that handles the pronunciation feedback process.
 * - ReceivePronunciationFeedbackInput - The input type for the receivePronunciationFeedback function.
 * - ReceivePronunciationFeedbackOutput - The return type for the receivePronunciationFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReceivePronunciationFeedbackInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "The user's audio recording as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  targetText: z.string().describe('The target text that the user is trying to pronounce.'),
  translateToPortuguese: z.boolean().optional().describe('Whether to translate the feedback to Portuguese.'),
});
export type ReceivePronunciationFeedbackInput = z.infer<
  typeof ReceivePronunciationFeedbackInputSchema
>;

const ReceivePronunciationFeedbackOutputSchema = z.object({
  feedback: z.string().describe('Feedback on the user\'s pronunciation.'),
});
export type ReceivePronunciationFeedbackOutput = z.infer<
  typeof ReceivePronunciationFeedbackOutputSchema
>;

export async function receivePronunciationFeedback(
  input: ReceivePronunciationFeedbackInput
): Promise<ReceivePronunciationFeedbackOutput> {
  return receivePronunciationFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'receivePronunciationFeedbackPrompt',
  input: {schema: ReceivePronunciationFeedbackInputSchema},
  output: {schema: ReceivePronunciationFeedbackOutputSchema},
  prompt: `You are an AI English pronunciation tutor. A student has attempted to pronounce the following text: {{{targetText}}}. You have received an audio recording of their attempt.

  Please provide feedback to the student on their pronunciation, as well as specific areas to improve. Consider their accuracy, fluency, and clarity. The audio recording is provided as: {{media url=audioDataUri}}
  
  {{#if translateToPortuguese}}
  Please provide the feedback in Portuguese.
  {{/if}}
  `,
});

const receivePronunciationFeedbackFlow = ai.defineFlow(
  {
    name: 'receivePronunciationFeedbackFlow',
    inputSchema: ReceivePronunciationFeedbackInputSchema,
    outputSchema: ReceivePronunciationFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
