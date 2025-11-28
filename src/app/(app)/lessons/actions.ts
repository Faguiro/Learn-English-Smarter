'use server';

import { generatePersonalizedLesson } from '@/ai/flows/generate-personalized-lesson';
import { generateLessonTopic } from '@/ai/flows/generate-lesson-topic';
import { z } from 'zod';

const lessonSchema = z.object({
  level: z.enum(['iniciante', 'intermediario', 'avancado']),
  topic: z
    .string()
    .min(2, 'Topic must be at least 2 characters.')
    .max(100, 'Topic must be 100 characters or less.'),
});

type LessonState = {
  message: string;
  errors?: {
    level?: string[];
    topic?: string[];
  };
  lesson?: any;
};

export async function createLessonAction(
  prevState: LessonState,
  formData: FormData
): Promise<LessonState> {
  const validatedFields = lessonSchema.safeParse({
    level: formData.get('level'),
    topic: formData.get('topic'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Invalid form data.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await generatePersonalizedLesson(validatedFields.data);
    if (result.lesson) {
      return { message: 'success', lesson: result.lesson };
    }
    return { message: 'Failed to generate lesson content.' };
  } catch (e) {
    console.error(e);
    return { message: 'An unexpected error occurred.' };
  }
}

export async function generateTopicAction(): Promise<{ topic: string } | { error: string }> {
  try {
    const result = await generateLessonTopic();
    if (result.topic) {
      return { topic: result.topic };
    }
    return { error: 'Failed to generate topic.' };
  } catch (e) {
    console.error(e);
    return { error: 'An unexpected error occurred while generating topic.' };
  }
}
