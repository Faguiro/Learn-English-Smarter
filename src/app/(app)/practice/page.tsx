'use client';

import { useState, useRef, useEffect, useActionState, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { Loader2, Mic, Send, Bot, User, AlertCircle, Sparkles, Volume2, Wand2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { converseAction, pronunciationFeedbackAction, generatePracticeTextAction } from './actions';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface Message {
  role: 'user' | 'bot';
  text: string;
}

function ChatSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="icon" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
    </Button>
  );
}

function PronunciationSubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
        {pending ? (
            <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Analyzing...
            </>
        ) : (
            <>
            <Sparkles className="mr-2 h-4 w-4" />
            Get Feedback
            </>
        )}
        </Button>
    );
}

export default function PracticePage() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [context, setContext] = useState<string>('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const [conversationState, converseFormAction] = useActionState(converseAction, { message: '' });

  useEffect(() => {
    if (conversationState.response) {
      setMessages((prev) => [...prev, { role: 'bot', text: conversationState.response! }]);
      setContext(conversationState.updatedContext || '');
    }
    if(conversationState.message && conversationState.message !== 'success') {
        toast({
            variant: "destructive",
            title: "Conversation Error",
            description: conversationState.message,
        })
    }
  }, [conversationState, toast]);

  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div');
        if (viewport) {
            viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
        }
    }
  }, [messages]);

  const [pronunciationState, pronunciationFormAction] = useActionState(pronunciationFeedbackAction, { message: ''});
  const [isRecording, setIsRecording] = useState(false);
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [practiceText, setPracticeText] = useState('');
  const [isGeneratingText, startTextGeneration] = useTransition();

  const handleRecord = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        const audioChunks: Blob[] = [];
        mediaRecorder.ondataavailable = (event) => {
          audioChunks.push(event.data);
        };
        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = () => {
            setAudioDataUri(reader.result as string);
          };
          stream.getTracks().forEach(track => track.stop());
        };
        mediaRecorder.start();
        setIsRecording(true);
      } catch (err) {
        toast({
            variant: "destructive",
            title: "Microphone Error",
            description: "Could not access microphone. Please check permissions.",
        })
      }
    }
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    } else {
      toast({
        variant: "destructive",
        title: "Unsupported Browser",
        description: "Your browser does not support text-to-speech.",
      });
    }
  };
  
  const handleGeneratePracticeText = () => {
    startTextGeneration(async () => {
        const result = await generatePracticeTextAction();
        if ('text' in result) {
            setPracticeText(result.text);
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
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>AI Conversation Practice</CardTitle>
            <CardDescription>Chat with our AI tutor to improve your English.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col h-[60vh]">
            <ScrollArea className="flex-grow pr-4" ref={scrollAreaRef}>
              <div className="space-y-4">
                {messages.map((msg, index) => (
                  <div key={index} className={cn('flex items-start gap-3', msg.role === 'user' ? 'justify-end' : '')}>
                    {msg.role === 'bot' && <Bot className="h-8 w-8 text-primary" />}
                    <div className={cn('group rounded-lg px-4 py-2 max-w-[80%] relative', msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                      <p>{msg.text}</p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute -bottom-2 -right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleSpeak(msg.text)}
                      >
                        <Volume2 className="h-4 w-4" />
                        <span className="sr-only">Listen</span>
                      </Button>
                    </div>
                    {msg.role === 'user' && <User className="h-8 w-8" />}
                  </div>
                ))}
              </div>
            </ScrollArea>
            <form action={async (formData) => {
                const message = formData.get("message") as string;
                if (!message) return;
                setMessages(prev => [...prev, { role: 'user', text: message }]);
                converseFormAction(formData);
                (document.getElementById('message-input') as HTMLInputElement).value = '';
            }} className="mt-4 flex gap-2">
                <Input name="message" id="message-input" placeholder="Type your message..." autoComplete="off" />
                <input type="hidden" name="context" value={context || ''} />
                <ChatSubmitButton />
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pronunciation Feedback</CardTitle>
            <CardDescription>Record yourself and get instant feedback from our AI.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={pronunciationFormAction} className="space-y-4">
                <div className="relative">
                    <Textarea 
                        name="targetText" 
                        placeholder="Type or paste the text you want to practice..." 
                        required 
                        value={practiceText}
                        onChange={(e) => setPracticeText(e.target.value)}
                        className="pr-24"
                    />
                    <div className='absolute top-2 right-2 flex gap-1'>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleSpeak(practiceText)}
                        disabled={!practiceText}
                      >
                        <Volume2 className="h-4 w-4" />
                        <span className="sr-only">Listen to Text</span>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={handleGeneratePracticeText}
                        disabled={isGeneratingText}
                      >
                        {isGeneratingText ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Wand2 className="h-4 w-4" />
                        )}
                        <span className="sr-only">Generate Text</span>
                      </Button>
                    </div>
                </div>
                <input type="hidden" name="audioDataUri" value={audioDataUri || ''} />
                <div className="flex items-center gap-4">
                    <Button type="button" variant={isRecording ? "destructive" : "outline"} onClick={handleRecord}>
                        <Mic className="mr-2 h-4 w-4" />
                        {isRecording ? 'Stop Recording' : 'Record Audio'}
                    </Button>
                    {audioDataUri && <p className="text-sm text-muted-foreground">Audio recorded!</p>}
                </div>
                
                <div className="flex items-center space-x-2">
                    <Checkbox id="translate" name="translateToPortuguese" />
                    <Label htmlFor="translate" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        Translate feedback to Portuguese
                    </Label>
                </div>

                <PronunciationSubmitButton />

                {pronunciationState.message && pronunciationState.message !== 'success' && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{pronunciationState.message}</AlertDescription>
                    </Alert>
                )}

                {pronunciationState.feedback && (
                    <Alert>
                        <Sparkles className="h-4 w-4" />
                        <AlertTitle>Pronunciation Feedback</AlertTitle>
                        <AlertDescription className="whitespace-pre-wrap">{pronunciationState.feedback}</AlertDescription>
                    </Alert>
                )}
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
