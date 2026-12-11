"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpLeft, UserRound } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { advisors, Member, president, teams, Text } from "@/lib/team";
import site from "./site.module.css";
import styles from "./team.module.css";

function Card({ member, ar }: { member: Member; ar: boolean }) {
  const name = ar ? member.name.ar : member.name.en;
  const role = ar ? member.role.ar : member.role.en;
  return (
    <li className={styles.card}>
      <div className={styles.photo}>
        {member.photo ? (
          <Image src={member.photo} alt={name} fill sizes="(max-width: 760px) 45vw, 340px" />
        ) : (
          <UserRound aria-hidden="true" strokeWidth={1.4} />
        )}
      </div>
      <div className={styles.cardText}>
        <div>
          <strong>{name}</strong>
          <span>{role}</span>
        </div>
        {member.linkedin && (
          <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className={styles.cardLink} aria-label={`${name} LinkedIn`}>
            <ArrowUpLeft size={18} aria-hidden="true" className={site.arrow} />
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
  const sections = [
    { key: "advisors", title: say("المستشارون", "Advisors"), members: advisors },
    ...teams.filter(team => team.members.length > 0).map(team => ({ key: team.key, title: text(team.name), members: team.members })),
  ];
  const leadName = text(president.name);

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
            {say("فريق", "Team")} <span>{say("خطوة", "Khotwa")}</span>
          </h1>
        </div>

        <section className={styles.lead} aria-label={say("المؤسس", "Founder")}>
          <div className={styles.leadPhoto}>
            {president.photo ? <Image src={president.photo} alt={leadName} fill sizes="(max-width: 900px) 90vw, 420px" priority /> : <UserRound aria-hidden="true" strokeWidth={1.2} />}
          </div>
          <div className={styles.leadText}>
            <span className={styles.leadKicker}>{text(president.role)}</span>
            <h2>{leadName}</h2>
            {president.linkedin && (
              <a href={president.linkedin} target="_blank" rel="noopener noreferrer" className={styles.leadLink}>
                LinkedIn
                <span>
                  <ArrowUpLeft size={20} aria-hidden="true" className={site.arrow} />
                </span>
              </a>
            )}
          </div>
        </section>

        {sections.map((section, index) => (
          <section key={section.key} className={styles.section} aria-labelledby={`team-${section.key}`}>
            <div className={styles.sectionHead}>
              <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
              <h2 id={`team-${section.key}`}>{section.title}</h2>
            </div>
            <ul className={styles.grid}>
              {section.members.map((member, memberIndex) => (
                <Card key={memberIndex} member={member} ar={ar} />
              ))}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}
