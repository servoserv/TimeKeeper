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
    if (todayRecord) {
        setInStatus(todayRecord.goingInStatus || 'Present');
        setOutStatus(todayRecord.goingOutStatus || 'Present');
        
        const reasonText = todayRecord.reason || '';
        if (todayRecord.goingInStatus === 'Other' && todayRecord.goingOutStatus === 'Other' && reasonText.includes('In:') && reasonText.includes('Out:')) {
          setInReason(reasonText.split('Out:')[0].replace('In:', '').trim());
          setOutReason(reasonText.split('Out:')[1].trim());
        } else if (todayRecord.goingInStatus === 'Other') {
          setInReason(reasonText);
        } else if (todayRecord.goingOutStatus === 'Other') {
          setOutReason(reasonText);
        } else {
            setInReason('');
            setOutReason('');
        }
    } else {
        // Reset state if there's no record for today
        setInStatus('Present');
        setOutStatus('Present');
        setInReason('');
        setOutReason('');
    }
  }, [todayRecord]);

  const handleSave = (type: 'in' | 'out') => {
    if (!firestore || !userId) return;

    const time = new Date();
    const todayDateStr = format(time, 'yyyy-MM-dd');
    const recordId = todayRecord?.id || `rec_${format(time, 'yyyyMMdd')}`;
    const docRef = doc(firestore, 'users', userId, 'attendanceRecords', recordId);
    
    // Use the state values that are currently set in the UI
    const currentInStatus = type === 'in' ? inStatus : (todayRecord?.goingInStatus || inStatus);
    const currentOutStatus = type === 'out' ? outStatus : (todayRecord?.goingOutStatus || outStatus);
    const currentInReason = type === 'in' ? inReason : (inStatus === 'Other' ? inReason : '');
    const currentOutReason = type === 'out' ? outReason : (outStatus === 'Other' ? outReason : '');

    const dataToUpdate: Partial<AttendanceRecord> = {
      ...(todayRecord || {}),
      id: recordId,
      date: todayDateStr,
      userId: userId,
    };
    
    if (type === 'in') {
      dataToUpdate.goingInStatus = inStatus;
      dataToUpdate.goingInTime = inStatus === 'Present' ? format(time, 'h:mm a') : null;
    } else { // type === 'out'
      dataToUpdate.goingOutStatus = outStatus;
      dataToUpdate.goingOutTime = outStatus === 'Present' ? format(time, 'h:mm a') : null;
    }
    
    let combinedReason: string | null = null;
    const finalInReason = currentInStatus === 'Other' ? currentInReason : (currentInStatus !== 'Present' ? currentInStatus : '');
    const finalOutReason = currentOutStatus === 'Other' ? currentOutReason : (currentOutStatus !== 'Present' ? currentOutStatus : '');

    if (finalInReason && finalOutReason) {
        combinedReason = `In: ${finalInReason}, Out: ${finalOutReason}`;
    } else if (finalInReason) {
        combinedReason = finalInReason;
    } else if (finalOutReason) {
        combinedReason = finalOutReason;
    }
    
    dataToUpdate.reason = combinedReason;
    
    const finalData: AttendanceRecord = {
      id: dataToUpdate.id || recordId,
      userId: dataToUpdate.userId || userId,
      date: dataToUpdate.date || todayDateStr,
      goingInStatus: dataToUpdate.goingInStatus || 'Present',
      goingInTime: dataToUpdate.goingInTime !== undefined ? dataToUpdate.goingInTime : null,
      goingOutStatus: dataToUpdate.goingOutStatus || 'Present',
      goingOutTime: dataToUpdate.goingOutTime !== undefined ? dataToUpdate.goingOutTime : null,
      reason: dataToUpdate.reason || null,
    };

    setDocumentNonBlocking(docRef, finalData, { merge: true });

    toast({
      title: `Status Saved: ${type === 'in' ? inStatus : outStatus}`,
      description: `Your ${type === 'in' ? 'Going In' : 'Going Out'} status has been updated.`,
    });
  };

  const renderAttendanceSection = (
    type: 'in' | 'out',
    status: AttendanceStatus,
    setStatus: (value: AttendanceStatus) => void,
    reason: string,
    setReason: (value: string) => void,
  ) => {
    
    const recordedStatus = type === 'in' ? todayRecord?.goingInStatus : todayRecord?.goingOutStatus;
    const recordedTime = type === 'in' ? todayRecord?.goingInTime : todayRecord?.goingOutTime;
    const recordedReason = (type === 'in' ? (todayRecord?.reason?.split('Out:')[0].replace('In:', '').trim()) : (todayRecord?.reason?.includes('Out:') ? todayRecord?.reason?.split('Out:')[1].trim() : todayRecord?.reason)) || '';
    
    const effectiveStatus = recordedStatus || 'Present';
    
    let isDirty = status !== effectiveStatus;
    if (status === 'Other') {
      const originalReason = type === 'in' ? (todayRecord?.goingInStatus === 'Other' ? recordedReason : '') : (todayRecord?.goingOutStatus === 'Other' ? recordedReason : '');
      isDirty = isDirty || reason !== originalReason;
    }

    return (
      <div className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-2">
            {type === 'in' ? <LogIn className="text-primary" /> : <LogOut className="text-primary" />}
            <h3 className="font-semibold">{type === 'in' ? 'Going In' : 'Going Out'} Attendance</h3>
        </div>
        
        {effectiveStatus === 'Present' && recordedTime ? (
          <div className="flex flex-col items-start gap-1 rounded-lg bg-primary/10 p-4">
            <span className="font-semibold text-primary">Marked as Present at:</span>
            <span className="font-mono text-2xl font-bold text-primary">{recordedTime}</span>
          </div>
        ) : null}

        {effectiveStatus !== 'Present' && !recordedTime ? (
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
        {renderAttendanceSection('in', inStatus, setInStatus, inReason, setInReason)}
        {renderAttendanceSection('out', outStatus, setOutStatus, outReason, setOutReason)}
      </CardContent>
    </Card>
  );
}
