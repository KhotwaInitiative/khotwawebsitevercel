"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import styles from "./site.module.css";

export default function AudiencePaths({ ar }: { ar: boolean }) {
  const say = (arabic: string, english: string) => ar ? arabic : english;
  return <section className={`${styles.container} ${styles.audiences}`} id="paths" aria-labelledby="audience-title">
    <div className={styles.audienceHeading}><h2 id="audience-title">{say("تجربة تبدأ معك", "An experience that starts with you")}</h2><p>{say("اختر مكانك وابدأ", "Pick your side and start")}</p></div>
    <div className={`${styles.audienceGrid} ${styles.editorialPaths}`}>
      {(["students", "companies"] as const).map(audience => {
        const student = audience === "students";
        return <article key={audience} id={audience} className={styles.pathCard} data-audience={audience}>
          <div className={styles.pathImage}><Image src={student ? "/image/1.jpg" : "/image/2.jpg"} alt={student ? say("طلاب يشاركون في تجربة عمل تقنية", "Students taking part in hands-on technical work") : say("مهنيون يعملون معًا داخل مقر شركة", "Professionals working together in a company office")} fill sizes="(max-width: 760px) 100vw, 50vw" /><span className={styles.pathTag}>{student ? say("للطلاب", "For students") : say("للشركات", "For companies")}</span></div>
          <div className={styles.pathBody}>
            <h3>{student ? say("شوف مستقبلك", "See your future") : say("افتحوا الباب", "Open the door")}<br /><span>{student ? say("عن قرب", "up close") : say("لموظف بكرة", "to tomorrow’s hire")}</span></h3>
            <p>{student ? say("داوم مع أهل المهنة أسبوعًا كاملًا وشوف يومهم كيف يمشي واعرف إذا هذا المجال لك", "Spend a full week alongside people who do the job and find out whether the field is for you") : say("استضيفوا طالبًا أسبوعًا بين فريقكم يتعلّم منكم وتتعرّفون على موهبة قبل ما توصل سوق العمل", "Host a student with your team for a week and meet talent before it reaches the job market")}</p>
            <div className={styles.pathFeatures}><span>{student ? say("أسبوع واحد", "One week") : say("استضافة أسبوع", "Host for a week")}</span><span>{student ? say("في مقر الشركة", "At the company’s office") : say("أو لقاء وورشة", "Or a talk or workshop")}</span></div>
            <Link href={student ? "/register" : "/company"} className={styles.pathAction}>{student ? say("سجّل كطالب", "Join as a student") : say("استضيفوا طالبًا", "Host a student")}<span><ArrowUpLeft className={styles.arrow} size={23} aria-hidden="true" /></span></Link>
          </div>
        </article>;
      })}
    </div>
  </section>;
}
