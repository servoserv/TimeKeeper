'use server';

/**
 * @fileOverview A flow for generating attendance summary reports.
 *
 * - generateAttendanceSummaryReport - A function that generates a report based on the user's attendance.
 * - AttendanceSummaryReportInput - The input type for the generateAttendanceSummaryReport function.
 * - AttendanceSummaryReportOutput - The return type for the generateAttendanceSummaryReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AttendanceSummaryReportInputSchema = z.object({
  userName: z.string().describe('The name of the user for whom to generate the report.'),
  month: z.string().describe('The month for which to generate the report (e.g., January, February).'),
  year: z.string().describe('The year for which to generate the report (e.g., 2024).'),
  attendanceRecords: z.string().describe('The attendance records in JSON format, including date, going in status, going in time, going out status, going out time, and reason.'),
});
export type AttendanceSummaryReportInput = z.infer<typeof AttendanceSummaryReportInputSchema>;

const AttendanceSummaryReportOutputSchema = z.object({
  report: z.string().describe('A summary report of the user attendance for the specified month and year.'),
});
export type AttendanceSummaryReportOutput = z.infer<typeof AttendanceSummaryReportOutputSchema>;

export async function generateAttendanceSummaryReport(input: AttendanceSummaryReportInput): Promise<AttendanceSummaryReportOutput> {
  return attendanceSummaryReportFlow(input);
}

const attendanceSummaryReportPrompt = ai.definePrompt({
  name: 'attendanceSummaryReportPrompt',
  input: {schema: AttendanceSummaryReportInputSchema},
  output: {schema: AttendanceSummaryReportOutputSchema},
  prompt: `You are an AI assistant specializing in generating attendance summary reports for employees.

  Based on the provided attendance records, generate a comprehensive summary report for the user, highlighting key trends and insights.
  The report should include:
  - Total days present.
  - Total days absent.
  - Average going in time.
  - Average going out time.
  - Any patterns of lateness or early departures.
  - Overall attendance performance for the month.
  - Any other notable observations based on the data.

  User Name: {{{userName}}}
  Month: {{{month}}}
  Year: {{{year}}}
  Attendance Records: {{{attendanceRecords}}}

  Please provide the report in a clear and concise manner.
  Output should be well formatted and easy to read.
  `,
});

const attendanceSummaryReportFlow = ai.defineFlow(
  {
    name: 'attendanceSummaryReportFlow',
    inputSchema: AttendanceSummaryReportInputSchema,
    outputSchema: AttendanceSummaryReportOutputSchema,
  },
  async input => {
    const {output} = await attendanceSummaryReportPrompt(input);
    return output!;
  }
);
