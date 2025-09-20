'use server';

/**
 * @fileOverview Flow to evaluate user's understanding of a topic.
 *
 * - evaluateTopicUnderstanding - A function that evaluates the user's understanding of a topic.
 * - EvaluateTopicUnderstandingInput - The input type for the evaluateTopicUnderstanding function.
 * - EvaluateTopicUnderstandingOutput - The return type for the evaluateTopicUnderstanding function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluateTopicUnderstandingInputSchema = z.object({
  topic: z.string().describe('The topic the user has been learning about.'),
  userResponses: z
    .array(z.string())
    .describe('An array of user responses to questions about the topic.'),
  questions: z.array(z.string()).describe('An array of questions about the topic.'),
});
export type EvaluateTopicUnderstandingInput = z.infer<typeof EvaluateTopicUnderstandingInputSchema>;

const EvaluateTopicUnderstandingOutputSchema = z.object({
  overallUnderstanding: z
    .string()
    .describe(
      'An overall assessment of the users understanding of the topic, including areas of strength and weakness. Provide a rationale for your assessment based on the user responses.'
    ),
  feedbackPerQuestion: z
    .array(
      z.object({
        question: z.string().describe('The question that was asked.'),
        response: z.string().describe('The users response to the question.'),
        isCorrect: z.boolean().describe('Whether the user response was correct or not.'),
        feedback: z
          .string()
          .describe(
            'Specific feedback on the users response, including why it was correct or incorrect, and how they can improve.'
          ),
      })
    )
    .describe('Feedback on each question, identifying if the response was correct and why.'),
});
export type EvaluateTopicUnderstandingOutput = z.infer<typeof EvaluateTopicUnderstandingOutputSchema>;

export async function evaluateTopicUnderstanding(
  input: EvaluateTopicUnderstandingInput
): Promise<EvaluateTopicUnderstandingOutput> {
  return evaluateTopicUnderstandingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'evaluateTopicUnderstandingPrompt',
  input: {schema: EvaluateTopicUnderstandingInputSchema},
  output: {schema: EvaluateTopicUnderstandingOutputSchema},
  prompt: `You are an AI expert in evaluating user understanding of topics. Review the topic, questions, and user responses to evaluate the understanding of the topic.

Topic: {{{topic}}}

Questions and Responses:
{{#each questions}}
  Question: {{{this}}}
  Response: {{{../userResponses.[@index]}}}
{{/each}}

Provide an overall assessment of the users understanding of the topic. For each question, identify if the user response was correct, and provide feedback explaining why.

Ensure that the feedbackPerQuestion array aligns with the order of questions provided in the input.
`,
});

const evaluateTopicUnderstandingFlow = ai.defineFlow(
  {
    name: 'evaluateTopicUnderstandingFlow',
    inputSchema: EvaluateTopicUnderstandingInputSchema,
    outputSchema: EvaluateTopicUnderstandingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
