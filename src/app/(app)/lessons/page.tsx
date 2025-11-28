'use client';

import { useFormStatus } from 'react-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  BookText,
  BrainCircuit,
  Loader2,
  Mic,
  PlusCircle,
  Sparkles,
  Users,
  Wand2,
  Volume2,
} from 'lucide-react';

import { createLessonAction, generateTopicAction } from './actions';
import type { Exercise, GrammarPoint, Lesson, VocabularyWord, DialogueTurn } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useState, useTransition, useActionState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  topic: z.string().min(2, {
    message: 'Topic must be at least 2 characters.',
  }).max(100, 'Topic must be 100 characters or less.'),
  level: z.enum(['iniciante', 'intermediario', 'avancado']),
});

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-4 w-4" />
          Generate Lesson
        </>
      )}
    </Button>
  );
}

function LessonGeneratorForm({
  onLessonGenerated,
}: {
  onLessonGenerated: (lesson: Lesson) => void;
}) {
  const [state, formAction, isPending] = useActionState(createLessonAction, {
    message: '',
  });
  const { toast } = useToast();
  const [isGeneratingTopic, startTopicGeneration] = useTransition();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: '',
      level: 'iniciante',
    },
  });

  useEffect(() => {
    if (isPending) return;

    if (state.message === 'success' && state.lesson) {
      onLessonGenerated(state.lesson);
    } else if (state.message && state.message !== 'success') {
      let description = state.message;
      if (state.errors) {
        const errorMessages = Object.values(state.errors).flat();
        if (errorMessages.length > 0) {
          description = errorMessages.join(' ');
        }
      }
      toast({
        variant: 'destructive',
        title: 'Error',
        description: description,
      });
    }
  }, [state, isPending, onLessonGenerated, toast]);


  const handleGenerateTopic = () => {
    startTopicGeneration(async () => {
      const result = await generateTopicAction();
      if ('topic' in result) {
        form.setValue('topic', result.topic);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error,
        });
      }
    });
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PlusCircle />
          Create a New Lesson
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form action={formAction} className="space-y-8">
            <FormField
              control={form.control}
              name="topic"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lesson Topic</FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input placeholder="e.g., Traveling to New York" {...field} />
                    </FormControl>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleGenerateTopic}
                      disabled={isGeneratingTopic}
                    >
                      {isGeneratingTopic ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Wand2 className="h-4 w-4" />
                      )}
                      <span className="sr-only">Generate Topic</span>
                    </Button>
                  </div>
                  <FormDescription>
                    What do you want to learn about? Or let AI suggest a topic!
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="level"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Difficulty Level</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    name={field.name}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your current level" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="iniciante">Beginner</SelectItem>
                      <SelectItem value="intermediario">Intermediate</SelectItem>
                      <SelectItem value="avancado">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    This helps us tailor the content for you.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            {state.message && state.message !== 'success' && !state.errors && (
              <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{state.message}</AlertDescription>
              </Alert>
            )}
            <SubmitButton />
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

function VocabularyTab({ items }: { items: VocabularyWord[] }) {
  const { toast } = useToast();

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    } else {
      toast({
        variant: 'destructive',
        title: 'Unsupported Browser',
        description: 'Your browser does not support text-to-speech.',
      });
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item, index) => (
        <Card key={index} className="group relative">
          <CardHeader>
            <CardTitle className="text-xl">{item.palavra}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{item.definicao}</p>
          </CardContent>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => handleSpeak(`${item.palavra}. ${item.definicao}`)}
          >
            <Volume2 className="h-5 w-5" />
            <span className="sr-only">Listen</span>
          </Button>
        </Card>
      ))}
    </div>
  );
}

function GrammarTab({ items }: { items: GrammarPoint[] }) {
  return (
    <Accordion type="single" collapsible className="w-full">
      {items.map((item, index) => (
        <AccordionItem value={`item-${index}`} key={index}>
          <AccordionTrigger className="text-lg">{item.nome}</AccordionTrigger>
          <AccordionContent className="space-y-4">
            <p className="text-muted-foreground">{item.explicacao}</p>
            <div>
                <h4 className="font-semibold mb-2">Examples:</h4>
                <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                {item.exemplos.map((ex, i) => (
                    <li key={i}>{ex}</li>
                ))}
                </ul>
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

function ExerciseTab({ items }: { items: Exercise[] }) {
  const [results, setResults] = useState<(boolean | null)[]>(
    Array(items.length).fill(null)
  );
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>(
    Array(items.length).fill('')
  );

  const handleCheckAnswer = (index: number) => {
    const isCorrect = selectedAnswers[index] === items[index].respostaCorreta;
    const newResults = [...results];
    newResults[index] = isCorrect;
    setResults(newResults);
  };

  return (
    <div className="space-y-8">
      {items.map((item, index) => (
        <div key={index}>
          <Card
            className={
              results[index] === true
                ? 'border-green-500'
                : results[index] === false
                ? 'border-red-500'
                : ''
            }
          >
            <CardHeader>
              <CardTitle>
                Question {index + 1}: {item.pergunta}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup
                onValueChange={(value) => {
                  const newAnswers = [...selectedAnswers];
                  newAnswers[index] = value;
                  setSelectedAnswers(newAnswers);
                }}
              >
                {item.opcoes.map((option, i) => (
                  <div className="flex items-center space-x-2" key={i}>
                    <RadioGroupItem value={option} id={`q${index}-op${i}`} />
                    <Label htmlFor={`q${index}-op${i}`}>{option}</Label>
                  </div>
                ))}
              </RadioGroup>
              <Button
                onClick={() => handleCheckAnswer(index)}
                className="mt-4"
                disabled={!selectedAnswers[index]}
              >
                Check Answer
              </Button>
              {results[index] === true && (
                <p className="mt-2 text-green-600 font-semibold">Correct! 🎉</p>
              )}
              {results[index] === false && (
                <p className="mt-2 text-red-600 font-semibold">
                  Not quite. The correct answer is: {item.respostaCorreta}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      ))}
    </div>
  );
}

function DialogueTab({ items }: { items: DialogueTurn[] }) {
  const { toast } = useToast();

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    } else {
      toast({
        variant: 'destructive',
        title: 'Unsupported Browser',
        description: 'Your browser does not support text-to-speech.',
      });
    }
  };

  return (
    <div className="space-y-6">
      {items.map((turn, index) => (
        <div key={index} className="space-y-4">
            <div className="flex items-start gap-4">
                <div className="bg-primary text-primary-foreground rounded-full h-10 w-10 flex items-center justify-center font-bold">
                    {turn.personagem1.charAt(0)}
                </div>
                <div className="bg-card rounded-lg p-4 flex-1 shadow-sm group relative">
                    <p className="font-bold">{turn.personagem1}</p>
                    <p className="text-muted-foreground">{turn.fala1}</p>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleSpeak(turn.fala1)}
                    >
                        <Volume2 className="h-5 w-5" />
                        <span className="sr-only">Listen</span>
                    </Button>
                </div>
            </div>
             <div className="flex items-start gap-4 flex-row-reverse">
                <div className="bg-accent text-accent-foreground rounded-full h-10 w-10 flex items-center justify-center font-bold">
                    {turn.personagem2.charAt(0)}
                </div>
                <div className="bg-card rounded-lg p-4 flex-1 shadow-sm text-right group relative">
                    <p className="font-bold">{turn.personagem2}</p>
                    <p className="text-muted-foreground">{turn.fala2}</p>
                     <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 left-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleSpeak(turn.fala2)}
                    >
                        <Volume2 className="h-5 w-5" />
                        <span className="sr-only">Listen</span>
                    </Button>
                </div>
            </div>
        </div>
      ))}
    </div>
  );
}

function LessonDisplay({ lesson }: { lesson: Lesson }) {
  return (
    <div className="w-full">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight">{lesson.tema}</h1>
        <p className="text-xl text-muted-foreground capitalize">{lesson.nivel}</p>
      </header>
      <Tabs defaultValue="vocabulary" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="vocabulary">
            <BookText className="mr-2 h-4 w-4" />
            Vocabulary
          </TabsTrigger>
          <TabsTrigger value="grammar">
            <BrainCircuit className="mr-2 h-4 w-4" />
            Grammar
          </TabsTrigger>
          <TabsTrigger value="exercises">
            <Mic className="mr-2 h-4 w-4" />
            Exercises
          </TabsTrigger>
          <TabsTrigger value="dialogue">
            <Users className="mr-2 h-4 w-4" />
            Dialogue
          </TabsTrigger>
        </TabsList>
        <div className="mt-6">
            <TabsContent value="vocabulary">
              <VocabularyTab items={lesson.vocabulario} />
            </TabsContent>
            <TabsContent value="grammar">
              <GrammarTab items={lesson.gramatica} />
            </TabsContent>
            <TabsContent value="exercises">
              <ExerciseTab items={lesson.exercicios} />
            </TabsContent>
            <TabsContent value="dialogue">
              <DialogueTab items={lesson.dialogo} />
            </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

export default function LessonsPage() {
  const [lesson, setLesson] = useState<Lesson | null>(null);

  const handleReset = () => {
    setLesson(null);
  };

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      {lesson ? (
        <>
          <Button onClick={handleReset} variant="outline" className="self-start">
            Create Another Lesson
          </Button>
          <LessonDisplay lesson={lesson} />
        </>
      ) : (
        <LessonGeneratorForm onLessonGenerated={setLesson} />
      )}
    </main>
  );
}
