import { config } from 'dotenv';
config();

import '@/ai/flows/receive-pronunciation-feedback.ts';
import '@/ai/flows/practice-english-conversation.ts';
import '@/ai/flows/generate-personalized-lesson.ts';
import '@/ai/flows/generate-lesson-topic.ts';
import '@/ai/flows/generate-practice-text.ts';
import '@/ai/flows/translate-text.ts';
