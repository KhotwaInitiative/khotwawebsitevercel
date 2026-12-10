"use client";

import { useRef, useState, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, LoaderCircle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import styles from "./site.module.css";

type FieldError = "required" | "email" | "phone";
export type SiteFormField = {
  name: string;
  optional?: boolean;
  label: string;
  hint?: string;
  type?: string;
  autocomplete?: string;
  inputMode?: "tel" | "email";
  multiline?: boolean;
  options?: [string, string][];
};
export type Say = (arabic: string, english: string) => string;
type Status = "idle" | "sending" | "sent" | "failed";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Arabic keyboards type Arabic-Indic digits; store plain ones.
const toLatinDigits = (value: string) =>
  value.replace(/[٠-٩]/g, digit => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/[۰-۹]/g, digit => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));

const validate = (field: SiteFormField, raw: string): FieldError | null => {
  const { name } = field;
  const value = raw.trim();
  if (!value) return field.optional ? null : "required";
  if (name === "email" && !EMAIL.test(value)) return "email";
  if (name === "phone") {
    const digits = value.replace(/\D/g, "").length;
    if (!/^\+?[\d\s-]+$/.test(value) || digits < 8 || digits > 15) return "phone";
  }
  return null;
};

export type SiteFormProps = {
  endpoint: string;
  idPrefix: string;
  backHref: string;
  fields: (say: Say) => SiteFormField[];
  title: (say: Say) => string;
  intro: (say: Say) => string;
  formLabel: (say: Say) => string;
  submitLabel: (say: Say) => string;
  successTitle: (say: Say) => string;
  successText: (say: Say, values: Record<string, string>) => string;
  note: (say: Say) => string;
};

export default function SiteForm(props: SiteFormProps) {
  const { lang, toggleLang } = useLanguage();
  const ar = lang === "ar";
  const say: Say = (arabic, english) => (ar ? arabic : english);
  const [errors, setErrors] = useState<Partial<Record<string, FieldError>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [sentValues, setSentValues] = useState<Record<string, string>>({});
  const successRef = useRef<HTMLDivElement>(null);

  const fields = props.fields(say);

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
    const values = Object.fromEntries(fields.map(field => [field.name, toLatinDigits(String(data.get(field.name) ?? "")).trim()]));

    const found: Partial<Record<string, FieldError>> = {};
    fields.forEach(field => {
      const error = validate(field, values[field.name]);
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
      const response = await fetch(props.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, lang, website: String(data.get("website") ?? "") }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        if (result?.code === "VALIDATION" && Array.isArray(result.fields)) {
          const fromServer: Partial<Record<string, FieldError>> = {};
          (result.fields as string[]).forEach(name => {
            if (fields.some(field => field.name === name)) fromServer[name] = name === "email" ? "email" : name === "phone" ? "phone" : "required";
          });
          setErrors(fromServer);
        }
        setStatus("failed");
        return;
      }
      setSentValues(values);
      setStatus("sent");
      requestAnimationFrame(() => successRef.current?.focus());
    } catch {
      setStatus("failed");
    }
  };

  const clearError = (name: string) => {
    if (errors[name]) setErrors(previous => ({ ...previous, [name]: undefined }));
    if (status === "failed") setStatus("idle");
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <div className={`${styles.preview} ${styles.formPage}`} dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
      <a className={styles.skip} href="#site-form-main">{say("انتقل إلى النموذج", "Skip to form")}</a>
      <header className={styles.formPageHeader}>
        <Link href="/" aria-label={say("خطوة — الرئيسية", "Khotwa — Home")}>
          <Image src={`/preview/brand/${ar ? "arabic" : "english"}.svg`} alt={say("خطوة", "Khotwa")} width={104} height={40} />
        </Link>
        <button className={styles.language} onClick={toggleLang} lang={ar ? "en" : "ar"}>{ar ? "English" : "العربية"}</button>
      </header>
      <main id="site-form-main" className={styles.formPageMain}>
        {status === "sent" ? (
          <div className={styles.formSuccess} ref={successRef} tabIndex={-1} role="status">
            <span className={styles.formSuccessMark}><Check size={30} aria-hidden="true" /></span>
            <h1>{props.successTitle(say)}</h1>
            <p>{props.successText(say, sentValues)}</p>
            <Link href="/" className={styles.button}>{say("رجوع للرئيسية", "Back to home")}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></Link>
          </div>
        ) : (
          <>
            <div className={styles.formPageIntro}>
              <Link href={props.backHref} className={styles.textLink}><ArrowLeft className={`${styles.arrow} ${styles.backArrow}`} size={18} aria-hidden="true" />{say("رجوع", "Back")}</Link>
              <h1>{props.title(say)}</h1>
              <p>{props.intro(say)}</p>
            </div>
            <div className={`${styles.audienceForm} ${styles.standaloneForm}`}>
              <form noValidate onSubmit={submit} aria-label={props.formLabel(say)}>
                {fields.map(field => {
                  const id = `${props.idPrefix}-${field.name}`;
                  const error = errors[field.name];
                  const describedBy = [error ? `${id}-error` : null, field.hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
                  const shared = {
                    id,
                    name: field.name,
                    required: !field.optional,
                    "aria-invalid": error ? (true as const) : undefined,
                    "aria-describedby": describedBy,
                    onChange: () => clearError(field.name),
                  };
                  return (
                    <div className={styles.formField} key={field.name}>
                      <label htmlFor={id}>{field.label}</label>
                      {field.options ? (
                        <select {...shared} defaultValue="">
                          <option value="" disabled>{say("اختر", "Choose one")}</option>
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
                  <label htmlFor={`${props.idPrefix}-website`}>Website</label>
                  <input id={`${props.idPrefix}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>
                <button className={styles.formSubmit} type="submit" disabled={status === "sending"} aria-busy={status === "sending"}>
                  {status === "sending" ? say("جارٍ الإرسال…", "Sending…") : props.submitLabel(say)}
                  {status === "sending" ? <LoaderCircle className={styles.spinner} size={18} aria-hidden="true" /> : <ArrowLeft className={styles.arrow} size={18} aria-hidden="true" />}
                </button>
                <p role="status" className={styles.formStatus}>
                  {status === "failed" && !hasErrors
                    ? say("ما قدرنا نرسل الآن جرّبوا مرة ثانية بعد قليل", "We couldn’t send that right now so please try again in a moment")
                    : hasErrors
                      ? say("راجعوا الحقول المعلّمة فوق", "Please check the marked fields above")
                      : ""}
                </p>
                <p className={styles.formNote}>{props.note(say)}</p>
              </form>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
