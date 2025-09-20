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

const QuestionSchema = z.object({
  type: z.enum(['multiple-choice', 'true-false', 'text-input']),
  questionText: z.string(),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string(),
});

const TopicSchema = z.object({
  title: z.string().describe('The title of the learning topic.'),
  content: z
    .string()
    .describe(
      'The learning content for the topic as a single Markdown string. The content should be rich and well-structured, using headings, lists, tables, and other markdown features to be clear and engaging.'
    ),
  evaluation: z
    .array(QuestionSchema)
    .describe('A set of questions to evaluate understanding of the topic.'),
});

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
    .array(TopicSchema)
    .describe(
      'A personalized learning path consisting of an array of topics, tailored to the user.'
    ),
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

Create a learning path using inquiry-based pedagogy, that is tailored to the user's assessed knowledge level and is appropriate to the provided subject. 

The learning path should be a series of topics. Each topic must contain:
1. A title.
2. Learning content as a single Markdown string. The content must be in well-structured Markdown format. Use headings (e.g., #, ##), lists (*), bold (**text**), italic (*text*), and tables to make the content clear, detailed, and engaging. The markdown should be clean and follow standard syntax. Ensure there are no empty lines inside the table markdown.
3. An evaluation section with 2-3 questions (multiple-choice, true-false, or text-input) to assess understanding of the topic.

The output must be a JSON object with a 'learningPath' field containing an array of these topic objects.`,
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
