import { SmartWizardForm } from "@/components/SmartWizardForm";
import { supabase } from "@/lib/supabase";
import { notFound } from "next/navigation";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ApplyPage(props: PageProps) {
  const params = await props.params;
  const id = params.id;

  const { data: job, error } = await supabase
    .from('jobs')
    .select('title, is_active')
    .eq('id', id)
    .single();

  if (error || !job || !job.is_active) {
    return notFound();
  }

  return (
    <div className="container mx-auto px-4 flex-1 flex flex-col justify-center py-12">
      <SmartWizardForm jobId={id} jobTitle={job.title} />
    </div>
  );
}
