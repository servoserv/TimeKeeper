'use client';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { AttendanceTable } from './attendance-table';
import type { AttendanceRecord, User } from '@/lib/types';
import { isToday, isThisMonth, parseISO } from 'date-fns';
import { ReportGenerator } from './report-generator';

interface AttendanceTabsProps {
  user: User;
  records: AttendanceRecord[];
}

export function AttendanceTabs({ user, records }: AttendanceTabsProps) {
  const todayRecords = records.filter((r) => isToday(parseISO(r.date)));
  const monthRecords = records.filter((r) => isThisMonth(parseISO(r.date)));

  return (
    <Tabs defaultValue="today" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="today">Today</TabsTrigger>
        <TabsTrigger value="month">Current Month</TabsTrigger>
        <TabsTrigger value="all">Complete Record</TabsTrigger>
      </TabsList>
      <TabsContent value="today" className="mt-4">
        <AttendanceTable records={todayRecords} />
      </TabsContent>
      <TabsContent value="month" className="mt-4 space-y-4">
        <div className="flex justify-end">
            <ReportGenerator user={user} records={monthRecords} />
        </div>
        <AttendanceTable records={monthRecords} />
      </TabsContent>
      <TabsContent value="all" className="mt-4 space-y-4">
        <div className="flex justify-end">
            <ReportGenerator user={user} records={records} />
        </div>
        <AttendanceTable records={records} />
      </TabsContent>
    </Tabs>
  );
}
