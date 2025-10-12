export type AttendanceStatus =
  | 'Present'
  | 'Absent'
  | 'Holiday'
  | 'Going to Shirdi stall'
  | 'Extra holiday (personal work)'
  | 'Serious health reasons'
  | 'Other';

export type AttendanceRecord = {
  id: string;
  date: string; // "yyyy-MM-dd"
  goingInStatus: AttendanceStatus;
  goingInTime: string | null; // "h:mm a"
  goingOutStatus: AttendanceStatus;
  goingOutTime: string | null; // "h:mm a"
  reason: string | null;
};

export const attendanceOptions: AttendanceStatus[] = [
  'Present',
  'Absent',
  'Holiday',
  'Going to Shirdi stall',
  'Extra holiday (personal work)',
  'Serious health reasons',
  'Other',
];

export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
};
