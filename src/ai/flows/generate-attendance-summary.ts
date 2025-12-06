'use server';

/**
 * @fileOverview A flow for generating a summary of attendance trends for a class using AI.
 *
 * - generateAttendanceSummary - A function that generates the attendance summary.
 * - GenerateAttendanceSummaryInput - The input type for the generateAttendanceSummary function.
 * - GenerateAttendanceSummaryOutput - The return type for the generateAttendanceSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAttendanceSummaryInputSchema = z.object({
  attendanceData: z
    .string()
    .describe('The attendance data for the class in JSON format.'),
  className: z.string().describe('The name of the class.'),
  teacherName: z.string().describe('The name of the teacher.'),
});
export type GenerateAttendanceSummaryInput = z.infer<typeof GenerateAttendanceSummaryInputSchema>;

const GenerateAttendanceSummaryOutputSchema = z.object({
  summary: z.string().describe('A summary of the attendance trends for the class.'),
});
export type GenerateAttendanceSummaryOutput = z.infer<typeof GenerateAttendanceSummaryOutputSchema>;

export async function generateAttendanceSummary(
  input: GenerateAttendanceSummaryInput
): Promise<GenerateAttendanceSummaryOutput> {
  return generateAttendanceSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAttendanceSummaryPrompt',
  input: {schema: GenerateAttendanceSummaryInputSchema},
  output: {schema: GenerateAttendanceSummaryOutputSchema},
  prompt: `You are an AI assistant that helps teachers understand their class\'s attendance trends.

You are provided with attendance data in JSON format, the class name, and the teacher\'s name.

Based on this information, generate a summary of the attendance trends for the class, highlighting key statistics and potential areas of concern.

Attendance Data: {{{attendanceData}}}
Class Name: {{{className}}}
Teacher Name: {{{teacherName}}}`,
});

const generateAttendanceSummaryFlow = ai.defineFlow(
  {
    name: 'generateAttendanceSummaryFlow',
    inputSchema: GenerateAttendanceSummaryInputSchema,
    outputSchema: GenerateAttendanceSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
