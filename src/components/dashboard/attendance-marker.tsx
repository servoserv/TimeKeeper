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
        let inReasonText = '';
        let outReasonText = '';

        if (reasonText.includes('In:') && reasonText.includes('Out:')) {
            inReasonText = reasonText.split('Out:')[0].replace('In:', '').trim();
            outReasonText = reasonText.split('Out:')[1].trim();
        } else if (reasonText.includes('In:')) {
            inReasonText = reasonText.replace('In:', '').trim();
        } else if (reasonText.includes('Out:')) {
            outReasonText = reasonText.replace('Out:', '').trim();
        } else {
             if (todayRecord.goingInStatus !== 'Present' && todayRecord.goingOutStatus !== 'Present') {
                // can't know, maybe old format
             } else if (todayRecord.goingInStatus !== 'Present') {
                 inReasonText = reasonText;
             } else if (todayRecord.goingOutStatus !== 'Present') {
                 outReasonText = reasonText;
             }
        }
        
        if (todayRecord.goingInStatus === 'Other') {
            setInReason(inReasonText);
        } else {
            setInReason('');
        }

        if (todayRecord.goingOutStatus === 'Other') {
            setOutReason(outReasonText);
        } else {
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
    const currentInStatus = type === 'in' ? inStatus : (todayRecord?.goingInStatus || 'Present');
    const currentOutStatus = type === 'out' ? outStatus : (todayRecord?.goingOutStatus || 'Present');
    const currentInReason = type === 'in' && inStatus === 'Other' ? inReason : (todayRecord?.goingInStatus === 'Other' ? (todayRecord.reason?.split('Out:')[0].replace('In:', '').trim() || '') : '');
    const currentOutReason = type === 'out' && outStatus === 'Other' ? outReason : (todayRecord?.goingOutStatus === 'Other' ? (todayRecord.reason?.includes('Out:') ? todayRecord.reason.split('Out:')[1].trim() : (todayRecord.goingInStatus !== 'Other' ? todayRecord.reason || '' : '')) : '');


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
    const finalInReasonText = currentInStatus === 'Other' ? currentInReason : (currentInStatus !== 'Present' ? currentInStatus : null);
    const finalOutReasonText = currentOutStatus === 'Other' ? currentOutReason : (currentOutStatus !== 'Present' ? currentOutStatus : null);

    let inPart = '';
    let outPart = '';

    if (finalInReasonText) {
        inPart = `In: ${finalInReasonText}`;
    }
    if (finalOutReasonText) {
        outPart = `Out: ${finalOutReasonText}`;
    }

    if (inPart && outPart) {
        combinedReason = `${inPart}, ${outPart}`;
    } else if (inPart) {
        combinedReason = inPart;
    } else if (outPart) {
        combinedReason = outPart;
    }
    
    dataToUpdate.reason = combinedReason;
    
    const finalData: AttendanceRecord = {
      id: dataToUpdate.id || recordId,
      userId: dataToUpdate.userId || userId,
      date: dataToUpdate.date || todayDateStr,
      goingInStatus: currentInStatus,
      goingInTime: type === 'in' ? (inStatus === 'Present' ? format(time, 'h:mm a') : null) : todayRecord?.goingInTime,
      goingOutStatus: currentOutStatus,
      goingOutTime: type === 'out' ? (outStatus === 'Present' ? format(time, 'h:mm a') : null) : todayRecord?.goingOutTime,
      reason: dataToUpdate.reason || null,
    };

    setDocumentNonBlocking(docRef, finalData, { merge: true });

    toast({
      title: `Status Saved: ${type === 'in' ? finalData.goingInStatus : finalData.goingOutStatus}`,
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
    
    const effectiveStatus = recordedStatus || 'Present';
    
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
        
        <Button onClick={() => handleSave(type)} className="w-full md:w-auto">
            <Save className="mr-2 h-4 w-4" />
            Save
        </Button>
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
