import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, MapPin, Briefcase, FileText, Upload } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export const revalidate = 0; // Disable cache for now

export default async function HomePage() {
  const { data: jobs, error } = await supabase
    .from('jobs')
    .select(`
      *,
      users!jobs_employer_id_fkey(name)
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  return (
    <div className="container mx-auto max-w-7xl px-4 py-12 font-arabic">
      
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
          دەتەوێت چی بکەیت لەم پۆرتاڵە؟
        </h1>
        <p className="text-lg text-muted-foreground mb-8">
          ئێمە لێرەین بۆ ئەوەی پرۆسەی دۆزینەوەی کار و کارمەند ئاسان بکەین. تکایە یەکێک لەم دوو هەڵبژاردەیە دیاری بکە:
        </p>

        <div className="grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
          <Button size="lg" className="w-full h-16 text-lg gap-3" asChild>
            <Link href="/post-cv">
              <FileText className="w-6 h-6" />
              دانانی سیڤی (بۆ کارمەند)
            </Link>
          </Button>
          <Button variant="secondary" size="lg" className="w-full h-16 text-lg gap-3 border shadow-sm" asChild>
            <Link href="/employer/jobs/new">
              <Upload className="w-6 h-6 text-primary" />
              دانانی هەلی کار (بۆ خاوەن کار)
            </Link>
          </Button>
        </div>
      </div>

      <div className="mb-8 flex items-center justify-between">
        <h2 className="text-2xl font-bold">نوێترین هەلی کارەکان</h2>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {error && <div className="col-span-2 text-destructive">کێشەیەک هەیە لە هێنانی زانیارییەکان: {error.message}</div>}
        {jobs?.length === 0 && (
          <div className="col-span-2 text-center py-12 text-muted-foreground">
            هیچ هەلی کارێک نییە لە ئێستادا.
          </div>
        )}
        {jobs?.map((job) => (
          <Card key={job.id} className="flex flex-col hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl mb-2">{job.title}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5 text-base">
                    <Building2 className="w-4 h-4" /> 
                    {(job.users as any)?.name || 'کۆمپانیا'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-muted-foreground line-clamp-3 mb-4">
                {job.description}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  {job.location}
                </div>
                {(job.salary_min || job.salary_max) && (
                  <div className="flex items-center gap-1.5" dir="ltr">
                    <Briefcase className="w-4 h-4 ml-1.5" />
                    {job.salary_min ? `IQD ${job.salary_min.toLocaleString()}` : ''}
                    {job.salary_min && job.salary_max ? ' - ' : ''}
                    {job.salary_max ? `${job.salary_max.toLocaleString()}` : ''}
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="pt-4 border-t">
              <Link href={`/jobs/${job.id}`} className="w-full">
                <Button className="w-full">بینینی کار و پێشکەشکردن</Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
