'use server';

import { translateText } from '@/ai/flows/translate-text';
import { z } from 'zod';

const translateSchema = z.object({
  text: z.string().min(1, 'Text to translate cannot be empty.'),
});

type TranslationState = {
  message: string;
  translatedText?: string;
  error?: string;
};

export async function translateAction(
  prevState: TranslationState,
  formData: FormData
): Promise<TranslationState> {
  const validatedFields = translateSchema.safeParse({
    text: formData.get('text'),
  });

  if (!validatedFields.success) {
    return {
      message: 'error',
      error: validatedFields.error.flatten().fieldErrors.text?.[0] || "Invalid input."
    };
  }

  try {
    const result = await translateText({
      text: validatedFields.data.text,
      sourceLanguage: 'English',
      targetLanguage: 'Portuguese',
    });
    return {
      message: 'success',
      translatedText: result.translatedText,
    };
  } catch (e) {
    console.error(e);
    return { message: 'error', error: 'Failed to translate text.' };
  }
}
