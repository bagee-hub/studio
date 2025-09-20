'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Assessment, Question } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { evaluateUnderstandingAction } from '@/app/actions';
import LoadingSpinner from './loading-spinner';
import { useToast } from '@/hooks/use-toast';
import { FileQuestion } from 'lucide-react';

const QuestionRenderer = ({
  question,
  userAnswer,
  onAnswerChange,
}: {
  question: Question;
  userAnswer: string;
  onAnswerChange: (answer: string) => void;
}) => {
    let options = question.options || [];
    if (question.type === 'true-false') {
        options = ['True', 'False'];
    }

  switch (question.type) {
    case 'multiple-choice':
    case 'true-false':
      return (
        <RadioGroup value={userAnswer} onValueChange={onAnswerChange} className="space-y-3">
          {options.map((option) => (
            <div key={option} className="flex items-center space-x-3">
              <RadioGroupItem value={option} id={option} />
              <Label htmlFor={option} className="font-normal text-base">
                {option}
              </Label>
            </div>
          ))}
        </RadioGroup>
      );
    case 'image-based':
      return (
        <div className="space-y-4">
          {question.imageUri && (
             <Image
                src={question.imageUri}
                alt="Question image"
                width={600}
                height={400}
                className="rounded-lg border object-cover"
              />
          )}
          <RadioGroup value={userAnswer} onValueChange={onAnswerChange} className="space-y-3">
            {question.options?.map((option) => (
              <div key={option} className="flex items-center space-x-3">
                <RadioGroupItem value={option} id={option} />
                <Label htmlFor={option} className="font-normal text-base">
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      );
    case 'text-input':
      return (
        <Textarea
          placeholder="Type your answer here..."
          value={userAnswer}
          onChange={(e) => onAnswerChange(e.target.value)}
          rows={4}
        />
      );
    default:
      return <p>Unsupported question type.</p>;
  }
};

type KnowledgeAssessmentProps = {
  assessment: Assessment;
  onCompleted: (assessment: Assessment) => void;
};


export default function KnowledgeAssessment({ assessment, onCompleted }: KnowledgeAssessmentProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>(new Array(assessment.questions.length).fill(''));
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const currentQuestion = assessment.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / assessment.questions.length) * 100;

  const handleAnswerChange = (answer: string) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < assessment.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const results = await evaluateUnderstandingAction({
        topic: 'General Knowledge', // This could be more specific in a real app
        questions: assessment.questions.map(q => q.questionText),
        userResponses: answers,
      });
      onCompleted({ ...assessment, userAnswers: answers, results });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not evaluate your assessment. Please try again.",
      });
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full animate-in fade-in-50 duration-500">
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="flex items-center gap-2 text-2xl font-headline">
                    <FileQuestion className="h-8 w-8 text-primary"/>
                    Knowledge Assessment
                </CardTitle>
                <CardDescription>Answer the following questions to the best of your ability.</CardDescription>
            </div>
            <div className="text-sm font-medium text-muted-foreground">
                Question {currentQuestionIndex + 1} of {assessment.questions.length}
            </div>
        </div>
        <Progress value={progress} className="mt-4" />
      </CardHeader>
      <CardContent className="min-h-[250px]">
        <h3 className="text-lg font-semibold mb-4">{currentQuestion.questionText}</h3>
        <QuestionRenderer
          question={currentQuestion}
          userAnswer={answers[currentQuestionIndex]}
          onAnswerChange={handleAnswerChange}
        />
      </CardContent>
      <CardFooter className="flex justify-end">
        {currentQuestionIndex < assessment.questions.length - 1 ? (
          <Button onClick={handleNext} disabled={!answers[currentQuestionIndex]}>
            Next
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={isLoading || !answers[currentQuestionIndex]} size="lg">
            {isLoading ? (
              <>
                <LoadingSpinner className="mr-2 h-4 w-4" />
                Evaluating...
              </>
            ) : (
              'Finish & See Results'
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
