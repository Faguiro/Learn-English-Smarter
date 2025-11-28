// Define the Genkit flow for practicing English conversation with an AI chatbot.
'use server';

/**
 * @fileOverview This file defines a Genkit flow for practicing English conversation with an AI chatbot.
 *
 * The flow takes a message and context as input and returns the chatbot's response.
 *
 * @interface PracticeEnglishConversationInput - Defines the input schema for the practiceEnglishConversation function.
 * @interface PracticeEnglishConversationOutput - Defines the output schema for the practiceEnglishConversation function.
 * @function practiceEnglishConversation - The main function that orchestrates the conversation with the AI chatbot.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PracticeEnglishConversationInputSchema = z.object({
  message: z.string().describe('The user message to the chatbot.'),
  context: z
    .string()
    .optional()
    .describe('The conversation history context to maintain the conversation state.'),
});

export type PracticeEnglishConversationInput = z.infer<typeof PracticeEnglishConversationInputSchema>;

const PracticeEnglishConversationOutputSchema = z.object({
  response: z.string().describe('The chatbot response to the user message.'),
  updatedContext: z
    .string()
    .optional()
    .describe('The updated conversation history context.'),
});

export type PracticeEnglishConversationOutput = z.infer<typeof PracticeEnglishConversationOutputSchema>;

export async function practiceEnglishConversation(input: PracticeEnglishConversationInput): Promise<PracticeEnglishConversationOutput> {
  return practiceEnglishConversationFlow(input);
}

const practiceEnglishConversationPrompt = ai.definePrompt({
  name: 'practiceEnglishConversationPrompt',
  input: {schema: PracticeEnglishConversationInputSchema},
  output: {schema: PracticeEnglishConversationOutputSchema},
  prompt: `You are an AI English tutor chatbot that helps users practice English conversation.
      Your goal is to help them improve their speaking and comprehension skills in a supportive environment.
      You should adapt to the user's skill level and provide real-time corrections and suggestions.

      Here's the previous conversation context (if any):
      {{context}}

      User message: {{message}}

      Generate a response to the user message. Also, generate an updated conversation context to maintain the conversation state.
      Make sure the response and the context are appropriate for an English conversation practice scenario.
      Response: {response}
      Context: {updatedContext}`,
});

const practiceEnglishConversationFlow = ai.defineFlow(
  {
    name: 'practiceEnglishConversationFlow',
    inputSchema: PracticeEnglishConversationInputSchema,
    outputSchema: PracticeEnglishConversationOutputSchema,
  },
  async input => {
    const {output} = await practiceEnglishConversationPrompt(input);
    return output!;
  }
);
