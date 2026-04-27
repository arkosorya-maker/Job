"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";

export default function AuthPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"employer" | "candidate">("candidate");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        
        // Fetch role
        if (data.user) {
          const { data: profile } = await supabase.from('users').select('role').eq('id', data.user.id).single();
          if (profile?.role === 'employer') {
            router.push('/employer/dashboard');
          } else {
            router.push('/');
          }
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              role,
            }
          }
        });
        if (error) throw error;
        
        // The trigger or user must insert the profile here.
        // Wait, since we are doing custom schema with auth.users id, Supabase signup doesn't auto insert unless there's a trigger.
        // So let's manually insert the user profile if signup succeeds
        if (data.user) {
           await supabase.from('users').insert([{
             id: data.user.id,
             email,
             role,
             name
           }]);
        }

        alert("Registration successful! Please sign in.");
        setIsLogin(true);
      }
    } catch (e: any) {
      setError(e.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-24 flex justify-center items-center">
      <Card className="w-full max-w-md">
        <form onSubmit={handleAuth}>
          <CardHeader>
            <CardTitle>{isLogin ? "Welcome Back" : "Create Account"}</CardTitle>
            <CardDescription>
              {isLogin ? "Sign in to your account." : "Register to start applying or posting jobs."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-md">{error}</div>}
            
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name">Full Name or Company Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            {!isLogin && (
              <div className="space-y-2 pt-2">
                <Label>Account Type</Label>
                <div className="grid grid-cols-2 gap-4">
                  <Button 
                    type="button"
                    variant={role === "candidate" ? "default" : "outline"} 
                    onClick={() => setRole("candidate")}
                  >
                    Candidate
                  </Button>
                  <Button 
                    type="button"
                    variant={role === "employer" ? "default" : "outline"} 
                    onClick={() => setRole("employer")}
                  >
                    Employer
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Please wait..." : isLogin ? "Sign In" : "Register"}
            </Button>
            <div className="text-sm text-center text-muted-foreground">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button 
                type="button" 
                onClick={() => setIsLogin(!isLogin)} 
                className="text-primary font-medium hover:underline"
              >
                {isLogin ? "Register here" : "Sign in here"}
              </button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
