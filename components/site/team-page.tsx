"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpLeft, UserRound } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { advisors, Member, president, teams, Text } from "@/lib/team";
import site from "./site.module.css";
import styles from "./team.module.css";

function Person({ member, ar, size = "normal" }: { member: Member; ar: boolean; size?: "large" | "normal" }) {
  const name = ar ? member.name.ar : member.name.en;
  const role = ar ? member.role.ar : member.role.en;
  return (
    <li className={`${styles.person} ${size === "large" ? styles.personLarge : ""}`}>
      <div className={styles.photo}>
        {member.photo ? (
          <Image src={member.photo} alt={name} fill sizes={size === "large" ? "(max-width: 760px) 60vw, 280px" : "(max-width: 760px) 40vw, 200px"} />
        ) : (
          <UserRound aria-hidden="true" strokeWidth={1.4} />
        )}
      </div>
      <div className={styles.personText}>
        <strong>{name}</strong>
        <span>{role}</span>
        {member.linkedin && (
          <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className={styles.linkedin} aria-label={`LinkedIn ${name}`}>
            LinkedIn
            <ArrowUpLeft size={16} aria-hidden="true" className={site.arrow} />
          </a>
        )}
      </div>
    </li>
  );
}

export default function TeamPage() {
  const { lang, toggleLang } = useLanguage();
  const ar = lang === "ar";
  const say = (arabic: string, english: string) => (ar ? arabic : english);
  const text = (value: Text) => (ar ? value.ar : value.en);

  return (
    <div className={`${site.preview} ${styles.page}`} dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
      <a className={site.skip} href="#team-main">
        {say("انتقل للمحتوى", "Skip to content")}
      </a>
      <header className={site.formPageHeader}>
        <Link href="/" aria-label={say("خطوة — الرئيسية", "Khotwa — Home")}>
          <Image src={`/preview/brand/${ar ? "arabic" : "english"}.svg`} alt={say("خطوة", "Khotwa")} width={104} height={40} />
        </Link>
        <button className={site.language} onClick={toggleLang} lang={ar ? "en" : "ar"}>
          {ar ? "English" : "العربية"}
        </button>
      </header>

      <main id="team-main" className={styles.main}>
        <div className={styles.intro}>
          <Link href="/" className={site.textLink}>
            <ArrowLeft className={`${site.arrow} ${site.backArrow}`} size={18} aria-hidden="true" />
            {say("رجوع", "Back")}
          </Link>
          <h1>
            {say("الفريق ورا", "The team behind")} <span>{say("خطوة", "Khotwa")}</span>
          </h1>
          <p>{say("طلاب من جامعة الملك سعود اشتغلوا مع بعض عشان كل طالب يعيش أسبوعه الأول في بيئة العمل", "King Saud University students who worked together so every student can live their first week at work")}</p>
        </div>

        <section className={styles.section} aria-labelledby="team-lead">
          <h2 id="team-lead" className={styles.label}>{say("القيادة", "Leadership")}</h2>
          <ul className={styles.leadGrid}>
            <Person member={president} ar={ar} size="large" />
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="team-advisors">
          <h2 id="team-advisors" className={styles.label}>{say("المستشارون", "Advisors")}</h2>
          <ul className={styles.grid}>
            {advisors.map((member, index) => (
              <Person key={index} member={member} ar={ar} />
            ))}
          </ul>
        </section>

        {teams.map(team => (
          <section key={team.key} className={styles.team} aria-labelledby={`team-${team.key}`}>
            <div className={styles.teamHead}>
              <h2 id={`team-${team.key}`}>{text(team.name)}</h2>
              <p>{text(team.about)}</p>
            </div>
            <ul className={styles.grid}>
              {team.members.map((member, index) => (
                <Person key={index} member={member} ar={ar} />
              ))}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}
