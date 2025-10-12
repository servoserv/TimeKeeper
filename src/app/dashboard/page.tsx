import { mockUser, mockAttendanceRecords } from '@/lib/data';
import { AttendanceMarker } from '@/components/dashboard/attendance-marker';
import { AttendanceTabs } from '@/components/dashboard/attendance-tabs';
import { isToday, parseISO } from 'date-fns';

export default function DashboardPage() {
  const todayRecord = mockAttendanceRecords.find((r) => isToday(parseISO(r.date)));
  
  return (
    <div className="flex flex-1 flex-col gap-8 p-4 md:p-8">
      <header>
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          Welcome back, {mockUser.name.split(' ')[0]}!
        </h1>
        <p className="text-muted-foreground">
          Here's your attendance overview. Let's make today productive.
        </p>
      </header>
      <main className="grid flex-1 items-start gap-8">
        <AttendanceMarker todayRecord={todayRecord} />
        <AttendanceTabs user={mockUser} records={mockAttendanceRecords} />
      </main>
    </div>
  );
}
