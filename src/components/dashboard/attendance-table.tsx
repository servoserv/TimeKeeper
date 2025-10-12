'use client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { AttendanceRecord } from '@/lib/types';
import { getAttendanceColor, cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { Badge } from '../ui/badge';
import { Clock, CalendarOff } from 'lucide-react';

type AttendanceTableProps = {
  records: AttendanceRecord[];
};

export function AttendanceTable({ records }: AttendanceTableProps) {
  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
        <CalendarOff className="h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">No Records Found</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          There are no attendance records for this period.
        </p>
      </div>
    );
  }

  const renderAttendanceCell = (status: string, time: string | null, type: 'in' | 'out') => {
    if (status !== 'Present') {
      return <Badge variant={status === 'Holiday' ? 'secondary' : 'outline'}>{status}</Badge>;
    }
    return (
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4 text-muted-foreground" />
        <span className="font-mono">{time || 'N/A'}</span>
      </div>
    );
  };

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[120px]">Date</TableHead>
            <TableHead>Going In</TableHead>
            <TableHead>Going Out</TableHead>
            <TableHead>Reason</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((record) => (
            <TableRow key={record.id}>
              <TableCell className="font-medium">
                {format(parseISO(record.date), 'EEE, MMM dd')}
              </TableCell>
              <TableCell className={cn('font-medium', getAttendanceColor('in', record.goingInTime))}>
                {renderAttendanceCell(record.goingInStatus, record.goingInTime, 'in')}
              </TableCell>
              <TableCell className={cn('font-medium', getAttendanceColor('out', record.goingOutTime))}>
                {renderAttendanceCell(record.goingOutStatus, record.goingOutTime, 'out')}
              </TableCell>
              <TableCell className="text-muted-foreground">{record.reason || '—'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
