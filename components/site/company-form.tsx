"use client";

import { useRef, useState, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, LoaderCircle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import styles from "./site.module.css";

type FieldName = "companyName" | "contactName" | "email" | "phone" | "industry" | "collaboration" | "message";
type FieldError = "required" | "email" | "phone";
type Field = {
  name: FieldName;
  label: string;
  hint?: string;
  type?: string;
  autocomplete?: string;
  inputMode?: "tel" | "email";
  multiline?: boolean;
  options?: [string, string][];
};
type Status = "idle" | "sending" | "sent" | "failed";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Arabic keyboards type Arabic-Indic digits; store plain ones.
const toLatinDigits = (value: string) =>
  value.replace(/[٠-٩]/g, digit => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/[۰-۹]/g, digit => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));

const validate = (name: FieldName, raw: string): FieldError | null => {
  const value = raw.trim();
  if (!value) return "required";
  if (name === "email" && !EMAIL.test(value)) return "email";
  if (name === "phone") {
    const digits = value.replace(/\D/g, "").length;
    if (!/^\+?[\d\s-]+$/.test(value) || digits < 8 || digits > 15) return "phone";
  }
  return null;
};

export default function CompanyForm() {
  const { lang, toggleLang } = useLanguage();
  const ar = lang === "ar";
  const say = (arabic: string, english: string) => (ar ? arabic : english);
  const [errors, setErrors] = useState<Partial<Record<FieldName, FieldError>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [sentCompany, setSentCompany] = useState("");
  const successRef = useRef<HTMLDivElement>(null);

  const fields: Field[] = [
    { name: "companyName", label: say("اسم الشركة", "Company name"), autocomplete: "organization" },
    { name: "contactName", label: say("اسمك", "Your name"), autocomplete: "name" },
    { name: "email", label: say("بريد العمل", "Work email"), type: "email", autocomplete: "email", inputMode: "email" },
    { name: "phone", label: say("رقم الجوال", "Phone number"), type: "tel", autocomplete: "tel", inputMode: "tel", hint: say("مثال: 0512345678", "Example: 0512345678") },
    { name: "industry", label: say("مجال الشركة", "What does the company do?"), hint: say("مثال: تقنية مالية أو تسويق أو استشارات", "Example: fintech or marketing or consulting") },
    {
      name: "collaboration",
      label: say("كيف تحبون تشاركون؟", "How would you like to take part?"),
      options: [
        ["hosting", say("نستضيف طلابًا عندنا أسبوعًا", "Host students for a week")],
        ["expertise", say("نشارك خبرتنا في لقاء أو ورشة", "Share our expertise in a talk or workshop")],
        ["other", say("عندنا فكرة ثانية", "We have another idea")],
      ],
    },
    { name: "message", label: say("كلمتين عن اللي في بالكم", "Tell us what you have in mind"), multiline: true, hint: say("كم طالبًا تقدرون تستضيفون؟ وفي أي فريق؟", "How many students could you host? With which team?") },
  ];

  const errorText = (error: FieldError) =>
    error === "email"
      ? say("البريد ما يبدو صحيحًا مثال: name@company.com", "That email doesn’t look right Example: name@company.com")
      : error === "phone"
        ? say("اكتب رقمًا صحيحًا مثل 0512345678", "Enter a valid number like 0512345678")
        : say("هذا الحقل مطلوب", "This field is required");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = Object.fromEntries(fields.map(field => [field.name, toLatinDigits(String(data.get(field.name) ?? "")).trim()])) as Record<FieldName, string>;

    const found: Partial<Record<FieldName, FieldError>> = {};
    fields.forEach(field => {
      const error = validate(field.name, values[field.name]);
      if (error) found[field.name] = error;
    });
    setErrors(found);
    const firstInvalid = fields.find(field => found[field.name]);
    if (firstInvalid) {
      setStatus("idle");
      (form.elements.namedItem(firstInvalid.name) as HTMLElement | null)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, lang, website: String(data.get("website") ?? "") }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        if (result?.code === "VALIDATION" && Array.isArray(result.fields)) {
          const fromServer: Partial<Record<FieldName, FieldError>> = {};
          (result.fields as string[]).forEach(name => {
            if (fields.some(field => field.name === name)) fromServer[name as FieldName] = name === "email" ? "email" : name === "phone" ? "phone" : "required";
          });
          setErrors(fromServer);
        }
        setStatus("failed");
        return;
      }
      setSentCompany(values.companyName);
      setStatus("sent");
      requestAnimationFrame(() => successRef.current?.focus());
    } catch {
      setStatus("failed");
    }
  };

  const clearError = (name: FieldName) => {
    if (errors[name]) setErrors(previous => ({ ...previous, [name]: undefined }));
    if (status === "failed") setStatus("idle");
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <div className={`${styles.preview} ${styles.formPage}`} dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
      <a className={styles.skip} href="#company-form-main">{say("انتقل إلى النموذج", "Skip to form")}</a>
      <header className={styles.formPageHeader}>
        <Link href="/" aria-label={say("خطوة — الرئيسية", "Khotwa — Home")}>
          <Image src={`/preview/brand/${ar ? "arabic" : "english"}.svg`} alt={say("خطوة", "Khotwa")} width={104} height={40} />
        </Link>
        <button className={styles.language} onClick={toggleLang} lang={ar ? "en" : "ar"}>{ar ? "English" : "العربية"}</button>
      </header>
      <main id="company-form-main" className={styles.formPageMain}>
        {status === "sent" ? (
          <div className={styles.formSuccess} ref={successRef} tabIndex={-1} role="status">
            <span className={styles.formSuccessMark}><Check size={30} aria-hidden="true" /></span>
            <h1>{say("وصلنا طلبكم", "We’ve got it")}</h1>
            <p>
              {sentCompany
                ? say(`شكرًا لفريق ${sentCompany} وبنتواصل معكم على البريد قريب`, `Thank you ${sentCompany} and we’ll get back to you by email soon`)
                : say("شكرًا لكم وبنتواصل معكم على البريد قريب", "Thank you and we’ll get back to you by email soon")}
            </p>
            <Link href="/" className={styles.button}>{say("رجوع للرئيسية", "Back to home")}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></Link>
          </div>
        ) : (
          <>
            <div className={styles.formPageIntro}>
              <Link href="/#companies" className={styles.textLink}><ArrowLeft className={`${styles.arrow} ${styles.backArrow}`} size={18} aria-hidden="true" />{say("رجوع", "Back")}</Link>
              <h1>{say("افتحوا بابكم لطالب", "Open your door to a student")}</h1>
              <p>{say("عبّوا النموذج في دقيقتين ونتواصل معكم نرتّب التفاصيل سوا", "Fill this in two minutes and we’ll be in touch to work out the details together")}</p>
            </div>
            <div className={`${styles.audienceForm} ${styles.standaloneForm}`}>
              <form noValidate onSubmit={submit} aria-label={say("نموذج الشركات", "Company form")}>
                {fields.map(field => {
                  const id = `company-${field.name}`;
                  const error = errors[field.name];
                  const describedBy = [error ? `${id}-error` : null, field.hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
                  const shared = {
                    id,
                    name: field.name,
                    required: true,
                    "aria-invalid": error ? (true as const) : undefined,
                    "aria-describedby": describedBy,
                    onChange: () => clearError(field.name),
                  };
                  return (
                    <div className={styles.formField} key={field.name}>
                      <label htmlFor={id}>{field.label}</label>
                      {field.options ? (
                        <select {...shared} defaultValue="">
                          <option value="" disabled>{say("اختاروا", "Choose one")}</option>
                          {field.options.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                        </select>
                      ) : field.multiline ? (
                        <textarea {...shared} rows={4} maxLength={2000} />
                      ) : (
                        <input {...shared} type={field.type ?? "text"} inputMode={field.inputMode} autoComplete={field.autocomplete} dir={field.type === "email" || field.type === "tel" ? "ltr" : undefined} maxLength={field.type === "email" ? 254 : field.type === "tel" ? 24 : 120} />
                      )}
                      {field.hint && !error && <p className={styles.fieldHint} id={`${id}-hint`}>{field.hint}</p>}
                      {error && <p className={styles.fieldError} id={`${id}-error`}>{errorText(error)}</p>}
                    </div>
                  );
                })}
                {/* Honeypot: hidden from people and assistive technology; bots fill it. */}
                <div className={styles.formTrap} aria-hidden="true">
                  <label htmlFor="company-website">Website</label>
                  <input id="company-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>
                <button className={styles.formSubmit} type="submit" disabled={status === "sending"} aria-busy={status === "sending"}>
                  {status === "sending" ? say("جارٍ الإرسال…", "Sending…") : say("أرسلوا الطلب", "Send")}
                  {status === "sending" ? <LoaderCircle className={styles.spinner} size={18} aria-hidden="true" /> : <ArrowLeft className={styles.arrow} size={18} aria-hidden="true" />}
                </button>
                <p role="status" className={styles.formStatus}>
                  {status === "failed" && !hasErrors
                    ? say("ما قدرنا نرسل الطلب جرّبوا مرة ثانية أو راسلونا على khotwa.scc@gmail.com", "We couldn’t send that so please try again or email us at khotwa.scc@gmail.com")
                    : hasErrors
                      ? say("راجعوا الحقول المعلّمة فوق", "Please check the marked fields above")
                      : ""}
                </p>
                <p className={styles.formNote}>{say("نستخدم بياناتكم للتواصل معكم بخصوص التعاون فقط", "We only use these details to contact you about working together")}</p>
              </form>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
