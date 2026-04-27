"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Phone, Mail, MapPin, Briefcase, GraduationCap, Calendar, Languages, Award, ExternalLink } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

function SimpleBadge({ children, className, variant = "default" }: { children: React.ReactNode; className?: string; variant?: "default" | "outline" | "secondary" }) {
  const variants = {
    default: "bg-primary text-primary-foreground",
    outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80"
  };
  return (
    <div className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2", variants[variant], className)}>
      {children}
    </div>
  );
}

export default function AdminCVsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchApplications() {
      try {
        const { data, error: sbError } = await supabase
          .from('applications')
          .select('*')
          .order('created_at', { ascending: false });

        if (sbError) {
          console.error("Fetch error:", sbError);
          let msg = sbError.message;
          if (msg.includes("Failed to fetch")) {
            msg = "هەڵەی پەیوەندی: دڵنیابەرەوە کە Supabase بە ڕاستی کۆنفیگەر کراوە.";
          }
          setError(msg);
        } else {
          setApplications(data || []);
        }
      } catch (err: any) {
        let msg = err.message || "کێشەیەک ڕوویدا لە کاتی هێنانی زانیارییەکان";
        if (msg.includes("Failed to fetch")) {
          msg = "هەڵەی پەیوەندی: کێشە هەیە لە گەیشتن بە داتابەیس (Supabase).";
        }
        setError(msg);
      } finally {
        setLoading(false);
      }
    }
    fetchApplications();
  }, []);

  if (loading) return <div className="container p-12 text-center font-arabic text-2xl">چاوەڕوان بە...</div>;
  
  if (error) {
    return (
      <div className="container p-12 text-center font-arabic">
        <h2 className="text-2xl font-bold text-destructive mb-4">هەڵەیەک ڕوویدا</h2>
        <p className="text-muted-foreground mb-6">{error}</p>
        <Button onClick={() => window.location.reload()}>دووبارە هەوڵبدەرەوە</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-12 font-arabic" dir="rtl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">لیستی سیڤییەکان (ئادمین)</h1>
        <SimpleBadge variant="outline" className="text-lg px-4 py-1">
          {applications.length} سیڤی
        </SimpleBadge>
      </div>

      <div className="space-y-6">
        {applications.length === 0 ? (
          <p className="text-center py-20 text-muted-foreground text-xl">هیچ سیڤییەک نییە تا ئێستا.</p>
        ) : (
          applications.map((app) => {
            const res = app.responses || {};
            return (
              <Card key={app.id} className="overflow-hidden hover:shadow-lg transition-shadow border-2">
                <CardHeader className="bg-muted/30 pb-4">
                  <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div>
                      <CardTitle className="text-2xl flex items-center gap-2 mb-2">
                        <User className="text-primary w-6 h-6" />
                        {res.full_name || "ناوی نەزانراو"}
                        {app.job_id && <SimpleBadge className="mr-2">بۆ هەلی کار</SimpleBadge>}
                      </CardTitle>
                      <div className="flex flex-wrap gap-4 text-muted-foreground">
                        <span className="flex items-center gap-1.5"><Phone className="w-4 h-4" /> {res.phone || "-"}</span>
                        <span className="flex items-center gap-1.5"><Mail className="w-4 h-4" /> {res.email || "-"}</span>
                        <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {res.city || "-"}</span>
                      </div>
                    </div>
                    <div className="text-left md:text-right">
                       <p className="text-sm font-medium text-muted-foreground mb-1">بەروار</p>
                       <p className="font-mono text-sm">{new Date(app.created_at).toLocaleDateString("ku-IQ")}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <section>
                            <h3 className="text-sm font-bold text-primary flex items-center gap-2 mb-2">
                                <Briefcase className="w-4 h-4" /> زانیاری کار و ئەزموون
                            </h3>
                            <div className="bg-muted/20 p-3 rounded-lg border">
                                <p className="font-bold">{res.expertise || "-"}</p>
                                <p className="text-sm text-muted-foreground mt-1">{res.experience_years ? `${res.experience_years} ساڵ ئەزموون` : "-"}</p>
                                <div className="mt-3 text-sm whitespace-pre-wrap border-t pt-2">
                                    {res.relevant_experience}
                                </div>
                            </div>
                        </section>

                        <section>
                            <h3 className="text-sm font-bold text-primary flex items-center gap-2 mb-2">
                                <GraduationCap className="w-4 h-4" /> پەروەردە و خوێندن
                            </h3>
                            <p className="text-sm">{res.education || "-"}</p>
                        </section>
                    </div>

                    <div className="space-y-4">
                        <section>
                            <h3 className="text-sm font-bold text-primary flex items-center gap-2 mb-2">
                                <Languages className="w-4 h-4" /> زمانەکان
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {(res.languages || []).map((lang: string) => (
                                    <SimpleBadge key={lang} variant="secondary">
                                        {lang} ({res.proficiency?.[lang] || "؟"})
                                    </SimpleBadge>
                                ))}
                            </div>
                        </section>

                        <section>
                            <h3 className="text-sm font-bold text-primary flex items-center gap-2 mb-2">
                                <Award className="w-4 h-4" /> تواناکان و بڕوانامە
                            </h3>
                            <p className="text-sm border rounded-lg p-2 bg-card">{res.skills || "-"}</p>
                            {res.certificates && <p className="text-xs mt-2 text-muted-foreground italic line-clamp-2">{res.certificates}</p>}
                        </section>

                        <section className="pt-2">
                           {res.linkedin && (
                               <Button variant="outline" size="sm" asChild className="w-full">
                                   <Link href={res.linkedin.startsWith('http') ? res.linkedin : `https://${res.linkedin}`} target="_blank">
                                       بینینی لینک <ExternalLink className="mr-2 w-4 h-4" />
                                   </Link>
                               </Button>
                           )}
                        </section>
                    </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
