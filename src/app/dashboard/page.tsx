'use client';
import { AttendanceMarker } from '@/components/dashboard/attendance-marker';
import { AttendanceTabs } from '@/components/dashboard/attendance-tabs';
import { isToday, parseISO } from 'date-fns';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { AttendanceRecord } from '@/lib/types';
import { Loader } from 'lucide-react';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const attendanceRecordsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'attendanceRecords');
  }, [firestore, user]);

  const { data: attendanceRecords, isLoading: isRecordsLoading } = useCollection<AttendanceRecord>(attendanceRecordsQuery);

  if (isUserLoading || isRecordsLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader className="animate-spin" />
      </div>
    );
  }

  const todayRecord = attendanceRecords?.find((r) => isToday(parseISO(r.date)));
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
        {user && <AttendanceMarker todayRecord={todayRecord} userId={user.uid} />}
        {user && <AttendanceTabs user={{id: user.uid, name: userName, email: user.email || '', avatarUrl: user.photoURL || ''}} records={attendanceRecords || []} />}
      </main>
    </div>
  );
}
