'use client';
import React, { useEffect } from 'react';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { doc, collection } from 'firebase/firestore';
import { Loader, Shield, User as UserIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  // Check if the current user is an admin
  const adminDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'admins', user.uid);
  }, [firestore, user]);
  const { data: adminDoc, isLoading: isAdminLoading } = useDoc(adminDocRef);
  const isAdmin = adminDoc?.isAdmin === true;

  // Fetch all users only when admin status is confirmed
  const usersCollectionRef = useMemoFirebase(() => {
    // Only fetch if firestore is available and the user is a confirmed admin
    if (!firestore || !isAdmin) return null;
    return collection(firestore, 'users');
  }, [firestore, isAdmin]);
  const { data: users, isLoading: isUsersLoading } = useCollection(usersCollectionRef);

  useEffect(() => {
    const isDoneLoading = !isUserLoading && !isAdminLoading;
    // If loading is finished and the user is NOT an admin, redirect them.
    if (isDoneLoading && !isAdmin) {
      router.push('/dashboard');
    }
  }, [isUserLoading, isAdminLoading, isAdmin, router]);

  // Combined loading state
  const isLoading = isUserLoading || isAdminLoading || (isAdmin && isUsersLoading);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader className="animate-spin" />
      </div>
    );
  }
  
  // This state should ideally not be seen, as the useEffect will redirect.
  // But it's a safe fallback.
  if (!isAdmin) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-background">
            <p>Access Denied. Redirecting...</p>
        </div>
    );
  }
  
  return (
    <div className="flex flex-1 flex-col gap-8 p-4 md:p-8">
      <header className="flex items-center gap-2">
        <Shield className="h-8 w-8 text-primary" />
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">
                Admin Panel
            </h1>
            <p className="text-muted-foreground">
                View and manage all users in the system.
            </p>
        </div>
      </header>
      <main>
        <Card>
            <CardHeader>
                <CardTitle>All Users ({users?.length || 0})</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {users && users.map((u: any) => (
                    <div key={u.id} className="flex items-center gap-4 rounded-md border p-4">
                         <Avatar>
                            <AvatarImage src={u.photoURL} />
                            <AvatarFallback>
                                {u.fullName ? u.fullName.charAt(0).toUpperCase() : <UserIcon />}
                            </AvatarFallback>
                        </Avatar>
                        <div className="truncate">
                            <p className="font-semibold truncate">{u.fullName || 'No Name'}</p>
                            <p className="text-sm text-muted-foreground truncate">{u.email}</p>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
