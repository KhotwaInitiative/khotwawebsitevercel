"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import styles from "./site.module.css";
import team from "./team.module.css";

type Member = { ar: string; en: string; linkedin?: string; photo?: string };

// Photos live in /public/team/<name>.jpg (800x1000) and are set on each member as `photo`. Without one a card shows an initial.
const president: Member = { ar: "علي الربيعان", en: "Ali Alrubayan", linkedin: "https://www.linkedin.com/in/ali-alrubayan-55401228b/", photo: "/team/ali.jpg" };

const advisors: Member[] = [
  { ar: "عبدالعزيز العجاجي", en: "Abdulaziz Alajaji", linkedin: "https://www.linkedin.com/in/abdulaziz-swe", photo: "/team/alajaji.jpg" },
  { ar: "عبدالرحمن العرجاني", en: "Abdulrhman Alarjani", linkedin: "https://www.linkedin.com/in/abdulrhman-alarjani-832387327", photo: "/team/alarjani.jpg" },
  { ar: "نايف العبدالكريم", en: "Naif Alabdulkareem", linkedin: "https://www.linkedin.com/in/naif-alabdulkareem-290771231", photo: "/team/naif.jpg" },
];

const teams: { ar: string; en: string; members: Member[] }[] = [
  { ar: "العلاقات العامة", en: "Public relations", members: [
    { ar: "محمد الموسى", en: "Mohammed Almousa", linkedin: "https://www.linkedin.com/in/mohammed-almousa-b857523a4", photo: "/team/almousa.jpg" },
    { ar: "عبدالرحمن الربيّع", en: "Abdulrahman Alrubayyi", linkedin: "https://www.linkedin.com/in/abdulrahmanalrubayyi", photo: "/team/alrubayyi.jpg" },
    { ar: "نواف البرقان", en: "Nawaf Albarqan", linkedin: "https://www.linkedin.com/in/nawaf-albarqan-0a71b8338", photo: "/team/nawaf.jpg" },
  ] },
  { ar: "مصمم المنتج", en: "Product Designer", members: [
    { ar: "طاهر المدني", en: "Taher Almadani", linkedin: "https://www.linkedin.com/in/taheralmadani", photo: "/team/taher.jpg" },
  ] },
];

export default function TeamPage() {
  const { lang, toggleLang } = useLanguage();
  const ar = lang === "ar";
  const say = (a: string, e: string) => (ar ? a : e);

  const Card = ({ m, role }: { m: Member; role: string }) => {
    const name = ar ? m.ar : m.en;
    return (
      <article className={team.card}>
        <div className={team.photo}>
          {m.photo ? <Image src={m.photo} alt={name} width={480} height={600} /> : <span aria-hidden="true">{name.trim().charAt(0)}</span>}
        </div>
        <div className={team.meta}>
          <div><h3>{name}</h3><p>{role}</p></div>
          {m.linkedin && <a href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`LinkedIn ${name}`}><ArrowUpLeft size={18} aria-hidden="true" /></a>}
        </div>
      </article>
    );
  };

  const sections = [
    { ar: "الرئيس", en: "President", role: say("رئيس مبادرة خطوة", "President, Khotwa Initiative"), members: [president] },
    ...teams.map((g) => ({ ar: g.ar, en: g.en, role: ar ? g.ar : g.en, members: g.members })),
    { ar: "المستشارون", en: "Advisors", role: say("مستشار", "Advisor"), members: advisors },
  ];

  return (
    <div className={styles.preview} dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
      <header className={styles.header}>
        <div className={`${styles.container} ${styles.headerInner}`}>
          <Link href="/" aria-label={say("خطوة — الرئيسية", "Khotwa — Home")}><Image src={`/preview/brand/${ar ? "arabic" : "english"}.svg`} alt={say("خطوة", "Khotwa")} width={124} height={40} className={styles.logo} priority /></Link>
          <nav className={styles.desktopNav} aria-label={say("القائمة الرئيسية", "Main navigation")}>
            <Link href="/">{say("الرئيسية", "Home")}</Link>
            <Link href="/team" aria-current="page">{say("الفريق", "Team")}</Link>
          </nav>
          <div className={styles.headerActions}>
            <button className={styles.language} onClick={toggleLang} lang={ar ? "en" : "ar"}>{ar ? "English" : "العربية"}</button>
          </div>
        </div>
      </header>

      <main className={team.main}>
        <div className={styles.container}>
          <section className={team.intro}>
            <h1>{say("فريق", "The team behind")} <span>{say("خطوة", "Khotwa")}</span></h1>
          </section>

          <div className={team.sections}>
          {sections.map((g, i) => (
            <section key={g.en} className={team.block} style={{ "--n": g.members.length } as CSSProperties} aria-label={ar ? g.ar : g.en}>
              <div className={team.blockHead}>
                <span>0{i + 1}</span>
                <h2>{ar ? g.ar : g.en}</h2>
                <small>{g.members.length} {say(g.members.length > 2 ? "أعضاء" : "عضو", g.members.length > 1 ? "members" : "member")}</small>
              </div>
              <div className={team.grid}>{g.members.map((m) => <Card key={m.en} m={m} role={g.role} />)}</div>
            </section>
          ))}
          </div>
        </div>
      </main>

    </div>
  );
}
