'use server';

import { generateKnowledgeAssessment, GenerateKnowledgeAssessmentInput } from '@/ai/flows/generate-knowledge-assessment';
import { evaluateTopicUnderstanding, EvaluateTopicUnderstandingInput } from '@/ai/flows/evaluate-topic-understanding';
import { generatePersonalizedLearningPath, PersonalizedLearningPathInput } from '@/ai/flows/personalize-learning-path';

export async function generateAssessmentAction(input: GenerateKnowledgeAssessmentInput) {
  return await generateKnowledgeAssessment(input);
}

export async function evaluateUnderstandingAction(input: EvaluateTopicUnderstandingInput) {
  return await evaluateTopicUnderstanding(input);
}

export async function generateLearningPathAction(input: PersonalizedLearningPathInput) {
  return await generatePersonalizedLearningPath(input);
}
