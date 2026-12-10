"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpLeft, Menu, X, Plus, ArrowRight, Quote } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import styles from "./preview.module.css";
import AudiencePaths from "./audience-paths";

const partners = ["p1.jpg", "p2.jpg", "P3.jpg", "p4.jpg", "p5.jpg", "p6.jpg", "p7.jpg", "p8.jpg", "p9.png", "p10.jpg", "p11.jpg", "p12.jpg", "p13.jpg", "p14.webp"];

export default function BoardPreview() {
  const { lang, t, toggleLang } = useLanguage();
  const ar = lang === "ar";
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGoal, setOpenGoal] = useState<number | null>(1);
  const [activeStory, setActiveStory] = useState(1);
  const partnerTrackRef = useRef<HTMLDivElement>(null);
  const partnerFrame = useRef<number | null>(null);
  useEffect(() => () => {
    if (partnerFrame.current !== null) cancelAnimationFrame(partnerFrame.current);
  }, []);
  const movePartners = (direction: number) => {
    const track = partnerTrackRef.current;
    if (!track) return;
    if (partnerFrame.current !== null) cancelAnimationFrame(partnerFrame.current);
    const animation = track.getAnimations()[0];
    if (animation && typeof animation.currentTime === "number") {
      const step = direction * 100000 * 192 / (track.scrollWidth / 2);
      const started = performance.now();
      let previous = 0;
      const glide = (now: number) => {
        const progress = Math.min((now - started) / 600, 1);
        const eased = progress * progress * (3 - 2 * progress);
        const time = Number(animation.currentTime ?? 0) + step * (eased - previous);
        animation.currentTime = ((time % 100000) + 100000) % 100000;
        previous = eased;
        partnerFrame.current = progress < 1 ? requestAnimationFrame(glide) : null;
      };
      partnerFrame.current = requestAnimationFrame(glide);
    } else {
      // With reduced motion enabled, move the visible logos without animation.
      track.parentElement?.scrollBy({ left: direction * 192, behavior: "auto" });
    }
  };
  const rootRef = useRef<HTMLDivElement>(null);
  const previousLanguage = useRef(lang);
  const storyRef = useRef<HTMLElement>(null);
  const storyHeight = useRef<number | null>(null);
  const storyAnimation = useRef<Animation | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const say = (arabic: string, english: string) => ar ? arabic : english;
  const links = [["about", say("عن خطوة", "About")], ["students", say("للطلاب", "For students")], ["companies", say("للشركات", "For companies")]];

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

  // Only user-triggered content changes animate; the initial page stays still.
  useLayoutEffect(() => {
    if (previousLanguage.current === lang) return;
    previousLanguage.current = lang;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    rootRef.current?.querySelectorAll<HTMLElement>("[data-language-copy]").forEach(node => {
      node.getAnimations().forEach(animation => animation.cancel());
      node.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    });
  }, [lang]);

  useLayoutEffect(() => {
    const node = storyRef.current;
    if (!node) return;
    const from = storyAnimation.current ? node.getBoundingClientRect().height : storyHeight.current;
    storyAnimation.current?.cancel();
    const to = node.getBoundingClientRect().height;
    storyHeight.current = to;
    if (from === null || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = node.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: 280,
      easing: "cubic-bezier(.2,.7,.2,1)",
    });
    storyAnimation.current = animation;
    animation.onfinish = () => { if (storyAnimation.current === animation) storyAnimation.current = null; };
    node.querySelectorAll<HTMLElement>("blockquote, figcaption > div:first-child").forEach(copy => {
      copy.getAnimations().forEach(current => current.cancel());
      copy.animate([{ opacity: 0.2, transform: "translateY(5px)" }, { opacity: 1, transform: "translateY(0)" }], {
        duration: 240,
        easing: "ease-out",
      });
    });
  }, [activeStory, lang]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = rootRef.current;
    const stopMotion = () => {
      if (preference.matches) root?.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    };
    preference.addEventListener("change", stopMotion);
    return () => {
      preference.removeEventListener("change", stopMotion);
      root?.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    };
  }, []);

  const register = <Link className={styles.button} href="/register">{say("سجّل كطالب", "Join as a student")}<ArrowLeft className={styles.arrow} size={19} aria-hidden="true" /></Link>;

  return (
    <div ref={rootRef} className={styles.preview} dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
      <a className={styles.skip} href="#preview-main">{say("انتقل للمحتوى", "Skip to content")}</a>
      <div className={styles.review}>{say("تصوّر التصميم الجديد · نسخة للمراجعة فقط", "New design concept · Review preview only")}<Link href="/">{say("الموقع الحالي", "Current website")}<ArrowUpLeft size={14} aria-hidden="true" /></Link></div>
      <header className={styles.header} data-menu-open={menuOpen}>
        <div className={`${styles.container} ${styles.headerInner}`}>
          <a href="#home" aria-label={say("خطوة — الرئيسية", "Khotwa — Home")}><Image src={`/preview/brand/${ar ? "arabic" : "english"}.svg`} alt={say("خطوة", "Khotwa")} width={124} height={40} className={styles.logo} priority /></a>
          <nav aria-label={say("القائمة الرئيسية", "Main navigation")} className={styles.desktopNav} aria-hidden={menuOpen} inert={menuOpen}>{links.map(([id, key]) => <a key={id} href={`#${id}`}>{key}</a>)}</nav>
          <div className={styles.headerActions}>
            <button className={styles.language} onClick={() => { toggleLang(); setMenuOpen(false); }} lang={ar ? "en" : "ar"}>{ar ? "English" : "العربية"}</button>
            <Link className={styles.headerCta} href="/register">{say("انضم لخطوة", "Join Khotwa")}<ArrowLeft className={styles.arrow} size={16} aria-hidden="true" /></Link>
            <button ref={menuButton} className={styles.menuButton} aria-expanded={menuOpen} aria-controls="preview-menu" aria-label={say(menuOpen ? "إغلاق القائمة" : "فتح القائمة", menuOpen ? "Close menu" : "Open menu")} onClick={() => setMenuOpen(!menuOpen)}><span className={styles.menuGlyphs} aria-hidden="true"><Menu /><X /></span></button>
          </div>
        </div>
        <div ref={menuRef} id="preview-menu" className={styles.mobileMenu} data-open={menuOpen} inert={!menuOpen} aria-hidden={!menuOpen}><div className={styles.menuClip}><nav aria-label={say("قائمة الجوال", "Mobile navigation")}>{links.map(([id, key]) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{t(key)}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></a>)}<Link href="/register" onClick={() => setMenuOpen(false)}>{say("انضم لخطوة", "Join Khotwa")}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></Link></nav></div></div>
      </header>

      <main id="preview-main">
        <section className={`${styles.container} ${styles.hero} ${styles.identityHero}`} id="home" aria-labelledby="hero-title">
          <div className={styles.heroCopy} data-language-copy data-enter>
            <p className={styles.eyebrow}><span />{say("خطوة · أسبوع داخل بيئة العمل", "Khotwa · A week in the workplace")}</p>
            <h1 id="hero-title">{say("الظل الوظيفي،", "Job shadowing")}<br /><span className={styles.headlineLast}>{say("لطلاب الجامعة.", "for university students.")}</span></h1>
            <p className={styles.heroDescription}>{say("يرافق الطلاب مهنيين في يوم عملهم، وتشارك الشركات خبرة فرقها. خطوة تربط المعرفة الجامعية بالتجربة المهنية.", "Students shadow professionals at work. Companies share their teams’ expertise. Khotwa connects university learning with first-hand career experience.")}</p>
            <div className={styles.heroActions}><a className={styles.button} href="/register">{say("سجّل كطالب", "Join as a student")}<ArrowLeft className={styles.arrow} size={19} aria-hidden="true" /></a><a href="/preview/forms/company/" className={styles.companyLink}>{say("تعاون كشركة", "Partner as a company")}<ArrowLeft className={styles.arrow} size={19} aria-hidden="true" /></a></div>
          </div>
          <div className={styles.heroVisual}>
            <div className={styles.photoFrame}><Image src="/image/2.jpg" alt={say("مشاركون يعملون بجانب فريق مهني في مقر شركة", "Participants working alongside a professional team in a company office")} fill sizes="100vw" priority className={styles.heroPhoto} /></div>
          </div>
        </section>

        <AudiencePaths ar={ar} />

        <section className={`${styles.container} ${styles.partnerStrip}`} id="partners" aria-label={say("شركاء خطوة", "Khotwa partners")}>
          <p><span>{say("شركاء يصنعون معنا فرصًا حقيقية", "Real opportunities, made possible by our partners")}</span><span className={styles.partnerControls}>
            <button type="button" onClick={() => movePartners(1)} aria-label={say("تحريك الشعارات إلى اليسار", "Move logos left")}><ArrowLeft size={16} aria-hidden="true" /></button>
            <button type="button" onClick={() => movePartners(-1)} aria-label={say("تحريك الشعارات إلى اليمين", "Move logos right")}><ArrowRight size={16} aria-hidden="true" /></button>
          </span></p>
          <div className={styles.partnerViewport} role="region" aria-label={say("شعارات الشركاء", "Partner logos")}>
            <div className={styles.partnerTrack} ref={partnerTrackRef}>
              {[0, 1].map(copy => <div key={copy} className={styles.partnerGroup} aria-hidden={copy === 1 ? true : undefined}>{partners.map((file, index) => <Image key={file} src={`/image/khotwa-partners/${file}`} alt={copy === 0 ? say(`شعار شريك خطوة ${index + 1}`, `Khotwa partner logo ${index + 1}`) : ""} width={144} height={80} />)}</div>)}
            </div>
          </div>
        </section>

        <section className={`${styles.container} ${styles.about}`} id="about" aria-labelledby="about-title">
          <div className={styles.sectionLabel}><span>01</span>{say("عن خطوة", "ABOUT KHOTWA")}</div>
          <div className={styles.aboutGrid}>
            <div className={styles.aboutContent} data-language-copy><h2 id="about-title">{say("أسبوع من الملاحظة،", "A week of observation,")}<br /><span>{say("والأسئلة، والتعلّم.", "questions and learning.")}</span></h2><p>{t("aboutDesc2")}</p><a href="#goals" className={styles.textLink}>{say("ما الذي تضيفه لك خطوة؟", "What will you take away?")}<ArrowLeft size={18} className={styles.arrow} aria-hidden="true" /></a></div>
            <div className={styles.aboutPhoto}><Image src="/image/1.jpg" width={800} height={558} sizes="(max-width: 760px) 90vw, 50vw" alt={say("طلاب يتعلّمون من خلال العمل على مشاريع تقنية", "Students learning through hands-on technical projects")} /></div>
          </div>
        </section>

        <section className={styles.purpose} id="goals" aria-labelledby="goals-title"><div className={`${styles.container} ${styles.purposeGrid}`}>
          <div className={styles.purposeIntro} data-language-copy><div className={styles.sectionLabel}><span>02</span>{say("لماذا خطوة؟", "WHY KHOTWA?")}</div><h2 id="goals-title">{say("ما الذي تضيفه", "What job shadowing")}<br /><span>{say("تجربة الظل الوظيفي؟", "helps you understand.")}</span></h2><p>{t("goalsDesc")}</p></div>
          <div className={styles.goalList}>{Array.from({length: 6}, (_, index) => index + 1).map(number => <div className={styles.goal} key={number}><h3><button onClick={() => setOpenGoal(openGoal === number ? null : number)} id={`goal-trigger-${number}`} aria-expanded={openGoal === number} aria-controls={`goal-${number}`}><span className={styles.goalNumber}>0{number}</span><span>{t(`goal${number}Title`)}</span><Plus size={20} aria-hidden="true" /></button></h3><div id={`goal-${number}`} className={styles.goalReveal} data-open={openGoal === number} inert={openGoal !== number} aria-hidden={openGoal !== number} role="region" aria-labelledby={`goal-trigger-${number}`}><div className={styles.goalClip}><p>{t(`goal${number}Desc`)}</p></div></div></div>)}</div>
          <div className={styles.servicePhoto}><Image src="/image/2.jpg" fill sizes="(max-width: 760px) 90vw, 40vw" alt={say("مشاركون داخل بيئة العمل", "Participants in a workplace")} /></div>
        </div></section>

        <section className={`${styles.container} ${styles.stories}`} id="stories" aria-labelledby="stories-title"><div className={styles.testimonialIntro} data-language-copy><p className={styles.eyebrow}><span />{say("من عاشوا التجربة", "PEOPLE WHO EXPERIENCED IT")}</p><h2 id="stories-title">{say("من تجربة", "From a student’s")}<br /><span>{say("أحد المشاركين.", "experience.")}</span></h2><a href="#story-quote" className={styles.button}>{say("اقرأ التجارب", "Read their stories")}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></a></div><figure ref={storyRef} className={styles.featuredStory} id="story-quote"><Quote size={34} aria-hidden="true" /><blockquote aria-live="polite">{t(`story${activeStory}Text`).replace(/^"|"$/g, "")}</blockquote><figcaption><div><strong>{t(`story${activeStory}Name`)}</strong><span>{t(`story${activeStory}Role`)}</span></div><div className={styles.storyControls}><span dir="ltr">0{activeStory} / 02</span><button onClick={()=>setActiveStory(activeStory===1?2:1)} aria-label={say("التجربة السابقة", "Previous story")}><ArrowRight size={17} aria-hidden="true" /></button><button onClick={()=>setActiveStory(activeStory===1?2:1)} aria-label={say("التجربة التالية", "Next story")}><ArrowLeft size={17} aria-hidden="true" /></button></div></figcaption></figure></section>

        <section className={`${styles.closing} ${styles.sharedClosing}`} aria-labelledby="closing-title"><div className={`${styles.container} ${styles.closingInner}`}><div><p className={styles.eyebrow}>{say("طموح يلتقي بالخبرة", "AMBITION MEETS EXPERIENCE")}</p><h2 id="closing-title">{say("ابدأ تجربتك،", "Join the experience,")}<br />{say("أو استضفها.", "or host it.")}</h2></div><div className={styles.closingActions}>{register}<a href="/preview/forms/company/" className={styles.textLink}>{say("تعاون كشركة", "Partner as a company")}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></a></div></div></section>
      </main>

      <footer className={styles.footer}><div className={styles.container}><div className={styles.footerTop}><div className={styles.footerBrand}><div className={styles.footerLogo}><Image src={`/preview/brand/${ar ? "arabic" : "english"}.svg`} alt={say("خطوة", "Khotwa")} width={124} height={40} /></div><p>{say("مبادرة للظل الوظيفي تربط طلاب الجامعة ببيئات العمل.", "A job-shadowing initiative connecting university students with workplaces.")}</p></div><nav aria-label={say("روابط التذييل", "Footer links")}>{links.map(([id, key]) => <a key={id} href={`#${id}`}>{key}</a>)}</nav><div className={styles.contact}><span>{t("footerContact")}</span><a href="mailto:khotwa.scc@gmail.com" dir="ltr">khotwa.scc@gmail.com<ArrowUpLeft size={18} aria-hidden="true" /></a></div></div><div className={styles.footerBottom}><p>{t("footerRights")}</p><span>{say("تجربة مهنية. بداية واعية.", "Real experience. An informed beginning.")}</span></div><div className={styles.footerWordmark}><Image src={`/preview/brand/${ar ? "arabic" : "english"}.svg`} alt="" width={1200} height={348} /></div></div></footer>
    </div>
  );
}
