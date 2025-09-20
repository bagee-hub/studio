'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a dynamic knowledge assessment using AI.
 *
 * The flow takes user information and generates a set of questions tailored to their background and preferred STEM subject.
 * It exports:
 *   - `generateKnowledgeAssessment`: The main function to trigger the knowledge assessment generation.
 *   - `GenerateKnowledgeAssessmentInput`: The input type for the `generateKnowledgeAssessment` function.
 *   - `GenerateKnowledgeAssessmentOutput`: The output type for the `generateKnowledgeAssessment` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateImage } from './generate-image';

const GenerateKnowledgeAssessmentInputSchema = z.object({
  name: z.string().describe("The user's name."),
  email: z.string().email().describe("The user's email."),
  age: z.number().describe("The user's age."),
  gender: z.string().describe("The user's gender."),
  location: z.string().describe("The user's location."),
  preferredStemSubject: z
    .string()
    .describe("The user's preferred STEM subject."),
});
export type GenerateKnowledgeAssessmentInput = z.infer<
  typeof GenerateKnowledgeAssessmentInputSchema
>;

const QuestionSchema = z.object({
  type: z.enum(['multiple-choice', 'true-false', 'image-based', 'text-input']),
  questionText: z.string(),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string(),
  imageUri: z.string().optional(),
  imageGenerationPrompt: z.string().optional().describe('A prompt to generate an image for an image-based question.')
});

const GenerateKnowledgeAssessmentOutputSchema = z.object({
  questions: z.array(QuestionSchema).describe('A set of dynamically generated questions to assess the user knowledge.'),
});
export type GenerateKnowledgeAssessmentOutput = z.infer<
  typeof GenerateKnowledgeAssessmentOutputSchema
>;

export async function generateKnowledgeAssessment(
  input: GenerateKnowledgeAssessmentInput
): Promise<GenerateKnowledgeAssessmentOutput> {
  return generateKnowledgeAssessmentFlow(input);
}

const generateKnowledgeAssessmentPrompt = ai.definePrompt({
  name: 'generateKnowledgeAssessmentPrompt',
  input: {schema: GenerateKnowledgeAssessmentInputSchema},
  output: {schema: GenerateKnowledgeAssessmentOutputSchema},
  prompt: `You are an AI-powered educational tool designed to assess a user's knowledge in their preferred STEM subject.

  Generate a dynamic set of questions based on the following user information:

  Name: {{{name}}}
  Email: {{{email}}}
  Age: {{{age}}}
  Gender: {{{gender}}}
  Location: {{{location}}}
  Preferred STEM Subject: {{{preferredStemSubject}}}

  The questions should be a mix of multiple-choice, true/false, image-based (if applicable), and text-input types.
  
  For image-based questions, you MUST provide an 'imageGenerationPrompt' that describes the image to be generated. For example, for a biology question about cells, a good prompt would be 'A diagram of an animal cell with major organelles labeled'.
  You MUST NOT provide an 'imageUri' in your response.

  Ensure that the questions are appropriate for the user's age and preferred subject.

  The output should be a JSON object containing an array of questions.
  `,
});

const generateKnowledgeAssessmentFlow = ai.defineFlow(
  {
    name: 'generateKnowledgeAssessmentFlow',
    inputSchema: GenerateKnowledgeAssessmentInputSchema,
    outputSchema: GenerateKnowledgeAssessmentOutputSchema,
  },
  async input => {
    const {output} = await generateKnowledgeAssessmentPrompt(input);
    if (!output) {
      throw new Error('Failed to generate assessment questions.');
    }

    const imageGenerationPromises = output.questions.map(async (question) => {
      if (question.type === 'image-based' && question.imageGenerationPrompt) {
        try {
          const imageResult = await generateImage(question.imageGenerationPrompt);
          question.imageUri = imageResult.imageDataUri;
        } catch (error) {
          console.error(`Failed to generate image for question: "${question.questionText}". Using placeholder.`, error);
          // Fallback to a placeholder if image generation fails
          question.imageUri = 'https://picsum.photos/seed/placeholder/600/400';
        }
      }
      return question;
    });

    output.questions = await Promise.all(imageGenerationPromises);
    
    return output;
  }
);
