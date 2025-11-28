'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { ArrowRight, Loader2, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { translateAction } from './actions';

function TranslateButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Translating...
        </>
      ) : (
        <>
          Translate
          <ArrowRight className="ml-2 h-4 w-4" />
        </>
      )}
    </Button>
  );
}

export default function DictionaryPage() {
  const { toast } = useToast();
  const [state, formAction, isPending] = useActionState(translateAction, {
    message: '',
  });

  const [englishText, setEnglishText] = useState('');
  const [portugueseText, setPortugueseText] = useState('');

  useEffect(() => {
    if (isPending) return;

    if (state.message === 'success' && state.translatedText) {
      setPortugueseText(state.translatedText);
    } else if (state.message === 'error' && state.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: state.error,
      });
    }
  }, [state, isPending, toast]);

  const handleSpeak = (text: string, lang: string) => {
    if ('speechSynthesis' in window) {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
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
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <Card className="max-w-4xl mx-auto w-full">
        <CardHeader>
          <CardTitle>Dictionary & Translator</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 relative">
                <label htmlFor="english-text" className="font-medium">English</label>
                <Textarea
                  id="english-text"
                  name="text"
                  placeholder="Enter text to translate..."
                  value={englishText}
                  onChange={(e) => setEnglishText(e.target.value)}
                  className="h-48 resize-none"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-8 right-2 h-8 w-8"
                  onClick={() => handleSpeak(englishText, 'en-US')}
                  disabled={!englishText}
                >
                  <Volume2 className="h-5 w-5" />
                  <span className="sr-only">Listen to English text</span>
                </Button>
              </div>
              <div className="space-y-2 relative">
                <label htmlFor="portuguese-text" className="font-medium">Portuguese</label>
                <Textarea
                  id="portuguese-text"
                  placeholder="Translation will appear here..."
                  value={portugueseText}
                  readOnly
                  className="h-48 resize-none bg-muted"
                />
                 <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-8 right-2 h-8 w-8"
                  onClick={() => handleSpeak(portugueseText, 'pt-BR')}
                  disabled={!portugueseText}
                >
                  <Volume2 className="h-5 w-5" />
                  <span className="sr-only">Listen to Portuguese text</span>
                </Button>
              </div>
            </div>
            <TranslateButton />
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
