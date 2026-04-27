"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Check, ChevronLeft, ChevronRight, Briefcase } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const questions = [
  { id: "full_name", question: "ناوی سیانیت چییە؟", type: "text" },
  { id: "email", question: "ئیمێڵەکەت چییە؟", type: "text" },
  { id: "phone", question: "ژمارەی مۆبایلەکەت چییە؟", type: "text" },
  { id: "gender", question: "ڕەگەزت دیاری بکە؟", type: "select", options: ["نێر", "مێ"] },
  { id: "birth_year", question: "ساڵی لەدایکبوونت کەی بووە؟", type: "number" },
  { id: "marital_status", question: "باری خێزانداری؟", type: "select", options: ["سەڵت", "خێزاندار"] },
  { id: "city", question: "لە چ شارێک دەژیت؟", type: "text" },
  { id: "education", question: "بەرزترین ئاستی خوێندنت چییە؟", type: "select", options: ["ئامادەیی", "بەکالۆریۆس", "ماستەر", "دکتۆرا", "تر"] },
  { id: "expertise", question: "پسپۆڕی و بوارەکەت چییە؟ (بۆ نموونە: گەشەپێدەری وێب)", type: "text" },
  { id: "experience_years", question: "چەند ساڵ ئەزموونت هەیە لە بوارەکەتدا؟", type: "number" },
  { id: "relevant_experience", question: "کورتەیەک لەسەر ئەزموونی کارکردنت بنووسە (کۆمپانیاکان و ئەرکەکانت).", type: "textarea" },
  { id: "languages", question: "چ زمانێک دەزانیت؟", type: "multi-select", options: ["کوردی", "عەرەبی", "ئینگلیزی", "تورکی", "فارسی", "تر"] },
  { id: "proficiency", question: "ئاستی زمانەکانت چۆنە؟", type: "proficiency" },
  { id: "skills", question: "بەهرە و تواناکانت چییە؟ (بۆ نموونە: دیزاین، کارکردن لەگەڵ تیم، پڕۆگرامسازی)", type: "textarea" },
  { id: "summary", question: "کورتەیەک لەسەر خۆت و بۆچی دەتەوێت کار بکەیت؟", type: "textarea" },
  { id: "availability", question: "دەتوانیت بە کاتی تەواو کار بکەیت؟", type: "select", options: ["بەڵێ", "نەخێر", "تەنیا کاتی نیوە (Part-time)"] },
  { id: "certificates", question: "بڕوانامە یان خولی ترت هەیە؟ (ئارەزوومەندانە)", type: "textarea", optional: true },
  { id: "expected_salary", question: "مووچەی پێشبینیکراوت چەندە (بە دیناری عێراقی)؟", type: "number" },
  { id: "linkedin", question: "لینکێکی پرۆفایلی خۆت بنووسە ئەگەر هەبێت (LinkedIn یان پۆرتفۆلیۆ).", type: "text", optional: true }
];

export function SmartWizardForm({ jobId, jobTitle }: { jobId?: string; jobTitle?: string }) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, any>>({ languages: [] });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const question = questions[currentStep];

  const handleNext = () => {
    setError(null);
    if (!question.optional) {
      if (question.type === "multi-select" && formData[question.id]?.length === 0) return;
      if (question.type === "proficiency") {
        const langs = formData.languages || [];
        const profs = formData.proficiency || {};
        const missing = langs.some((l: string) => !profs[l]);
        if (missing) return;
      }
      if (!formData[question.id] && question.type !== "proficiency") return;
    }
    
    if (question.id === "languages" && formData.languages?.length === 0) {
      setCurrentStep((prev) => prev + 2);
      return;
    }

    setCurrentStep((prev) => Math.min(prev + 1, questions.length - 1));
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSubmit = async () => {
    console.log("Submission started...");
    setIsSubmitting(true);
    setError(null);
    try {
      // Prepare payload
      const payload = {
        job_id: jobId || null,
        responses: formData,
        candidate_id: null // Explicitly null since we removed auth requirement
      };

      console.log("Sending payload:", payload);

      const { data, error: sbError } = await supabase
        .from('applications')
        .insert([payload])
        .select();

      if (sbError) {
        console.error("Supabase Error Details:", sbError);
        let msg = sbError.message;
        if (sbError.message.includes('Row level security')) {
          msg = "کێشەی RLS: تکایە لە سیتینگی Supabase خشتەی applications بکە بە 'Enable' بۆAnon/Public.";
        } else if (sbError.message.includes('null value in column "candidate_id"')) {
          msg = "کێشەی داتابەیس: ستوونی candidate_id ڕێگە نادات بە بەتاڵی بمێنێتەوە. تکایە لە DB بیکە بە Nullable.";
        }
        setError(msg);
      } else {
        console.log("Success! Data inserted:", data);
        setSuccess(true);
      }
    } catch (e: any) {
      console.error("Catch block error:", e);
      let errorMsg = e.message || "هەڵەیەکی نەزانراو ڕوویدا";
      if (errorMsg.includes("Failed to fetch")) {
        errorMsg = "هەڵەی پەیوەندی (Failed to fetch): تکایە دڵنیابەرەوە کە کلیلی Supabase و URL بە ڕاستی دانراون و ئینتەرنێتت هەیە.";
      }
      setError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const setFieldData = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const renderInput = () => {
    const value = formData[question.id];

    switch (question.type) {
      case "text":
      case "number":
        return (
          <Input 
            autoFocus
            type={question.type === "number" ? "number" : "text"}
            className="text-lg py-6 bg-card"
            placeholder="لێرە بنووسە..."
            value={value || ""} 
            onChange={(e) => setFieldData(question.id, e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && value && handleNext()}
            dir="auto"
          />
        );
      case "textarea":
        return (
          <Textarea 
            autoFocus
            className="text-lg min-h-[120px] bg-card"
            placeholder="لێرە بنووسە..."
            value={value || ""} 
            onChange={(e) => setFieldData(question.id, e.target.value)} 
            dir="auto"
          />
        );
      case "select":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options?.map((opt) => (
              <button
                key={opt}
                onClick={() => {
                  setFieldData(question.id, opt);
                  setTimeout(handleNext, 300);
                }}
                className={cn(
                  "p-4 border rounded-xl text-right transition-all hover:border-primary hover:shadow-md",
                  value === opt ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "bg-card"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-lg">{opt}</span>
                  {value === opt && <Check className="w-5 h-5 text-primary" />}
                </div>
              </button>
            ))}
          </div>
        );
      case "multi-select":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options?.map((opt) => {
              const matches = (value || []).includes(opt);
              return (
                <button
                  key={opt}
                  onClick={() => {
                    const current = value || [];
                    const next = matches ? current.filter((x: string) => x !== opt) : [...current, opt];
                    setFieldData(question.id, next);
                  }}
                  className={cn(
                    "p-4 border rounded-xl text-right transition-all hover:border-primary hover:shadow-md",
                    matches ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "bg-card"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-lg">{opt}</span>
                    {matches && <Check className="w-5 h-5 text-primary" />}
                  </div>
                </button>
              );
            })}
          </div>
        );
      case "proficiency":
        const selectedLangs = formData.languages || [];
        if (selectedLangs.length === 0) return <p className="text-muted-foreground">هیچ زمانێکت هەڵنەبژاردووە.</p>;
        
        return (
          <div className="space-y-6">
            {selectedLangs.map((lang: string) => {
              const profs = ["سەرەتایی", "مامناوەند", "پێشکەوتوو", "زگماکی"];
              const currentProf = (formData.proficiency || {})[lang];
              return (
                <div key={lang} className="space-y-3">
                  <Label className="text-base text-lg font-medium text-primary bg-primary/10 inline-block px-3 py-1 rounded-md">{lang}</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {profs.map(p => (
                      <button
                        key={p}
                        onClick={() => {
                          setFieldData("proficiency", { ...formData.proficiency, [lang]: p });
                        }}
                        className={cn(
                          "px-3 py-3 text-sm sm:text-base border rounded-lg transition-all",
                          currentProf === p ? "bg-primary text-primary-foreground font-medium shadow-md shadow-primary/20" : "bg-card hover:bg-accent"
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        );
      default:
        return null;
    }
  };

  const isFormValid = () => {
    if (question.optional) return true;
    if (question.type === "multi-select") return formData[question.id]?.length > 0;
    if (question.type === "proficiency") {
      const langs = formData.languages || [];
      const profs = formData.proficiency || {};
      return langs.every((l: string) => !!profs[l]);
    }
    return !!formData[question.id];
  };

  if (success) {
    return (
      <Card className="max-w-2xl mx-auto p-12 text-center shadow-lg border-2 border-primary/20 bg-primary/5 font-arabic">
        <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-6">
          <Check className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-bold mb-4 z">بە سەرکەوتوویی نێردرا!</h2>
        <p className="text-lg text-muted-foreground mb-8">
          سوپاس بۆ پڕکردنەوەی فۆڕمەکە. زانیارییەکانت بە سەرکەوتوویی گەیشت.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" onClick={() => router.push('/')} className="text-lg px-8 variant-outline">
            گەڕانەوە بۆ سەرەتا
          </Button>
          <Button size="lg" onClick={() => router.push('/admin/cvs')} className="text-lg px-8">
            بینینی لیستی سیڤییەکان
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="max-w-3xl w-full mx-auto font-arabic">
      {/* Header Context */}
      <div className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-right w-full sm:w-auto">
          <p className="text-sm font-medium text-primary mb-1">پرۆسەی پڕکردنەوەی فۆڕم</p>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-muted-foreground" />
            {jobTitle ? `پێشکەشکردن بۆ: ${jobTitle}` : "دروستکردنی سیڤی"}
          </h1>
        </div>
        
        {/* Progress Circle/Text */}
        <div className="flex items-center gap-3 bg-card px-4 py-2 rounded-full border shadow-sm w-full sm:w-auto justify-between sm:justify-start">
          <div className="text-sm font-medium">
            هەنگاوی {currentStep + 1} لە {questions.length}
          </div>
          <div className="w-24 h-2 bg-muted rounded-full overflow-hidden shrink-0" dir="ltr">
            <div 
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <Card className="overflow-hidden border-2 shadow-xl bg-card/50 backdrop-blur min-h-[450px] flex flex-col relative text-right">
        <div className="flex-1 p-8 sm:p-12 pb-24 sm:pb-32">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="max-w-2xl mx-auto"
            >
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground mb-8 leading-tight">
                {question.question}
              </h2>
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150 fill-mode-both">
                {renderInput()}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-card border-t flex flex-col gap-4 z-10 supports-[backdrop-filter]:bg-background/80 backdrop-blur">
          {error && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg border border-destructive/20 text-center animate-in fade-in slide-in-from-top-1 font-medium">
              {error}
            </div>
          )}
          <div className="flex items-center justify-between gap-4">
            {currentStep === questions.length - 1 ? (
               <Button 
                size="lg"
                className="px-8 font-medium shadow-md shadow-primary/20 text-lg"
                onClick={handleSubmit} 
                disabled={!isFormValid() || isSubmitting}
               >
                 {isSubmitting ? "چاوەڕوان بە..." : "ناردنی فۆڕمەکە"}
                 <Check className="mr-2 w-5 h-5" />
               </Button>
            ) : (
               <Button 
                size="lg"
                className="px-8 font-medium shadow-md group text-lg"
                onClick={handleNext} 
                disabled={!isFormValid() || isSubmitting}
               >
                 دواتر 
                 <ChevronLeft className="mr-2 w-5 h-5 transition-transform group-hover:-translate-x-1" />
               </Button>
            )}

          <Button 
            variant="ghost" 
            size="lg"
            onClick={handlePrev} 
            disabled={currentStep === 0 || isSubmitting}
            className="text-muted-foreground hover:text-foreground text-lg"
          >
            <ChevronRight className="ml-2 w-5 h-5" /> پێشتر
          </Button>
        </div>
      </div>
    </Card>
      
      {question.optional && (
        <p className="text-center text-sm text-muted-foreground mt-4 translate-y-[-10px]">
          دەتوانیت (دواتر) دابگریت بۆ تێپەڕاندنی ئەم پرسیارە.
        </p>
      )}
    </div>
  );
}
