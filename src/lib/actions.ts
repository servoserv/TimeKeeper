'use server';

import { generateAttendanceSummaryReport, AttendanceSummaryReportInput } from '@/ai/flows/attendance-summary-reports';
import type { AttendanceRecord, User } from './types';
import { format } from 'date-fns';

export async function getAttendanceReportAction(
  user: User,
  records: AttendanceRecord[]
): Promise<{ report: string } | { error: string }> {
  if (!records || records.length === 0) {
    return { error: 'No attendance records available to generate a report.' };
  }

  try {
    const reportMonth = format(new Date(records[0].date), 'MMMM');
    const reportYear = format(new Date(records[0].date), 'yyyy');

    const attendanceRecordsString = JSON.stringify(
      records.map(r => ({
        date: r.date,
        goingInStatus: r.goingInStatus,
        goingInTime: r.goingInTime,
        goingOutStatus: r.goingOutStatus,
        goingOutTime: r.goingOutTime,
        reason: r.reason,
      }))
    );
    
    const input: AttendanceSummaryReportInput = {
        userName: user.name,
        month: reportMonth,
        year: reportYear,
        attendanceRecords: attendanceRecordsString,
    };

    const result = await generateAttendanceSummaryReport(input);

    return result;

  } catch (error) {
    console.error('Error generating attendance report:', error);
    return { error: 'Failed to generate attendance report. Please try again later.' };
  }
}
