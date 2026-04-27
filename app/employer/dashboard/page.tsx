import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { PlusCircle, Users } from "lucide-react";
import Link from "next/link";

export const revalidate = 0;

export default async function EmployerDashboard() {
  const { data: jobs, error } = await supabase
    .from('jobs')
    .select(`
      *,
      applications (count)
    `)
    .order('created_at', { ascending: false });

  return (
    <div className="container mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Employer Dashboard</h1>
          <p className="text-muted-foreground">Manage your job postings and candidate applications.</p>
        </div>
        <Link href="/employer/jobs/new">
          <Button className="gap-2">
            <PlusCircle className="w-4 h-4" />
            Post New Job
          </Button>
        </Link>
      </div>

      <div className="grid gap-6">
        {error && <div className="text-destructive">Please log in as an employer or check permissions.</div>}
        {(!jobs || jobs.length === 0) && !error && (
          <Card className="p-12 text-center border-dashed">
            <h3 className="text-lg font-medium mb-2">No jobs posted yet</h3>
            <p className="text-muted-foreground mb-6">Create your first job posting to start receiving smart applications.</p>
            <Link href="/employer/jobs/new">
              <Button variant="outline">Post Job</Button>
            </Link>
          </Card>
        )}
        {jobs?.map((job) => (
           <Card key={job.id} className="flex flex-col sm:flex-row items-center justify-between p-6 hover:shadow-sm transition-shadow">
             <div className="flex-1 w-full">
                <Link href={`/jobs/${job.id}`} className="hover:underline">
                  <h3 className="text-xl font-semibold mb-1">{job.title}</h3>
                </Link>
                <p className="text-sm text-muted-foreground mb-4 sm:mb-0">
                  {job.location} • {job.is_active ? <span className="text-green-600 font-medium">Active</span> : 'Inactive'}
                </p>
             </div>
             
             <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto mt-4 sm:mt-0">
                <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-md text-sm font-medium w-full sm:w-auto justify-center">
                  <Users className="w-4 h-4" />
                  {job.applications?.[0]?.count || 0} Applicants
                </div>
                
                <Link href={`/employer/applications/${job.id}`} className="w-full sm:w-auto">
                  <Button variant="outline" className="w-full shadow-sm">
                    View Applicants
                  </Button>
                </Link>
             </div>
           </Card>
        ))}
      </div>
    </div>
  );
}
