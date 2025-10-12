import type { User, AttendanceRecord, AttendanceStatus } from './types';
import { PlaceHolderImages } from './placeholder-images';
import { format, subDays, subMonths, startOfMonth, eachDayOfInterval, getMonth } from 'date-fns';

const avatar = PlaceHolderImages.find(img => img.id === 'user-avatar-1');

export const mockUser: User = {
  id: 'user_1',
  name: 'Alex Doe',
  email: 'alex.doe@example.com',
  avatarUrl: avatar?.imageUrl || 'https://picsum.photos/seed/100/100/100',
};

const getRandomTime = (startHour: number, endHour: number): string => {
  const date = new Date();
  const hour = Math.floor(Math.random() * (endHour - startHour + 1)) + startHour;
  const minute = Math.floor(Math.random() * 60);
  date.setHours(hour, minute);
  return format(date, 'h:mm a');
};

const generateMockRecord = (date: Date): AttendanceRecord => {
  const day = date.getDay();
  let status: AttendanceStatus = 'Present';
  let goingInTime: string | null = getRandomTime(8, 10);
  let goingOutTime: string | null = getRandomTime(17, 19);
  let reason: string | null = null;

  const randomChoice = Math.random();

  if (day === 0 || day === 6) { // Weekend
    status = 'Holiday';
    goingInTime = null;
    goingOutTime = null;
  } else if (randomChoice < 0.05) { // 5% chance of being absent
    status = 'Absent';
    goingInTime = null;
    goingOutTime = null;
    reason = 'Felt unwell';
  } else if (randomChoice < 0.1) { // 5% chance of other reasons
    status = 'Extra holiday (personal work)';
    goingInTime = null;
    goingOutTime = null;
  } else if (randomChoice < 0.12) {
    status = 'Serious health reasons';
    goingInTime = null;
    goingOutTime = null;
  }

  if (status !== 'Present') {
      goingInTime = null;
      goingOutTime = null;
  }

  return {
    id: `rec_${format(date, 'yyyyMMdd')}`,
    date: format(date, 'yyyy-MM-dd'),
    goingInStatus: status,
    goingInTime,
    goingOutStatus: status,
    goingOutTime,
    reason,
  };
};

const today = new Date();
const threeMonthsAgo = startOfMonth(subMonths(today, 3));
const dateInterval = { start: threeMonthsAgo, end: today };

export const mockAttendanceRecords: AttendanceRecord[] = eachDayOfInterval(dateInterval)
  .map(date => generateMockRecord(date))
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
