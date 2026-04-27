import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { Building2, MapPin, Briefcase, Calendar, Phone, Mail, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function JobPage(props: PageProps) {
  const params = await props.params;
  const id = params.id;

  const { data: job, error } = await supabase
    .from('jobs')
    .select(`
      *,
      users!jobs_employer_id_fkey(name)
    `)
    .eq('id', id)
    .single();

  if (error || !job) {
    return notFound();
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <Card className="border-t-4 border-t-primary">
        <CardContent className="p-8 sm:p-12">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-4 font-arabic text-right">{job.title}</h1>
            <div className="flex flex-wrap items-center justify-end gap-6 text-muted-foreground mt-4 font-arabic">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 flex-shrink-0" />
                بڵاوکراوەتەوە: {new Date(job.created_at).toLocaleDateString("ku-IQ")}
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 flex-shrink-0" />
                {job.salary_min && job.salary_max 
                  ? `${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()} IQD` 
                  : (job.salary_min || job.salary_max ? `${job.salary_min?.toLocaleString() || job.salary_max?.toLocaleString()} IQD` : 'دیاری نەکراوە')}
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 flex-shrink-0" />
                {job.location}
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium text-foreground">{(job.users as any)?.name || 'کۆمپانیا'}</span>
              </div>
            </div>
          </div>

          <div className="prose prose-slate dark:prose-invert max-w-none mb-12 font-arabic text-right">
            <h2 className="text-xl font-semibold mb-4 border-b pb-2">وردەکاری کارەکە</h2>
            <div className="whitespace-pre-wrap text-muted-foreground text-base leading-relaxed">
              {job.description}
            </div>
          </div>

          {(job.contact_phone || job.contact_email || job.contact_whatsapp) && (
            <div className="bg-muted/30 p-6 rounded-xl border mb-8 font-arabic text-right">
              <h3 className="font-bold mb-4">زانیاری پەیوەندی</h3>
              <div className="flex flex-wrap gap-6 justify-end">
                {job.contact_phone && (
                  <div className="flex items-center gap-2">
                    <span>{job.contact_phone}</span>
                    <Phone className="w-4 h-4 text-primary" />
                  </div>
                )}
                {job.contact_whatsapp && (
                  <div className="flex items-center gap-2">
                    <span>{job.contact_whatsapp}</span>
                    <MessageCircle className="w-4 h-4 text-green-500" />
                  </div>
                )}
                {job.contact_email && (
                  <div className="flex items-center gap-2">
                    <span>{job.contact_email}</span>
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="border-t pt-8 flex justify-center">
            <Link href={`/jobs/${job.id}/apply`} className="w-full sm:w-auto">
              <Button size="lg" className="w-full px-12 h-14 text-lg font-arabic font-bold">
                پێشکەشکردن لە ڕێگەی فۆڕمەوە
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
