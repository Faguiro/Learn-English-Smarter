'use server';

import { practiceEnglishConversation } from '@/ai/flows/practice-english-conversation';
import { receivePronunciationFeedback } from '@/ai/flows/receive-pronunciation-feedback';
import { z } from 'zod';

const conversationSchema = z.object({
  message: z.string().min(1),
  context: z.string().optional(),
});

type ConversationState = {
  message: string;
  response?: string;
  updatedContext?: string;
};

export async function converseAction(
  prevState: ConversationState,
  formData: FormData
): Promise<ConversationState> {
  const validatedFields = conversationSchema.safeParse({
    message: formData.get('message'),
    context: formData.get('context'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Invalid input.',
    };
  }

  try {
    const result = await practiceEnglishConversation(validatedFields.data);
    return {
      message: 'success',
      response: result.response,
      updatedContext: result.updatedContext,
    };
  } catch (e) {
    console.error(e);
    return { message: 'Failed to get response from AI.' };
  }
}

const pronunciationSchema = z.object({
    targetText: z.string().min(1, "Target text cannot be empty."),
    audioDataUri: z.string().min(1, "Audio recording is required."),
});

type PronunciationState = {
    message: string;
    feedback?: string;
};

export async function pronunciationFeedbackAction(
    prevState: PronunciationState,
    formData: FormData
): Promise<PronunciationState> {
    const validatedFields = pronunciationSchema.safeParse({
        targetText: formData.get('targetText'),
        audioDataUri: formData.get('audioDataUri'),
    });

    if (!validatedFields.success) {
        return {
            message: validatedFields.error.flatten().fieldErrors.audioDataUri?.[0] || validatedFields.error.flatten().fieldErrors.targetText?.[0] || "Invalid input."
        }
    }

    try {
        const result = await receivePronunciationFeedback(validatedFields.data);
        return {
            message: 'success',
            feedback: result.feedback,
        };
    } catch (e) {
        console.error(e);
        return { message: 'Failed to analyze pronunciation.' };
    }
}
