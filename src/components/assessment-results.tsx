'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, BarChart3, Lightbulb } from 'lucide-react';
import type { EvaluateTopicUnderstandingOutput } from '@/ai/flows/evaluate-topic-understanding';
import type { UserInfo, LearningPath } from '@/lib/types';
import { generateLearningPathAction } from '@/app/actions';
import LoadingSpinner from './loading-spinner';
import { useToast } from '@/hooks/use-toast';

type AssessmentResultsProps = {
  results: EvaluateTopicUnderstandingOutput;
  userInfo: UserInfo;
  userAnswers: string[];
  onContinue: (learningPath: LearningPath) => void;
};

export default function AssessmentResults({ results, userInfo, userAnswers, onContinue }: AssessmentResultsProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGeneratePath = async () => {
    setIsLoading(true);
    try {
      const learningPath = await generateLearningPathAction({
        assessmentResults: results.overallUnderstanding,
        preferredStemSubject: userInfo.preferredStemSubject,
      });
      onContinue(learningPath);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not generate your learning path. Please try again.',
      });
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full animate-in fade-in-50 duration-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl font-headline">
          <BarChart3 className="h-8 w-8 text-primary" />
          Assessment Results
        </CardTitle>
        <CardDescription>
          Here is a breakdown of your performance and personalized feedback.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-accent-foreground" />
            Overall Understanding
          </h3>
          <p className="text-muted-foreground bg-secondary/50 p-4 rounded-md border">
            {results.overallUnderstanding}
          </p>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-2">Question Breakdown</h3>
          <Accordion type="single" collapsible className="w-full">
            {results.feedbackPerQuestion.map((item, index) => (
              <AccordionItem value={`item-${index}`} key={index}>
                <AccordionTrigger className="text-left">
                  <div className="flex items-center gap-3">
                    {item.isCorrect ? (
                      <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                    ) : (
                      <XCircle className="h-5 w-5 text-destructive shrink-0" />
                    )}
                    <span className="flex-1">Question {index + 1}: {item.question}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-3 pl-8">
                  <p>
                    <span className="font-semibold">Your answer:</span> {userAnswers[index] || 'No answer provided'}
                  </p>
                  <p className="bg-muted/50 p-3 rounded-md border text-muted-foreground">
                    <span className="font-semibold text-foreground">Feedback:</span> {item.feedback}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleGeneratePath} disabled={isLoading} size="lg" className="ml-auto">
          {isLoading ? (
            <>
              <LoadingSpinner className="mr-2 h-4 w-4" />
              Generating Your Path...
            </>
          ) : (
            'Generate My Learning Path'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
