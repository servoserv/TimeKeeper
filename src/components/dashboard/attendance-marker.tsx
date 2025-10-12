'use client';
import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { attendanceOptions, type AttendanceStatus, type AttendanceRecord } from '@/lib/types';
import { format } from 'date-fns';
import { LogIn, LogOut, Save } from 'lucide-react';

interface AttendanceMarkerProps {
  todayRecord: AttendanceRecord | undefined;
}

export function AttendanceMarker({ todayRecord }: AttendanceMarkerProps) {
  const { toast } = useToast();
  
  const [inStatus, setInStatus] = useState<AttendanceStatus>(todayRecord?.goingInStatus || 'Present');
  const [outStatus, setOutStatus] = useState<AttendanceStatus>(todayRecord?.goingOutStatus || 'Present');
  const [inReason, setInReason] = useState(todayRecord?.reason || '');
  const [outReason, setOutReason] = useState(todayRecord?.reason || '');
  
  const handleMarkAttendance = (type: 'in' | 'out') => {
    const status = type === 'in' ? inStatus : outStatus;
    const time = format(new Date(), 'h:mm a');
    
    toast({
      title: `Attendance Marked: ${status}`,
      description: `Your ${type === 'in' ? 'Going In' : 'Going Out'} time has been recorded as ${time}.`,
    });
  };

  const handleSaveStatus = (type: 'in' | 'out') => {
    const status = type === 'in' ? inStatus : outStatus;
    toast({
      title: `Status Saved: ${status}`,
      description: `Your ${type === 'in' ? 'Going In' : 'Going Out'} status has been updated.`,
    });
  };

  const renderAttendanceSection = (
    type: 'in' | 'out',
    status: AttendanceStatus,
    setStatus: (value: AttendanceStatus) => void,
    reason: string,
    setReason: (value: string) => void,
    recordedTime: string | null,
    recordedStatus: AttendanceStatus
  ) => {
    const isMarked = recordedTime && recordedStatus === 'Present';

    return (
      <div className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-2">
            {type === 'in' ? <LogIn className="text-primary" /> : <LogOut className="text-primary" />}
            <h3 className="font-semibold">{type === 'in' ? 'Going In' : 'Going Out'} Attendance</h3>
        </div>
        {isMarked ? (
          <div className="flex flex-col items-start gap-1 rounded-lg bg-primary/10 p-4 text-primary-foreground">
            <span className="font-semibold text-primary">Marked as Present at:</span>
            <span className="font-mono text-2xl font-bold text-primary">{recordedTime}</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Select
              value={status}
              onValueChange={(value) => setStatus(value as AttendanceStatus)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {attendanceOptions.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {status === 'Other' && (
              <Input
                placeholder="Specify reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            )}
          </div>
        )}
        
        {recordedStatus !== 'Present' && !isMarked && (
             <div className="text-sm text-muted-foreground p-2 bg-muted/50 rounded-md">Status: <span className="font-semibold">{recordedStatus}</span></div>
        )}

        {!isMarked && status === 'Present' && recordedStatus === 'Present' && (
          <Button onClick={() => handleMarkAttendance(type)} className="w-full md:w-auto">
            <Save className="mr-2 h-4 w-4" />
            Mark {type === 'in' ? 'Going In' : 'Going Out'}
          </Button>
        )}

        {!isMarked && status !== 'Present' && (
          <Button onClick={() => handleSaveStatus(type)} className="w-full md:w-auto" variant="secondary">
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        )}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Today's Attendance</CardTitle>
        <CardDescription>
          {format(new Date(), 'EEEE, MMMM dd, yyyy')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {renderAttendanceSection('in', inStatus, setInStatus, inReason, setInReason, todayRecord?.goingInTime || null, todayRecord?.goingInStatus || 'Present')}
        {renderAttendanceSection('out', outStatus, setOutStatus, outReason, setOutReason, todayRecord?.goingOutTime || null, todayRecord?.goingOutStatus || 'Present')}
      </CardContent>
    </Card>
  );
}
