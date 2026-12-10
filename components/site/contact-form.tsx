"use client";

import SiteForm from "./site-form";

export default function ContactForm() {
  return (
    <SiteForm
      endpoint="/api/contact"
      idPrefix="contact"
      backHref="/"
      title={say => say("تواصل معنا", "Get in touch")}
      intro={say => say("سؤال أو اقتراح أو فكرة؟ اكتب لنا ونرد عليك على بريدك", "A question or a suggestion or an idea? Write to us and we’ll reply by email")}
      formLabel={say => say("نموذج التواصل", "Contact form")}
      submitLabel={say => say("أرسل", "Send")}
      successTitle={say => say("وصلتنا رسالتك", "Message received")}
      successText={(say, values) =>
        values.name
          ? say(`شكرًا ${values.name} وبنرد عليك على بريدك قريب`, `Thank you ${values.name} and we’ll reply by email soon`)
          : say("شكرًا لك وبنرد عليك على بريدك قريب", "Thank you and we’ll reply by email soon")
      }
      note={say => say("نستخدم بياناتك للرد على رسالتك فقط", "We only use these details to reply to your message")}
      fields={say => [
        { name: "name", label: say("الاسم", "Name"), autocomplete: "name" },
        { name: "email", label: say("البريد الإلكتروني", "Email"), type: "email", autocomplete: "email", inputMode: "email" },
        { name: "phone", label: say("رقم الجوال (اختياري)", "Phone number (optional)"), type: "tel", autocomplete: "tel", inputMode: "tel", optional: true },
        { name: "message", label: say("رسالتك", "Your message"), multiline: true },
      ]}
    />
  );
}
