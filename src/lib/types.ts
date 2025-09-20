import type { GenerateKnowledgeAssessmentOutput } from '@/ai/flows/generate-knowledge-assessment';
import type { EvaluateTopicUnderstandingOutput } from '@/ai/flows/evaluate-topic-understanding';
import { PersonalizedLearningPathOutput } from '@/ai/flows/personalize-learning-path';

export const STEMSubjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science'] as const;
export type STEMSubject = typeof STEMSubjects[number];

export const Genders = ['Male', 'Female', 'Other', 'Prefer not to say'] as const;
export type Gender = typeof Genders[number];

export interface UserInfo {
  name: string;
  email: string;
  age: number;
  gender: Gender;
  location: string;
  preferredStemSubject: STEMSubject;
}

export type Question = GenerateKnowledgeAssessmentOutput['questions'][0];

export interface Assessment {
  questions: Question[];
  userAnswers: string[];
  results?: EvaluateTopicUnderstandingOutput;
}

export type LearningTopic = PersonalizedLearningPathOutput['learningPath'][0];

export type LearningPath = PersonalizedLearningPathOutput;

export interface AppState {
  stage: 'userInfo' | 'assessment' | 'results' | 'learningPath';
  userInfo?: UserInfo;
  assessment?: Assessment;
  learningPath?: LearningPath;
  completedTopics: string[];
}

export type { EvaluateTopicUnderstandingOutput };
