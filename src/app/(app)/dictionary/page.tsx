'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { ArrowRight, ArrowLeftRight, Loader2, Volume2 } from 'lucide-react';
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

  const [direction, setDirection] = useState<'en-pt' | 'pt-en'>('en-pt');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');

  const sourceLang = direction === 'en-pt' ? 'English' : 'Portuguese';
  const targetLang = direction === 'en-pt' ? 'Portuguese' : 'English';
  const sourceLangCode = direction === 'en-pt' ? 'en-US' : 'pt-BR';
  const targetLangCode = direction === 'en-pt' ? 'pt-BR' : 'en-US';

  useEffect(() => {
    if (isPending) return;

    if (state.message === 'success' && state.translatedText) {
      setTranslatedText(state.translatedText);
    } else if (state.message === 'error' && state.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: state.error,
      });
    }
  }, [state, isPending, toast]);
  
  const handleInvert = () => {
    setDirection(prev => prev === 'en-pt' ? 'pt-en' : 'en-pt');
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  }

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
            <input type="hidden" name="direction" value={direction} />
            <div className="relative grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
              <div className="space-y-2">
                <label htmlFor="source-text" className="font-medium">
                  {sourceLang}
                </label>
                <Textarea
                  id="source-text"
                  name="text"
                  placeholder={`Enter text to translate from ${sourceLang}...`}
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  className="h-48 resize-none"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSpeak(sourceText, sourceLangCode)}
                  disabled={!sourceText}
                  className='w-full'
                >
                  <Volume2 className="h-5 w-5 mr-2" />
                  Listen
                </Button>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleInvert}
                className="self-center mx-auto md:mx-0"
              >
                <ArrowLeftRight className="h-5 w-5" />
                <span className="sr-only">Invert translation direction</span>
              </Button>

              <div className="space-y-2">
                <label htmlFor="translated-text" className="font-medium">
                  {targetLang}
                </label>
                <Textarea
                  id="translated-text"
                  placeholder="Translation will appear here..."
                  value={translatedText}
                  readOnly
                  className="h-48 resize-none bg-muted"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSpeak(translatedText, targetLangCode)}
                  disabled={!translatedText}
                  className='w-full'
                >
                  <Volume2 className="h-5 w-5 mr-2" />
                  Listen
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
