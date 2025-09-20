'use server';

/**
 * @fileOverview Flow to suggest next learning topics based on user's progress.
 *
 * - suggestNextTopics - A function that suggests new topics.
 * - SuggestNextTopicsInput - The input type for the suggestNextTopics function.
 * - SuggestNextTopicsOutput - The return type for the suggestNextTopics function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestNextTopicsInputSchema = z.object({
  preferredStemSubject: z.string().describe("The user's preferred STEM subject."),
  completedTopics: z
    .array(z.string())
    .describe('An array of topics the user has already completed.'),
});
export type SuggestNextTopicsInput = z.infer<typeof SuggestNextTopicsInputSchema>;

const SuggestNextTopicsOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe(
      'A list of 3-5 new, more advanced topic suggestions that logically follow the completed topics.'
    ),
});
export type SuggestNextTopicsOutput = z.infer<typeof SuggestNextTopicsOutputSchema>;

export async function suggestNextTopics(
  input: SuggestNextTopicsInput
): Promise<SuggestNextTopicsOutput> {
  return suggestNextTopicsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestNextTopicsPrompt',
  input: {schema: SuggestNextTopicsInputSchema},
  output: {schema: SuggestNextTopicsOutputSchema},
  prompt: `You are an AI learning path generator. Your task is to suggest the next set of learning topics for a user based on their preferred subject and the topics they have already completed.

  Preferred STEM Subject: {{{preferredStemSubject}}}
  
  Completed Topics:
  {{#each completedTopics}}
  - {{{this}}}
  {{/each}}
  
  Based on the completed topics, generate a list of 3-5 new, slightly more advanced topics that create a logical and progressive learning path. The new topics should build upon the knowledge from the completed ones. Do not repeat any topics from the completed list.`,
});

const suggestNextTopicsFlow = ai.defineFlow(
  {
    name: 'suggestNextTopicsFlow',
    inputSchema: SuggestNextTopicsInputSchema,
    outputSchema: SuggestNextTopicsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
