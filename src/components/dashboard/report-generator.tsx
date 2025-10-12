'use client';

import React, { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader, Sparkles, AlertCircle } from 'lucide-react';
import { getAttendanceReportAction } from '@/lib/actions';
import type { AttendanceRecord, User } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

interface ReportGeneratorProps {
  user: User;
  records: AttendanceRecord[];
}

export function ReportGenerator({ user, records }: ReportGeneratorProps) {
  const [isPending, startTransition] = useTransition();
  const [report, setReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const handleGenerateReport = () => {
    setError(null);
    setReport(null);
    setIsOpen(true);
    
    startTransition(async () => {
      const result = await getAttendanceReportAction(user, records);
      if ('error' in result) {
        setError(result.error);
      } else {
        setReport(result.report);
      }
    });
  };

  return (
    <>
      <Button onClick={handleGenerateReport} disabled={isPending}>
        {isPending ? (
          <Loader className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="mr-2 h-4 w-4" />
        )}
        Generate AI Summary
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-headline text-2xl">
              <Sparkles className="h-6 w-6 text-primary" />
              Attendance Report
            </DialogTitle>
            <DialogDescription>
              AI-generated summary of attendance for the selected period.
            </DialogDescription>
          </DialogHeader>
          <div className="prose prose-sm dark:prose-invert max-h-[60vh] overflow-y-auto rounded-lg bg-muted/30 p-4">
            {isPending && (
              <div className="flex flex-col items-center justify-center gap-4 py-8">
                <Loader className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Generating your report...</p>
              </div>
            )}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {report && <div dangerouslySetInnerHTML={{ __html: report.replace(/\n/g, '<br />') }} />}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
