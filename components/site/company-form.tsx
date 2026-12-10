"use client";

import SiteForm from "./site-form";

export default function CompanyForm() {
  return (
    <SiteForm
      endpoint="/api/company"
      idPrefix="company"
      backHref="/#companies"
      title={say => say("افتحوا بابكم لطالب", "Open your door to a student")}
      intro={say => say("عبّوا النموذج في دقيقتين ونتواصل معكم نرتّب التفاصيل سوا", "Fill this in two minutes and we’ll be in touch to work out the details together")}
      formLabel={say => say("نموذج الشركات", "Company form")}
      submitLabel={say => say("أرسلوا الطلب", "Send")}
      successTitle={say => say("وصلنا طلبكم", "We’ve got it")}
      successText={(say, values) =>
        values.companyName
          ? say(`شكرًا لفريق ${values.companyName} وبنتواصل معكم على البريد قريب`, `Thank you ${values.companyName} and we’ll get back to you by email soon`)
          : say("شكرًا لكم وبنتواصل معكم على البريد قريب", "Thank you and we’ll get back to you by email soon")
      }
      note={say => say("نستخدم بياناتكم للتواصل معكم بخصوص التعاون فقط", "We only use these details to contact you about working together")}
      fields={say => [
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
      ]}
    />
  );
}
