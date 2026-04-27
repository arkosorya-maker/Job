import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function JobApplicationsPage(props: PageProps) {
  const params = await props.params;
  const id = params.id;

  // Fetch job title
  const { data: job, error: jobError } = await supabase
    .from('jobs')
    .select('title')
    .eq('id', id)
    .single();

  if (jobError || !job) {
    return notFound();
  }

  // Fetch applications
  const { data: applications, error: appError } = await supabase
    .from('applications')
    .select(`
      id,
      responses,
      submitted_at,
      users!applications_candidate_id_fkey(name, email)
    `)
    .eq('job_id', id)
    .order('submitted_at', { ascending: false });

  return (
    <div className="container mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8">
        <Link href="/employer/dashboard">
          <Button variant="ghost" className="mb-4 -ml-4 text-muted-foreground">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Dashboard
          </Button>
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Applicants for {job.title}</h1>
        <p className="text-muted-foreground mt-2">
           {applications?.length || 0} candidate(s) have applied. Total private responses are shown below.
        </p>
      </div>

      <div className="space-y-6">
        {(!applications || applications.length === 0) && (
          <Card className="p-12 text-center text-muted-foreground border-dashed">
            No applications received yet.
          </Card>
        )}
        
        {applications?.map((app) => (
          <Card key={app.id} className="overflow-hidden">
            <CardHeader className="bg-muted/50 border-b pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl">{app.responses?.full_name || (app.users as any)?.name || 'Unknown Candidate'}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{(app.users as any)?.email}</p>
                </div>
                <div className="text-sm text-muted-foreground">
                  Applied: {new Date(app.submitted_at).toLocaleDateString()}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                
                {/* Dynamically render responses */}
                {Object.entries(app.responses || {}).filter(([k]) => k !== 'full_name' && k !== 'proficiency').map(([key, value]) => {
                   const formattedKey = key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
                   
                   let displayValue = value;
                   if (Array.isArray(value)) {
                     displayValue = value.join(', ');
                   } else if (typeof value === 'object' && value !== null) {
                     displayValue = JSON.stringify(value);
                   } else {
                     displayValue = String(value);
                   }

                   return (
                     <div key={key} className={key === 'relevant_experience' || key === 'certificates' ? 'md:col-span-2' : ''}>
                       <h4 className="text-sm font-semibold text-muted-foreground mb-1">{formattedKey}</h4>
                       <p className="text-base whitespace-pre-wrap">
                         {displayValue ? String(displayValue) : <span className="text-muted-foreground italic">Not provided</span>}
                       </p>
                       
                       {/* Inject proficiency if this is the languages key */}
                       {key === 'languages' && app.responses.proficiency && (
                         <div className="mt-2 text-sm bg-muted/50 p-3 rounded-md">
                           <h5 className="font-medium mb-2 text-xs uppercase tracking-wider text-muted-foreground">Proficiencies</h5>
                           <div className="grid grid-cols-2 gap-2">
                             {Object.entries(app.responses.proficiency as Record<string, string>).map(([lang, prof]) => (
                               <div key={lang} className="flex justify-between border-b pb-1 last:border-0 last:pb-0">
                                 <span>{lang}</span>
                                 <span className="font-medium text-primary">{prof as string}</span>
                               </div>
                             ))}
                           </div>
                         </div>
                       )}
                     </div>
                   );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
