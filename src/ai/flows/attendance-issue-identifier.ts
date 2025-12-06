'use server';

/**
 * @fileOverview AI-powered attendance issue identifier flow.
 *
 * - identifyAttendanceIssues - A function that analyzes attendance data and identifies students with concerning patterns.
 * - AttendanceIssueIdentifierInput - The input type for the identifyAttendanceIssues function.
 * - AttendanceIssueIdentifierOutput - The return type for the identifyAttendanceIssues function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AttendanceIssueIdentifierInputSchema = z.object({
  attendanceData: z.string().describe('Attendance data in JSON format.'),
});
export type AttendanceIssueIdentifierInput = z.infer<
  typeof AttendanceIssueIdentifierInputSchema
>;

const AttendanceIssueIdentifierOutputSchema = z.object({
  studentsWithIssues: z
    .array(
      z.object({
        studentId: z.string().describe('The ID of the student.'),
        issue: z.string().describe('The identified attendance issue.'),
        details: z.string().describe('Additional details about the issue.'),
      })
    )
    .describe('List of students with concerning attendance patterns.'),
});
export type AttendanceIssueIdentifierOutput = z.infer<
  typeof AttendanceIssueIdentifierOutputSchema
>;

export async function identifyAttendanceIssues(
  input: AttendanceIssueIdentifierInput
): Promise<AttendanceIssueIdentifierOutput> {
  return attendanceIssueIdentifierFlow(input);
}

const prompt = ai.definePrompt({
  name: 'attendanceIssueIdentifierPrompt',
  input: {schema: AttendanceIssueIdentifierInputSchema},
  output: {schema: AttendanceIssueIdentifierOutputSchema},
  prompt: `You are an AI assistant specialized in analyzing student attendance data to identify concerning patterns.

You will receive attendance data in JSON format. Your task is to analyze this data and identify students who exhibit concerning attendance patterns, such as frequent absences or tardiness trends.

For each student identified, provide the student ID, a brief description of the identified issue, and additional details about the issue.

Return the output in the following JSON format:

{ "studentsWithIssues": [ { "studentId": "", "issue": "", "details": "" } ] }

Here is the attendance data:
{{{attendanceData}}}`,
});

const attendanceIssueIdentifierFlow = ai.defineFlow(
  {
    name: 'attendanceIssueIdentifierFlow',
    inputSchema: AttendanceIssueIdentifierInputSchema,
    outputSchema: AttendanceIssueIdentifierOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
