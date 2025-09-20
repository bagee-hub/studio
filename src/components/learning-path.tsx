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
import { Button } from './ui/button';
import type { LearningPath, LearningTopic, UserInfo, EvaluateTopicUnderstandingOutput } from '@/lib/types';
import { GraduationCap, Sparkles, BookOpen, CheckCircle, XCircle, Lightbulb } from 'lucide-react';
import KnowledgeAssessment from './knowledge-assessment';
import { evaluateUnderstandingAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import LoadingSpinner from './loading-spinner';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';

type LearningPathComponentProps = {
  learningPath: LearningPath;
  userInfo: UserInfo;
  onRestart: () => void;
};

type LearningStage = 'content' | 'evaluation' | 'results' | 'completed';

const SimpleMarkdownParser = ({ content }: { content: string }) => {
  if (!content || typeof content !== 'string') return null;

  const parseLine = (line: string) => {
    // Bold and Italic
    line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    line = line.replace(/\*(.*?)\*/g, '<em>$1</em>');
    return { __html: line };
  };
  
  const elements: JSX.Element[] = [];
  const lines = content.split('\n');

  let inTable = false;
  let tableRows: string[][] = [];
  
  lines.forEach((line, i) => {
      const trimmedLine = line.trim();
      
      if (trimmedLine.startsWith('|') && trimmedLine.endsWith('|')) {
          if (!inTable) {
              inTable = true;
          }
          const row = trimmedLine.split('|').slice(1, -1).map(cell => cell.trim());
          if (!row.every(cell => cell.match(/^-+$/))) {
            tableRows.push(row);
          }
      } else {
          if (inTable) {
              // End of table, render it
              if (tableRows.length > 0) {
                  const header = tableRows.shift();
                  elements.push(
                      <Table key={`table-${i}`} className="my-4">
                          <TableHeader>
                              <TableRow>
                                  {header?.map((cell, hIndex) => (
                                      <TableHead key={hIndex} dangerouslySetInnerHTML={parseLine(cell)} />
                                  ))}
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {tableRows.map((row, rIndex) => (
                                  <TableRow key={rIndex}>
                                      {row.map((cell, cIndex) => (
                                          <TableCell key={cIndex} dangerouslySetInnerHTML={parseLine(cell)} />
                                      ))}
                                  </TableRow>
                              ))}
                          </TableBody>
                      </Table>
                  );
              }
              inTable = false;
              tableRows = [];
          }

          // Handle other elements
          if (trimmedLine.startsWith('# ')) {
              elements.push(<h1 key={i} className="text-2xl font-extrabold mt-8 mb-4" dangerouslySetInnerHTML={parseLine(trimmedLine.substring(2))} />);
          } else if (trimmedLine.startsWith('## ')) {
              elements.push(<h2 key={i} className="text-xl font-bold mt-6 mb-3 border-b pb-2" dangerouslySetInnerHTML={parseLine(trimmedLine.substring(3))} />);
          } else if (trimmedLine.startsWith('### ')) {
              elements.push(<h3 key={i} className="text-lg font-semibold mt-4 mb-2" dangerouslySetInnerHTML={parseLine(trimmedLine.substring(4))} />);
          } else if (trimmedLine.startsWith('* ')) {
              elements.push(<li key={i} className="ml-5 list-disc" dangerouslySetInnerHTML={parseLine(trimmedLine.substring(2))} />);
          } else if (trimmedLine !== '') {
              elements.push(<p key={i} className="mb-2 text-muted-foreground" dangerouslySetInnerHTML={parseLine(trimmedLine)} />);
          }
      }
  });

  if (inTable && tableRows.length > 0) {
      const header = tableRows.shift();
      elements.push(
          <Table key={`table-end`} className="my-4">
              <TableHeader>
                  <TableRow>
                      {header?.map((cell, hIndex) => (
                          <TableHead key={hIndex} dangerouslySetInnerHTML={parseLine(cell)} />
                      ))}
                  </TableRow>
              </TableHeader>
              <TableBody>
                  {tableRows.map((row, rIndex) => (
                      <TableRow key={rIndex}>
                          {row.map((cell, cIndex) => (
                              <TableCell key={cIndex} dangerouslySetInnerHTML={parseLine(cell)} />
                          ))}
                      </TableRow>
                  ))}
              </TableBody>
          </Table>
      );
  }

  return (
    <div className="prose prose-sm dark:prose-invert max-w-none space-y-2">
      {elements}
    </div>
  );
};


export default function LearningPathComponent({ learningPath, onRestart, userInfo }: LearningPathComponentProps) {
  const [currentTopicIndex, setCurrentTopicIndex] = useState(0);
  const [stage, setStage] = useState<LearningStage>('content');
  const [topicResults, setTopicResults] = useState<EvaluateTopicUnderstandingOutput | null>(null);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  const currentTopic = learningPath?.learningPath?.[currentTopicIndex];

  if (!currentTopic) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Learning Path Complete!</CardTitle>
          <CardDescription>You have completed all the topics in your learning path.</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button onClick={onRestart}>Start Over</Button>
        </CardFooter>
      </Card>
    );
  }

  const handleStartEvaluation = () => {
    setStage('evaluation');
  };

  const handleEvaluationComplete = async (assessment: { questions: LearningTopic['evaluation'], userAnswers: string[] }) => {
    setIsLoading(true);
    try {
      const results = await evaluateUnderstandingAction({
        topic: currentTopic.title,
        questions: assessment.questions.map(q => q.questionText),
        userResponses: assessment.userAnswers,
      });
      setTopicResults(results);
      setUserAnswers(assessment.userAnswers);
      setStage('results');
    } catch (error) {
      console.error("Evaluation failed", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not evaluate your topic understanding. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextTopic = () => {
    if (currentTopicIndex < learningPath.learningPath.length - 1) {
      setCurrentTopicIndex(prev => prev + 1);
      setStage('content');
      setTopicResults(null);
      setUserAnswers([]);
    } else {
      setStage('completed');
    }
  };
  
  const renderContent = () => (
    <Card className="w-full animate-in fade-in-50 duration-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl font-headline">
          <BookOpen className="h-8 w-8 text-primary" />
          Topic: {currentTopic.title}
        </CardTitle>
        <CardDescription>
          Read through the material below and then start the evaluation.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-[300px]">
        <SimpleMarkdownParser content={currentTopic.content} />
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button onClick={handleStartEvaluation}>
          Start Evaluation
        </Button>
      </CardFooter>
    </Card>
  );

  const renderEvaluation = () => (
    <KnowledgeAssessment
      assessment={{ questions: currentTopic.evaluation, userAnswers: [] }}
      onCompleted={handleEvaluationComplete}
    />
  );

  const renderResults = () => {
    if (!topicResults) return <p>Loading results...</p>;
    
    // A simple check if the user passed. E.g., >50% correct.
    const correctAnswers = topicResults.feedbackPerQuestion.filter(f => f.isCorrect).length;
    const passThreshold = topicResults.feedbackPerQuestion.length / 2;
    const didPass = correctAnswers >= passThreshold;

    return (
      <Card className="w-full animate-in fade-in-50 duration-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl font-headline">
            {didPass ? <CheckCircle className="h-8 w-8 text-green-500" /> : <XCircle className="h-8 w-8 text-destructive" />}
            Evaluation Results: {currentTopic.title}
          </CardTitle>
          <CardDescription>
            {didPass ? "Great job! You've shown a good understanding of this topic." : "It looks like you could use a bit more review on this topic."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
           <div>
              <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-accent-foreground" />
                Overall Feedback
              </h3>
              <p className="text-muted-foreground bg-secondary/50 p-4 rounded-md border">
                {topicResults.overallUnderstanding}
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Question Breakdown</h3>
              <Accordion type="single" collapsible className="w-full">
                {topicResults.feedbackPerQuestion.map((item, index) => (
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
        <CardFooter className="flex justify-end gap-2">
            {!didPass && (
                <Button variant="outline" onClick={() => setStage('content')}>
                    Revisit Topic
                </Button>
            )}
            <Button onClick={handleNextTopic}>
                {currentTopicIndex < learningPath.learningPath.length - 1 ? "Continue to Next Topic" : "Finish Learning Path"}
            </Button>
        </CardFooter>
      </Card>
    );
  };
  
  const renderCompleted = () => (
     <Card className="w-full text-center p-8 animate-in fade-in-50 duration-500">
        <CardHeader>
            <div className="flex justify-center items-center mb-4">
                <GraduationCap className="h-16 w-16 text-primary"/>
            </div>
            <CardTitle className="text-3xl font-bold">Congratulations!</CardTitle>
            <CardDescription className="text-lg text-muted-foreground mt-2">
                You have successfully completed your personalized learning path.
            </CardDescription>
        </CardHeader>
        <CardContent>
            <p>We hope this has been a valuable learning experience. Keep exploring and learning!</p>
        </CardContent>
        <CardFooter className="flex justify-center">
            <Button onClick={onRestart} size="lg">Start a New Path</Button>
        </CardFooter>
     </Card>
  );

  if (isLoading) {
    return (
        <div className="flex justify-center items-center min-h-[400px]">
            <LoadingSpinner className="h-12 w-12"/>
            <p className="ml-4 text-muted-foreground">Evaluating your answers...</p>

        </div>
    )
  }

  switch(stage) {
    case 'content': return renderContent();
    case 'evaluation': return renderEvaluation();
    case 'results': return renderResults();
    case 'completed': return renderCompleted();
    default: return <p>An unexpected error occurred.</p>;
  }
}
