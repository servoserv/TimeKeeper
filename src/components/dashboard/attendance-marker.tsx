'use client';
import { useState, useEffect } from 'react';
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
import { useFirestore, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';

interface AttendanceMarkerProps {
  todayRecord: AttendanceRecord | undefined;
  userId: string;
}

export function AttendanceMarker({ todayRecord, userId }: AttendanceMarkerProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  
  const [inStatus, setInStatus] = useState<AttendanceStatus>('Present');
  const [outStatus, setOutStatus] = useState<AttendanceStatus>('Present');
  const [inReason, setInReason] = useState('');
  const [outReason, setOutReason] = useState('');

  useEffect(() => {
    setInStatus(todayRecord?.goingInStatus || 'Present');
    setOutStatus(todayRecord?.goingOutStatus || 'Present');
    // Combine reasons for "Other" status
    if (todayRecord?.goingInStatus === 'Other') {
      setInReason(todayRecord.reason || '');
    }
    if (todayRecord?.goingOutStatus === 'Other') {
      setOutReason(todayRecord.reason || '');
    }
  }, [todayRecord]);

  const handleSave = (type: 'in' | 'out') => {
    if (!firestore || !userId) return;

    const status = type === 'in' ? inStatus : outStatus;
    const reason = type === 'in' ? inReason : outReason;
    const time = new Date();

    const todayDateStr = format(time, 'yyyy-MM-dd');
    const recordId = todayRecord?.id || `rec_${format(time, 'yyyyMMdd')}`;
    const docRef = doc(firestore, 'users', userId, 'attendanceRecords', recordId);
    
    let reasonToSave: string | null = null;
    if (inStatus !== 'Present' && outStatus !== 'Present') {
      reasonToSave = `In: ${inReason || inStatus}, Out: ${outReason || outStatus}`;
    } else if (inStatus !== 'Present') {
      reasonToSave = inReason || inStatus;
    } else if (outStatus !== 'Present') {
      reasonToSave = outReason || outStatus;
    }

    const dataToUpdate: Partial<AttendanceRecord> = {
      id: recordId,
      date: todayDateStr,
      userId: userId,
      ...todayRecord, // spread existing record first
      ...(type === 'in' && { 
          goingInStatus: status, 
          goingInTime: status === 'Present' ? format(time, 'h:mm a') : null,
      }),
      ...(type === 'out' && { 
          goingOutStatus: status, 
          goingOutTime: status === 'Present' ? format(time, 'h:mm a') : null,
      }),
      reason: reasonToSave,
    };
    
    const finalData: AttendanceRecord = {
      id: dataToUpdate.id || recordId,
      userId: dataToUpdate.userId || userId,
      date: dataToUpdate.date || todayDateStr,
      goingInStatus: dataToUpdate.goingInStatus || 'Present',
      goingInTime: dataToUpdate.goingInTime !== undefined ? dataToUpdate.goingInTime : todayRecord?.goingInTime || null,
      goingOutStatus: dataToUpdate.goingOutStatus || 'Present',
      goingOutTime: dataToUpdate.goingOutTime !== undefined ? dataToUpdate.goingOutTime : todayRecord?.goingOutTime || null,
      reason: dataToUpdate.reason,
    }

    setDocumentNonBlocking(docRef, finalData, { merge: true });

    if (status === 'Present') {
       toast({
        title: `Attendance Marked: Present`,
        description: `Your ${type === 'in' ? 'Going In' : 'Going Out'} time has been recorded.`,
      });
    } else {
      toast({
        title: `Status Saved: ${status}`,
        description: `Your ${type === 'in' ? 'Going In' : 'Going Out'} status has been updated.`,
      });
    }
  };

  const renderAttendanceSection = (
    type: 'in' | 'out',
    status: AttendanceStatus,
    setStatus: (value: AttendanceStatus) => void,
    reason: string,
    setReason: (value: string) => void,
    recordedTime: string | null,
    recordedStatus: AttendanceStatus | undefined
  ) => {
    const effectiveStatus = recordedStatus || 'Present';
    const isDirty = status !== effectiveStatus || (status === 'Other' && reason !== (type === 'in' ? todayRecord?.reason : todayRecord?.reason));

    return (
      <div className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-2">
            {type === 'in' ? <LogIn className="text-primary" /> : <LogOut className="text-primary" />}
            <h3 className="font-semibold">{type === 'in' ? 'Going In' : 'Going Out'} Attendance</h3>
        </div>
        
        {effectiveStatus === 'Present' && recordedTime ? (
          <div className="flex flex-col items-start gap-1 rounded-lg bg-primary/10 p-4 text-primary-foreground">
            <span className="font-semibold text-primary">Marked as Present at:</span>
            <span className="font-mono text-2xl font-bold text-primary">{recordedTime}</span>
          </div>
        ) : null}

        {effectiveStatus !== 'Present' ? (
          <div className="text-sm text-muted-foreground p-2 bg-muted/50 rounded-md">Current Status: <span className="font-semibold">{effectiveStatus}</span></div>
        ) : null}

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
        
        {isDirty && (
          <Button onClick={() => handleSave(type)} className="w-full md:w-auto">
            <Save className="mr-2 h-4 w-4" />
            Save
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
        {renderAttendanceSection('in', inStatus, setInStatus, inReason, setInReason, todayRecord?.goingInTime || null, todayRecord?.goingInStatus)}
        {renderAttendanceSection('out', outStatus, setOutStatus, outReason, setOutReason, todayRecord?.goingOutTime || null, todayRecord?.goingOutStatus)}
      </CardContent>
    </Card>
  );
}
