# LinguaVerse - Your Personalized AI English Tutor

LinguaVerse is a web application built with Next.js and powered by AI to provide a personalized English learning experience. It's designed to help users improve their vocabulary, grammar, pronunciation, and conversation skills through interactive exercises and tailored content.

This project was bootstrapped with [Firebase Studio](https://firebase.google.com/studio).

## Features

- **Dashboard**: A central hub that welcomes users and provides quick access to the main features of the application.
- **Personalized Lessons**: Users can generate custom English lessons based on their proficiency level (Beginner, Intermediate, Advanced) and a topic of their choice. The AI generates a comprehensive lesson including:
    - Vocabulary words and definitions
    - Detailed grammar points with explanations and examples
    - Interactive multiple-choice exercises to test understanding
    - A contextual dialogue to see the language in action
- **AI Conversation Practice**: An interactive chatbot where users can practice their English conversation skills in real-time.
- **Pronunciation Feedback**: Users can record themselves speaking a sentence and receive instant AI-powered feedback on their pronunciation accuracy, fluency, and clarity. It also includes an option to generate practice sentences.
- **Dictionary & Translator**: A handy tool to translate text between English and Portuguese, with the ability to switch translation direction.
- **Text-to-Speech**: Most textual content, including vocabulary, dialogues, and translations, can be read aloud using the browser's Web Speech API, helping users with listening and pronunciation.
- **Progress Tracking**: Visual charts and statistics to monitor learning progress, such as lessons completed and time spent practicing.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (with App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **Generative AI**: [Genkit](https://firebase.google.com/docs/genkit) (powered by Google's Gemini models)
- **Text-to-Speech**: [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- **Forms**: [React Hook Form](https://react-hook-form.com/) with [Zod](https://zod.dev/) for validation.
- **Charts**: [Recharts](https://recharts.org/)

## Getting Started

To run the development server:

```bash
npm run dev
```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

You can start by exploring the main application page at `src/app/(app)/dashboard/page.tsx`.
