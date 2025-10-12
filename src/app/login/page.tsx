'use client';
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/logo";
import { ArrowRight, Loader } from "lucide-react";
import { useAuth, useUser, useFirestore, setDocumentNonBlocking, initiateEmailSignIn } from "@/firebase";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc } from "firebase/firestore";

export default function LoginPage() {
  const [email, setEmail] = useState('alex.doe@example.com');
  const [password, setPassword] = useState('password');
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleSignIn = async () => {
    if (!auth || !firestore) return;
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const loggedInUser = userCredential.user;

        // Automatically make alex.doe@example.com an admin for setup purposes
        if (loggedInUser.email === 'alex.doe@example.com') {
            const adminDocRef = doc(firestore, "admins", loggedInUser.uid);
            // This is a non-blocking write. It will likely complete before the dashboard loads.
            setDocumentNonBlocking(adminDocRef, { isAdmin: true }, { merge: true });
        }
        // Navigation will be handled by the useUser hook effect
    } catch (error) {
        console.error("Error signing in:", error);
        // You might want to show an error to the user here
    }
  };

  if (isUserLoading || user) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-background">
            <Loader className="animate-spin" />
        </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm shadow-2xl">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center">
            <Logo />
          </div>
          <CardTitle className="font-headline text-3xl">Welcome Back</CardTitle>
          <CardDescription>Enter your credentials to access your dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Password</Label>
              </div>
              <Input 
                id="password" 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>
            <Button onClick={handleSignIn} type="submit" className="w-full">
                Sign in <ArrowRight className="ml-2" />
            </Button>
            <div className="mt-4 text-center text-sm">
                Don&apos;t have an account?{" "}
                <Link href="/signup" className="underline">
                    Sign up
                </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
