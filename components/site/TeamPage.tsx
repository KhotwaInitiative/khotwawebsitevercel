"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpLeft, Menu, X } from "lucide-react";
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

// A team can have a lead: shown alone on the first row of its section, above the members, with its own title.
type Team = { ar: string; en: string; lead?: { member: Member; ar: string; en: string }; members: Member[] };

const teams: Team[] = [
  { ar: "مسؤول الشراكات والبرامج", en: "Partnership & Program Coordinator",
    lead: { ar: "رئيس الشراكات والبرامج", en: "Head of Partnerships & Programs", member: { ar: "نواف البرقان", en: "Nawaf Albarqan", linkedin: "https://www.linkedin.com/in/nawaf-albarqan-0a71b8338", photo: "/team/nawaf.jpg" } },
    members: [
    { ar: "محمد الموسى", en: "Mohammed Almousa", linkedin: "https://www.linkedin.com/in/mohammed-almousa-b857523a4", photo: "/team/almousa.jpg" },
    { ar: "عبدالرحمن الربيّع", en: "Abdulrahman Alrubayyi", linkedin: "https://www.linkedin.com/in/abdulrahmanalrubayyi", photo: "/team/alrubayyi.jpg" },
  ] },
  { ar: "مصمم المنتج", en: "Product Designer", members: [
    { ar: "طاهر المدني", en: "Taher Almadani", linkedin: "https://www.linkedin.com/in/taheralmadani", photo: "/team/taher.jpg" },
  ] },
  { ar: "التقنية", en: "Tech", members: [
    { ar: "فارس الرشيد", en: "Faris Alrasheed", linkedin: "https://www.linkedin.com/in/farisalrasheed/", photo: "/team/faris.jpg" },
  ] },
];

export default function TeamPage() {
  const { lang, toggleLang } = useLanguage();
  const ar = lang === "ar";
  const say = (a: string, e: string) => (ar ? a : e);
  // Same header as the homepage: section links go back to the homepage, plus the menu button
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const links = [["about", say("عن خطوة", "About")], ["how", say("كيف تمشي", "How it works")], ["stories", say("تجارب", "Stories")]];
  const teamLabel = say("الفريق", "Team");
  const studentCta = say("سجّل كطالب", "Join as a student");
  const companyCta = say("استضيفوا طالبًا", "Host a student");

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node) && !menuButton.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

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
    ...teams.map((g) => ({ ar: g.ar, en: g.en, role: ar ? g.ar : g.en, lead: g.lead, members: g.members })),
    { ar: "المستشارون", en: "Advisors", role: say("مستشار", "Advisor"), members: advisors },
  ];

  return (
    <div className={styles.preview} dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
      <header className={`${styles.header} ${team.pinned}`} data-menu-open={menuOpen}>
        <div className={`${styles.container} ${styles.headerInner}`}>
          <Link href="/" aria-label={say("خطوة — الرئيسية", "Khotwa — Home")}><Image src={`/preview/brand/${ar ? "arabic" : "english"}.svg`} alt={say("خطوة", "Khotwa")} width={124} height={40} className={styles.logo} priority /></Link>
          <nav aria-label={say("القائمة الرئيسية", "Main navigation")} className={styles.desktopNav} aria-hidden={menuOpen} inert={menuOpen}><Link href="/team" aria-current="page">{teamLabel}</Link>{links.map(([id, label]) => <Link key={id} href={`/#${id}`}>{label}</Link>)}</nav>
          <div className={styles.headerActions}>
            <button className={styles.language} onClick={() => { toggleLang(); setMenuOpen(false); }} lang={ar ? "en" : "ar"}>{ar ? "English" : "العربية"}</button>
            <button ref={menuButton} className={styles.menuButton} aria-expanded={menuOpen} aria-controls="team-menu" aria-label={say(menuOpen ? "إغلاق القائمة" : "فتح القائمة", menuOpen ? "Close menu" : "Open menu")} onClick={() => setMenuOpen(!menuOpen)}><span className={styles.menuGlyphs} aria-hidden="true"><Menu /><X /></span></button>
          </div>
        </div>
        <div ref={menuRef} id="team-menu" className={styles.mobileMenu} data-open={menuOpen} inert={!menuOpen} aria-hidden={!menuOpen}><div className={styles.menuClip}><nav aria-label={say("قائمة الجوال", "Mobile navigation")}><Link href="/team" onClick={() => setMenuOpen(false)}>{teamLabel}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></Link>{links.map(([id, label]) => <Link key={id} href={`/#${id}`} onClick={() => setMenuOpen(false)}>{label}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></Link>)}<Link href="/register" onClick={() => setMenuOpen(false)}>{studentCta}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></Link><Link href="/company" onClick={() => setMenuOpen(false)}>{companyCta}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></Link></nav></div></div>
      </header>

      <main className={team.main}>
        <div className={styles.container}>
          <section className={team.intro}>
            <h1>{say("فريق", "The team behind")} <span>{say("خطوة", "Khotwa")}</span></h1>
          </section>

          <div className={team.sections}>
          {sections.map((g) => (
            <section key={g.en} className={team.block} style={{ "--n": g.members.length } as CSSProperties} aria-label={ar ? g.ar : g.en}>
              <div className={team.blockHead}>
                <h2>{ar ? g.ar : g.en}</h2>
              </div>
              <div className={team.grid}>
                {"lead" in g && g.lead && <div style={{ gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "subgrid" }}><Card m={g.lead.member} role={ar ? g.lead.ar : g.lead.en} /></div>}
                {g.members.map((m) => <Card key={m.en} m={m} role={g.role} />)}
              </div>
            </section>
          ))}
          </div>
        </div>
      </main>

    </div>
  );
}
