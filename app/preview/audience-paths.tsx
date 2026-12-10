"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import styles from "./preview.module.css";

export default function AudiencePaths({ ar }: { ar: boolean }) {
  const say = (arabic: string, english: string) => ar ? arabic : english;
  return <section className={`${styles.container} ${styles.audiences}`} aria-labelledby="audience-title">
    <div className={styles.audienceHeading}><h2 id="audience-title">{say("تجربة تبدأ بك.", "An experience that starts with you.")}</h2><p>{say("طالب يستكشف، وشركة تشارك خبرتها.", "Students exploring. Companies sharing their expertise.")}</p></div>
    <div className={`${styles.audienceGrid} ${styles.editorialPaths}`}>
      {(["students", "companies"] as const).map(audience => {
        const student = audience === "students";
        return <article key={audience} id={audience} className={styles.pathCard} data-audience={audience}>
          <div className={styles.pathImage}><Image src={student ? "/image/1.jpg" : "/image/2.jpg"} alt={student ? say("طلاب يشاركون في تجربة عمل تقنية", "Students taking part in hands-on technical work") : say("مهنيون يعملون معًا داخل مقر شركة", "Professionals working together in a company office")} fill sizes="(max-width: 760px) 100vw, 50vw" /><span className={styles.pathTag}>{student ? say("للطلاب", "For students") : say("للشركات", "For companies")}</span></div>
          <div className={styles.pathBody}>
            <h3>{student ? say("شوف مستقبلك", "See your future") : say("خبرتكم اليوم،", "Your expertise today,")}<br /><span>{student ? say("عن قرب.", "up close.") : say("تلهم جيل بكرة.", "their inspiration tomorrow.")}</span></h3>
            <p>{student ? say("رافق أهل المهنة، اسألهم، وجرّب كيف يبدو يوم العمل في المجال الذي يهمّك.", "Shadow professionals, ask your questions and see a working day in the field that interests you.") : say("افتحوا أبواب بيئة عملكم للطلاب، وشاركوهم معرفة لا تُكتسب من القاعة الدراسية وحدها.", "Open your workplace to students and share knowledge that reaches beyond the classroom.")}</p>
            <div className={styles.pathFeatures}><span>{student ? say("ظل وظيفي", "Job shadowing") : say("استضافة طلاب", "Student hosting")}</span><span>{student ? say("حوار مع المختصين", "Professional conversations") : say("مشاركة الخبرات", "Knowledge sharing")}</span></div>
            <Link href={student ? "/register" : "/preview/forms/company/"} className={styles.pathAction}>{student ? say("سجّل كطالب", "Join as a student") : say("تعاون كشركة", "Partner as a company")}<span><ArrowUpLeft className={styles.arrow} size={23} aria-hidden="true" /></span></Link>
          </div>
        </article>;
      })}
    </div>
  </section>;
}
