import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { parse, set } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getAttendanceColor(type: 'in' | 'out', time: string | null): string {
  if (!time) {
    return 'bg-muted/20 text-muted-foreground';
  }

  try {
    const attendanceTime = parse(time, 'h:mm a', new Date());

    if (type === 'in') {
      const nineAM = set(new Date(), { hours: 9, minutes: 0, seconds: 0, milliseconds: 0 });
      const nine30AM = set(new Date(), { hours: 9, minutes: 30, seconds: 0, milliseconds: 0 });
      if (attendanceTime <= nineAM) {
        return 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200';
      }
      if (attendanceTime > nineAM && attendanceTime <= nine30AM) {
        return 'bg-orange-100 dark:bg-orange-900/50 text-orange-800 dark:text-orange-200';
      }
      return 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-200';
    }

    if (type === 'out') {
      const sixPM = set(new Date(), { hours: 18, minutes: 0, seconds: 0, milliseconds: 0 });
      const five30PM = set(new Date(), { hours: 17, minutes: 30, seconds: 0, milliseconds: 0 });
      if (attendanceTime >= sixPM) {
        return 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200';
      }
      if (attendanceTime >= five30PM && attendanceTime < sixPM) {
        return 'bg-orange-100 dark:bg-orange-900/50 text-orange-800 dark:text-orange-200';
      }
      return 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-200';
    }

    return 'bg-muted/20 text-muted-foreground';
  } catch (error) {
    console.error("Error parsing time:", error);
    return 'bg-muted/20 text-muted-foreground';
  }
}
