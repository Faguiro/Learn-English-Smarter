'use server';

import { translateText } from '@/ai/flows/translate-text';
import { z } from 'zod';

const translateSchema = z.object({
  text: z.string().min(1, 'Text to translate cannot be empty.'),
  direction: z.enum(['en-pt', 'pt-en']),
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
    direction: formData.get('direction'),
  });

  if (!validatedFields.success) {
    return {
      message: 'error',
      error:
        validatedFields.error.flatten().fieldErrors.text?.[0] ||
        'Invalid input.',
    };
  }

  const { text, direction } = validatedFields.data;
  const sourceLanguage = direction === 'en-pt' ? 'English' : 'Portuguese';
  const targetLanguage = direction === 'en-pt' ? 'Portuguese' : 'English';

  try {
    const result = await translateText({
      text,
      sourceLanguage,
      targetLanguage,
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
