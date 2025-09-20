// src/ai/flows/personalize-learning-path.ts
'use server';

/**
 * @fileOverview Generates a personalized learning path based on user assessment results and preferred STEM subject.
 *
 * - generatePersonalizedLearningPath - A function that generates the personalized learning path.
 * - PersonalizedLearningPathInput - The input type for the generatePersonalizedLearningPath function.
 * - PersonalizedLearningPathOutput - The return type for the generatePersonalizedLearningPath function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedLearningPathInputSchema = z.object({
  assessmentResults: z
    .string()
    .describe("The user's knowledge assessment results as a string."),
  preferredStemSubject: z
    .string()
    .describe('The user selected preferred STEM subject.'),
});
export type PersonalizedLearningPathInput = z.infer<
  typeof PersonalizedLearningPathInputSchema
>;

const PersonalizedLearningPathOutputSchema = z.object({
  learningPath: z
    .string()
    .describe('A personalized learning path tailored to the user.'),
});
export type PersonalizedLearningPathOutput = z.infer<
  typeof PersonalizedLearningPathOutputSchema
>;

export async function generatePersonalizedLearningPath(
  input: PersonalizedLearningPathInput
): Promise<PersonalizedLearningPathOutput> {
  return generatePersonalizedLearningPathFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedLearningPathPrompt',
  input: {schema: PersonalizedLearningPathInputSchema},
  output: {schema: PersonalizedLearningPathOutputSchema},
  prompt: `You are an AI learning path generator. You will generate a personalized learning path for the user based on their assessment results and preferred STEM subject.

Assessment Results: {{{assessmentResults}}}
Preferred STEM Subject: {{{preferredStemSubject}}}

Create a learning path using inquiry-based pedagogy, that is tailored to the user's assessed knowledge level and is appropriate to the provided subject. The output should be a JSON object with a 'learningPath' field containing the markdown formatted learning path.`,
});

const generatePersonalizedLearningPathFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedLearningPathFlow',
    inputSchema: PersonalizedLearningPathInputSchema,
    outputSchema: PersonalizedLearningPathOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
