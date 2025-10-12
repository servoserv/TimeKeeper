'use client';
import { mockAttendanceRecords } from '@/lib/data';
import { AttendanceMarker } from '@/components/dashboard/attendance-marker';
import { AttendanceTabs } from '@/components/dashboard/attendance-tabs';
import { isToday, parseISO } from 'date-fns';
import { useUser } from '@/firebase';

export default function DashboardPage() {
  const { user } = useUser();
  const todayRecord = mockAttendanceRecords.find((r) => isToday(parseISO(r.date)));
  
  const userName = user?.displayName || user?.email?.split('@')[0] || 'User';

  return (
    <div className="flex flex-1 flex-col gap-8 p-4 md:p-8">
      <header>
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          Welcome back, {userName}!
        </h1>
        <p className="text-muted-foreground">
          Here's your attendance overview. Let's make today productive.
        </p>
      </header>
      <main className="grid flex-1 items-start gap-8">
        <AttendanceMarker todayRecord={todayRecord} />
        {user && <AttendanceTabs user={{id: user.uid, name: userName, email: user.email || '', avatarUrl: user.photoURL || ''}} records={mockAttendanceRecords} />}
      </main>
    </div>
  );
}
