"use client";

import { useState, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import styles from "./preview.module.css";

type Audience = "students" | "companies";
type Field = { name: string; label: string; type?: string; autocomplete?: string; multiline?: boolean; options?: [string, string][] };

export default function CompanyForm() {
  const { lang, toggleLang } = useLanguage();
  const ar = lang === "ar";
  const say = (arabic: string, english: string) => ar ? arabic : english;
  const audience: Audience = "companies";
  const student = false;
  const [reviewed, setReviewed] = useState<Partial<Record<Audience, boolean>>>({});
  const [errors, setErrors] = useState<Record<string, "required" | "email">>({});
  const review = (event: FormEvent<HTMLFormElement>, audience: Audience) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Array.from(form.elements).filter((field): field is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement => field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement);
    const invalid = fields.filter(field => !field.validity.valid || !field.value.trim());
    const next: Record<string, "required" | "email"> = {};
    invalid.forEach(field => { next[`${audience}-${field.name}`] = field.validity.typeMismatch ? "email" : "required"; });
    setErrors(previous => ({ ...Object.fromEntries(Object.entries(previous).filter(([key]) => !key.startsWith(audience))), ...next }));
    setReviewed(previous => ({ ...previous, [audience]: invalid.length === 0 }));
    invalid[0]?.focus();
  };
        const fields: Field[] = [
          { name: student ? "fullName" : "companyName", label: student ? say("الاسم الكامل", "Full name") : say("اسم الشركة", "Company name"), autocomplete: student ? "name" : "organization" },
          ...(!student ? [{ name: "contactName", label: say("اسم مسؤول التواصل", "Contact person"), autocomplete: "name" }] : []),
          { name: "email", label: student ? say("البريد الإلكتروني", "Email address") : say("البريد الإلكتروني للعمل", "Work email"), type: "email", autocomplete: "email" },
          { name: "phone", label: say("رقم الجوال", "Phone number"), type: "tel", autocomplete: "tel" },
          ...(student ? [
            { name: "university", label: say("الجامعة", "University") },
            { name: "major", label: say("التخصص", "Major") },
            { name: "interests", label: say("المجالات التي ترغب باستكشافها", "Fields you would like to explore"), multiline: true },
          ] : [
            { name: "industry", label: say("قطاع الشركة", "Industry") },
            { name: "collaboration", label: say("نوع التعاون", "Collaboration type"), options: [
              ["hosting", say("استضافة طلاب للظل الوظيفي", "Host students for job shadowing")],
              ["expertise", say("مشاركة الخبرات المهنية", "Share professional expertise")],
              ["other", say("فرصة تعاون أخرى", "Another collaboration opportunity")],
            ] as [string, string][] },
            { name: "message", label: say("تفاصيل فرصة التعاون", "Collaboration details"), multiline: true },
          ]),
        ];
  const hasErrors = Object.keys(errors).some(key => key.startsWith(audience));
  return <div className={`${styles.preview} ${styles.formPage}`} dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
    <a className={styles.skip} href="#company-form-main">{say("انتقل إلى النموذج", "Skip to form")}</a>
    <header className={styles.formPageHeader}><Link href="/preview/" aria-label={say("خطوة — الرئيسية", "Khotwa — Home")}><Image src={`/preview/brand/${ar ? "arabic" : "english"}.svg`} alt={say("خطوة", "Khotwa")} width={104} height={40} /></Link><button className={styles.language} onClick={toggleLang}>{ar ? "English" : "العربية"}</button></header>
    <main id="company-form-main" className={styles.formPageMain}>
      <div className={styles.formPageIntro}><Link href="/preview/#companies" className={styles.textLink}><ArrowLeft className={styles.arrow} size={18} aria-hidden="true" />{say("العودة إلى خطوة", "Back to Khotwa")}</Link><h1>{say("تعاون مع خطوة", "Partner with Khotwa")}</h1><p>{say("عرّفنا بشركتكم وبفرصة التعاون التي ترغبون بمشاركتها.", "Tell us about your company and the collaboration you have in mind.")}</p></div>
      <div className={`${styles.audienceForm} ${styles.standaloneForm}`}>
            <form noValidate onSubmit={event => review(event, audience)} onChange={() => setReviewed(previous => ({ ...previous, [audience]: false }))} aria-label={student ? say("نموذج الطلاب", "Student interest form") : say("نموذج الشركات", "Company collaboration form")}>
              <p className={styles.formNote}>{say("نموذج للمراجعة فقط. لن تُرسل البيانات أو تُحفظ.", "Review form only. Your details will not be sent or saved.")}</p>
              <p className={styles.formNote}>{say("جميع الحقول مطلوبة.", "All fields are required.")}</p>
              {fields.map(field => {
                const id = `${audience}-${field.name}`;
                const shared = { id, name: field.name, required: true, "aria-invalid": errors[id] ? true as const : undefined, "aria-describedby": errors[id] ? `${id}-error` : undefined };
                return <div className={styles.formField} key={field.name}><label htmlFor={id}>{field.label}</label>
                  {field.options ? <select {...shared} defaultValue=""><option value="" disabled>{say("اختر نوع التعاون", "Select a collaboration type")}</option>{field.options.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select> : field.multiline ? <textarea {...shared} rows={3} maxLength={2000} /> : <input {...shared} type={field.type ?? "text"} autoComplete={field.autocomplete} dir={field.type === "email" || field.type === "tel" ? "ltr" : undefined} maxLength={field.type === "email" ? 254 : 120} />}
                  {errors[id] && <p className={styles.fieldError} id={`${id}-error`}>{errors[id] === "email" ? say("أدخل بريدًا إلكترونيًا صحيحًا، مثل name@example.com.", "Enter a valid email address, such as name@example.com.") : say("أكمل هذا الحقل للمتابعة.", "Complete this field to continue.")}</p>}
                </div>;
              })}
              <button className={styles.formSubmit} type="submit">{say("معاينة اكتمال النموذج", "Preview form completion")}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></button>
              <p role="status">{reviewed[audience] ? say("اكتملت المعاينة. لم يتم إرسال أو حفظ أي بيانات.", "Preview complete. No details were sent or saved.") : hasErrors ? say("راجع الحقول الموضّحة أعلاه.", "Please review the marked fields above.") : ""}</p>
              {student && <Link className={styles.existingRegistration} href="/register">{say("انتقل إلى التسجيل الحالي", "Continue to existing registration")} ↗</Link>}
            </form>
      </div>
    </main>
  </div>;
}
