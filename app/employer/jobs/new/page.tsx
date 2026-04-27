"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";

export default function NewJobPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    salary_min: "",
    salary_max: "",
    contact_phone: "",
    contact_email: "",
    contact_whatsapp: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.from('jobs').insert([{
        employer_id: null,
        title: formData.title,
        description: formData.description,
        location: formData.location,
        salary_min: formData.salary_min ? parseInt(formData.salary_min) : null,
        salary_max: formData.salary_max ? parseInt(formData.salary_max) : null,
        contact_phone: formData.contact_phone,
        contact_email: formData.contact_email,
        contact_whatsapp: formData.contact_whatsapp,
        is_active: true
      }]);

      if (error) {
         if (error.message.includes('Row level security')) {
           alert("کێشە هەیە: تکایە RLS لاببە لە supabase بۆ ئەوەی ڕێگە بدا بەبێ ئەکاونت پۆست بکرێت.");
         } else {
           throw error;
         }
      } else {
        router.push('/');
      }
    } catch (e: any) {
      alert(e.message || "کێشەیەک ڕوویدا");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12 font-arabic text-right">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">دانانی هەلی کار</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">ناونیشانی کار</Label>
              <Input 
                id="title" 
                value={formData.title} 
                onChange={e => setFormData(p => ({...p, title: e.target.value}))} 
                required 
                placeholder="نموونە: گەشەپێدەری وێب"
                dir="auto"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">وردەکاری کارەکە</Label>
              <Textarea 
                id="description" 
                className="min-h-[150px]"
                value={formData.description} 
                onChange={e => setFormData(p => ({...p, description: e.target.value}))} 
                required 
                placeholder="کورتەیەک لەسەر کارەکە و مەرجەکان..."
                dir="auto"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">شوێن (شار)</Label>
              <Input 
                id="location" 
                value={formData.location} 
                onChange={e => setFormData(p => ({...p, location: e.target.value}))} 
                required 
                placeholder="نموونە: هەولێر"
                dir="auto"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="salary_max">بەرزترین مووچە (دینار)</Label>
                <Input 
                  id="salary_max" 
                  type="number"
                  value={formData.salary_max} 
                  onChange={e => setFormData(p => ({...p, salary_max: e.target.value}))} 
                  placeholder="٢٥٠٠٠٠٠"
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="salary_min">کەمترین مووچە (دینار)</Label>
                <Input 
                  id="salary_min" 
                  type="number"
                  value={formData.salary_min} 
                  onChange={e => setFormData(p => ({...p, salary_min: e.target.value}))} 
                  placeholder="١٥٠٠٠٠٠"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t">
              <div className="space-y-2">
                <Label htmlFor="contact_phone">ژمارەی مۆبایل</Label>
                <Input 
                  id="contact_phone" 
                  value={formData.contact_phone} 
                  onChange={e => setFormData(p => ({...p, contact_phone: e.target.value}))} 
                  placeholder="٠٧٥٠٠٠٠٠٠٠٠"
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_whatsapp">ژمارەی وەتسئاپ</Label>
                <Input 
                  id="contact_whatsapp" 
                  value={formData.contact_whatsapp} 
                  onChange={e => setFormData(p => ({...p, contact_whatsapp: e.target.value}))} 
                  placeholder="٠٧٥٠٠٠٠٠٠٠٠"
                  dir="ltr"
                />
              </div>
              <div className="sm:col-span-2 space-y-2">
                <Label htmlFor="contact_email">ئیمێڵی پەیوەندی</Label>
                <Input 
                  id="contact_email" 
                  type="email"
                  value={formData.contact_email} 
                  onChange={e => setFormData(p => ({...p, contact_email: e.target.value}))} 
                  placeholder="example@mail.com"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="pt-4 flex gap-4">
              <Button type="submit" disabled={isSubmitting} className="flex-1">
                {isSubmitting ? "چاوەڕوان بە..." : "بڵاوکردنەوەی کار"}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>
                پاشگەزبوونەوە
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
