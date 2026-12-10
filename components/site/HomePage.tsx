"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpLeft, Menu, X, Plus, ArrowRight, Quote } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import styles from "./site.module.css";
import AudiencePaths from "./audience-paths";
import Impact from "./impact";

const partners = ["p1.jpg", "p2.jpg", "P3.jpg", "p4.jpg", "p5.jpg", "p6.jpg", "p7.jpg", "p8.jpg", "p9.png", "p10.jpg", "p11.jpg", "p12.jpg", "p13.jpg", "p14.webp"];

export default function HomePage() {
  const { lang, t, toggleLang } = useLanguage();
  const ar = lang === "ar";
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGoal, setOpenGoal] = useState<number | null>(1);
  const [activeStory, setActiveStory] = useState(1);
  const rootRef = useRef<HTMLDivElement>(null);
  const previousLanguage = useRef(lang);
  const storyTrack = useRef<HTMLDivElement>(null);
  const storyDrag = useRef<{ x: number; scroll: number; moved: number } | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const say = (arabic: string, english: string) => ar ? arabic : english;
  const links = [["about", say("عن خطوة", "About")], ["how", say("كيف تمشي", "How it works")], ["stories", say("تجارب", "Stories")]];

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


  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = rootRef.current;
    const stopMotion = () => {
      if (preference.matches) root?.getAnimations({ subtree: true }).forEach(animation => {
        if (!(animation instanceof CSSAnimation)) animation.cancel();
      });
    };
    preference.addEventListener("change", stopMotion);
    return () => {
      preference.removeEventListener("change", stopMotion);
      root?.getAnimations({ subtree: true }).forEach(animation => {
        if (!(animation instanceof CSSAnimation)) animation.cancel();
      });
    };
  }, []);

  const STORY_COUNT = 2;
  const storySlides = () => Array.from(storyTrack.current?.querySelectorAll<HTMLElement>("[data-story]") || []);
  const goToStory = (number: number) => {
    const target = ((number - 1 + STORY_COUNT) % STORY_COUNT) + 1;
    const track = storyTrack.current;
    const slide = storySlides()[target - 1];
    setActiveStory(target);
    if (!track || !slide) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: track.scrollLeft + slide.getBoundingClientRect().left - track.getBoundingClientRect().left, behavior: smooth ? "smooth" : "auto" });
  };
  // Keep the counter and dots in step with swipes and scrolling.
  const onStoryScroll = () => {
    const track = storyTrack.current;
    if (!track || storyDrag.current) return;
    const left = track.getBoundingClientRect().left;
    let nearest = 1;
    let best = Infinity;
    storySlides().forEach((slide, index) => {
      const distance = Math.abs(slide.getBoundingClientRect().left - left);
      if (distance < best) { best = distance; nearest = index + 1; }
    });
    if (nearest !== activeStory) setActiveStory(nearest);
  };
  // Mouse users can drag the slides; touch screens swipe natively.
  const onStoryPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = storyTrack.current;
    if (event.pointerType !== "mouse" || event.button !== 0 || !track || (event.target as HTMLElement).closest("button")) return;
    storyDrag.current = { x: event.clientX, scroll: track.scrollLeft, moved: 0 };
    track.setPointerCapture(event.pointerId);
    track.dataset.dragging = "true";
  };
  const onStoryPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = storyDrag.current;
    const track = storyTrack.current;
    if (!drag || !track) return;
    drag.moved = event.clientX - drag.x;
    track.scrollLeft = drag.scroll - drag.moved;
  };
  const onStoryPointerUp = () => {
    const drag = storyDrag.current;
    const track = storyTrack.current;
    if (!drag || !track) return;
    storyDrag.current = null;
    delete track.dataset.dragging;
    // In Arabic the next story sits to the left, so dragging to the right brings it in.
    const forward = ar ? drag.moved > 0 : drag.moved < 0;
    goToStory(Math.abs(drag.moved) > 60 ? activeStory + (forward ? 1 : -1) : activeStory);
  };
  const onStoryKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const forward = (event.key === "ArrowLeft") === ar;
    goToStory(activeStory + (forward ? 1 : -1));
  };

  const companyHref = "/company";
  const studentCta = say("سجّل كطالب", "Join as a student");
  const companyCta = say("استضيفوا طالبًا", "Host a student");

  const steps: [string, string][] = [
    [say("سجّل", "Apply"), say("عبّ النموذج وارفع سيرتك الذاتية في دقايق", "Fill in the form and upload your CV in a few minutes")],
    [say("رتّب اختياراتك", "Rank your choices"), say("اختر المجالات اللي تهمّك ورتّب الشركات حسب رغبتك", "Pick the fields you care about and rank the companies in the order you prefer")],
    [say("داوم أسبوعك", "Do your week"), say("إذا تم اختيارك نوصلك بالشركة وتبدأ أسبوعك مع الفريق", "If you’re selected we connect you with the company and your week with the team begins")],
  ];

  const goals: [string, string][] = [
    [say("تعرف السوق من داخله", "Know the market from the inside"), say("تتعرّف على ناس يشتغلون في مجالك وتبني علاقات تنفعك بعد التخرج", "Meet people who work in your field and build relationships that help after graduation")],
    [say("خبرة تكتبها في سيرتك", "Experience for your CV"), say("أسبوع حقيقي في شركة حقيقية تطبّق فيه اللي درسته", "A real week at a real company where you put what you’ve studied to use")],
    [say("مهارات ما تدرّسها القاعة", "Skills a lecture hall can’t teach"), say("التواصل والعمل مع فريق وحل المشاكل تتعلّمها وأنت تشوفها قدامك", "Communication and teamwork and problem solving learned by watching them happen in front of you")],
    [say("قرار مهني على بيّنة", "A career choice made with open eyes"), say("تجرّب المجال قبل ما تلتزم به وتختار مسارك وأنت فاهم وش ينتظرك", "Try the field before you commit to it and choose your path knowing what to expect")],
    [say("للشركات: مواهب تعرفونها بدري", "For companies: meet talent early"), say("تتعرّفون على طلاب مميّزين قبل تخرّجهم وتبنون علاقة مع من قد يكون زميلكم القادم", "Get to know standout students before they graduate and build a relationship with someone who may be your next colleague")],
    [say("جسر بين الجامعة والسوق", "A bridge between campus and the market"), say("نقرّب المسافة بين اللي يُدرَّس في الجامعة واللي يحتاجه السوق فعلًا", "We narrow the distance between what universities teach and what the market actually needs")],
  ];

  return (
    <div ref={rootRef} className={styles.preview} dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
      <a className={styles.skip} href="#preview-main">{say("انتقل للمحتوى", "Skip to content")}</a>
      <header className={styles.header} data-menu-open={menuOpen}>
        <div className={`${styles.container} ${styles.headerInner}`}>
          <a href="#home" aria-label={say("خطوة — الرئيسية", "Khotwa — Home")}><Image src={`/preview/brand/${ar ? "arabic" : "english"}.svg`} alt={say("خطوة", "Khotwa")} width={124} height={40} className={styles.logo} priority /></a>
          <nav aria-label={say("القائمة الرئيسية", "Main navigation")} className={styles.desktopNav} aria-hidden={menuOpen} inert={menuOpen}>{links.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav>
          <div className={styles.headerActions}>
            <button className={styles.language} onClick={() => { toggleLang(); setMenuOpen(false); }} lang={ar ? "en" : "ar"}>{ar ? "English" : "العربية"}</button>
            <button ref={menuButton} className={styles.menuButton} aria-expanded={menuOpen} aria-controls="preview-menu" aria-label={say(menuOpen ? "إغلاق القائمة" : "فتح القائمة", menuOpen ? "Close menu" : "Open menu")} onClick={() => setMenuOpen(!menuOpen)}><span className={styles.menuGlyphs} aria-hidden="true"><Menu /><X /></span></button>
          </div>
        </div>
        <div ref={menuRef} id="preview-menu" className={styles.mobileMenu} data-open={menuOpen} inert={!menuOpen} aria-hidden={!menuOpen}><div className={styles.menuClip}><nav aria-label={say("قائمة الجوال", "Mobile navigation")}>{links.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{label}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></a>)}<Link href="/register" onClick={() => setMenuOpen(false)}>{studentCta}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></Link><Link href={companyHref} onClick={() => setMenuOpen(false)}>{companyCta}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></Link></nav></div></div>
      </header>

      <main id="preview-main">
        <section className={`${styles.container} ${styles.hero} ${styles.identityHero}`} id="home" aria-labelledby="hero-title">
          <div className={styles.heroCopy} data-language-copy data-enter>
            <p className={styles.eyebrow}><span />{say("أسبوع واحد في شركة حقيقية", "One week inside a real company")}</p>
            <h1 id="hero-title">{say("جرّب تكون موظف", "Try being an employee")}<br /><span className={styles.headlineLast}>{say("قبل ما تتخرّج", "before you graduate")}</span></h1>
            <p className={styles.heroDescription}>{say("أسبوع واحد تداوم فيه مع فريق حقيقي في شركة سعودية وتشوف الشغل على طبيعته وتطلع وأنت عارف وش يناسبك", "Spend one week with a real team at a Saudi company and see the work as it really is")}</p>
            <div className={styles.heroActions}><Link className={styles.button} href="/register">{studentCta}<ArrowLeft className={styles.arrow} size={19} aria-hidden="true" /></Link><Link href={companyHref} className={styles.companyLink}>{companyCta}<ArrowLeft className={styles.arrow} size={19} aria-hidden="true" /></Link></div>
          </div>
          <div className={styles.heroVisual}>
            <div className={styles.photoFrame}><Image src="/image/2.jpg" alt={say("مشاركون يعملون بجانب فريق مهني في مقر شركة", "Participants working alongside a professional team in a company office")} fill sizes="100vw" priority className={styles.heroPhoto} /></div>
          </div>
        </section>

        <section className={`${styles.container} ${styles.partnerStrip}`} id="partners" aria-label={say("شركاء خطوة", "Khotwa partners")}>
          <p><span>{say("شركاء مشوا معنا خطوة بخطوة", "Partners who have walked with us step by step")}</span></p>
          <div className={styles.partnerViewport}>
            <div className={styles.partnerTrack}>
              {[0, 1].map(copy => <div key={copy} className={styles.partnerGroup} aria-hidden={copy === 1 ? true : undefined}>{partners.map((file, index) => <Image key={file} src={`/image/khotwa-partners/${file}`} alt={copy === 0 ? say(`شعار شريك خطوة ${index + 1}`, `Khotwa partner logo ${index + 1}`) : ""} width={144} height={80} />)}</div>)}
            </div>
          </div>
        </section>

        <section className={`${styles.container} ${styles.about}`} id="about" aria-labelledby="about-title">
          <div className={styles.aboutGrid}>
            <div className={styles.aboutContent} data-language-copy><h2 id="about-title">{say("أسبوع واحد", "One week")}<br /><span>{say("يجاوب أسئلة كثيرة", "answers a lot of questions")}</span></h2><p>{say("في خطوة تداوم في مقر الشركة مثل أي موظف وتجلس مع الفريق وتتابع شغلهم يوم بيوم وتشارك في مشاريع حقيقية", "With Khotwa you show up at the company’s office like any employee and follow the team’s work day by day and take part in real projects")}</p></div>
            <div className={styles.aboutPhoto}><Image src="/image/1.jpg" width={800} height={558} sizes="(max-width: 760px) 90vw, 50vw" alt={say("طلاب يتعلّمون من خلال العمل على مشاريع تقنية", "Students learning through hands-on technical projects")} /></div>
          </div>
        </section>

        <Impact ar={ar} />

        <section className={`${styles.container} ${styles.steps}`} id="how" aria-labelledby="steps-title">
          <div className={styles.stepsHeading} data-language-copy><p className={styles.eyebrow}><span />{say("كيف تمشي؟", "HOW IT WORKS")}</p><h2 id="steps-title">{say("من التسجيل", "From sign-up")}<br /><span>{say("إلى أول يوم دوام", "to your first day")}</span></h2></div>
          <ol className={styles.stepList}>{steps.map(([title, text], index) => <li key={title} className={styles.step}><span className={styles.stepNumber} aria-hidden="true">{index + 1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol>
        </section>

        <section className={styles.purpose} id="goals" aria-labelledby="goals-title"><div className={`${styles.container} ${styles.purposeGrid}`}>
          <div className={styles.purposeIntro} data-language-copy><div className={styles.sectionLabel}>{say("ليش خطوة؟", "WHY KHOTWA?")}</div><h2 id="goals-title">{say("وش تطلع به", "What you take away")}<br /><span>{say("من هالأسبوع؟", "from the week")}</span></h2><p>{say("الجامعة تعطيك الأساس وخطوة توريك كيف يُستخدم", "University gives you the foundation and Khotwa shows you how it gets used")}</p></div>
          <div className={styles.goalList}>{goals.map(([title, text], index) => { const number = index + 1; return <div className={styles.goal} key={number}><h3><button onClick={() => setOpenGoal(openGoal === number ? null : number)} id={`goal-trigger-${number}`} aria-expanded={openGoal === number} aria-controls={`goal-${number}`}><span className={styles.goalNumber}>0{number}</span><span>{title}</span><Plus size={20} aria-hidden="true" /></button></h3><div id={`goal-${number}`} className={styles.goalReveal} data-open={openGoal === number} inert={openGoal !== number} aria-hidden={openGoal !== number} role="region" aria-labelledby={`goal-trigger-${number}`}><div className={styles.goalClip}><p>{text}</p></div></div></div>; })}</div>
          <div className={styles.servicePhoto}><Image src="/image/2.jpg" fill sizes="(max-width: 760px) 90vw, 40vw" alt={say("مشاركون داخل بيئة العمل", "Participants in a workplace")} /></div>
        </div></section>

        <section className={`${styles.container} ${styles.stories}`} id="stories" aria-labelledby="stories-title"><div className={styles.testimonialIntro} data-language-copy><p className={styles.eyebrow}><span />{say("ناس جرّبوا خطوة", "PEOPLE WHO DID KHOTWA")}</p><h2 id="stories-title">{say("اسمعها", "Hear it")}<br /><span>{say("منهم", "from them")}</span></h2></div><div className={styles.storySlider} role="region" aria-roledescription={say("شرائح", "carousel")} aria-label={say("تجارب المشاركين", "Participant stories")}><div ref={storyTrack} className={styles.storyTrack} id="story-quote" tabIndex={0} onScroll={onStoryScroll} onKeyDown={onStoryKey} onPointerDown={onStoryPointerDown} onPointerMove={onStoryPointerMove} onPointerUp={onStoryPointerUp} onPointerCancel={onStoryPointerUp}>{Array.from({ length: STORY_COUNT }, (_, index) => { const number = index + 1; const current = number === activeStory; return <figure key={number} data-story className={`${styles.featuredStory} ${styles.storySlide}`} aria-roledescription={say("شريحة", "slide")} aria-label={`${number} / ${STORY_COUNT}`} aria-hidden={!current} inert={!current}><Quote size={34} aria-hidden="true" /><blockquote>{t(`story${number}Text`).replace(/^"|"$/g, "")}</blockquote><figcaption><div><strong>{t(`story${number}Name`)}</strong><span>{t(`story${number}Role`)}</span></div><div className={styles.storyControls}><span className={styles.storyDots}>{Array.from({ length: STORY_COUNT }, (_, dot) => <button key={dot} type="button" className={styles.storyDot} aria-current={dot + 1 === activeStory} aria-label={say(`التجربة ${dot + 1}`, `Story ${dot + 1}`)} onClick={() => goToStory(dot + 1)} />)}</span><span dir="ltr">0{activeStory} / 0{STORY_COUNT}</span><button type="button" onClick={() => goToStory(activeStory - 1)} aria-label={say("التجربة السابقة", "Previous story")}>{ar ? <ArrowRight size={17} aria-hidden="true" /> : <ArrowLeft size={17} aria-hidden="true" />}</button><button type="button" onClick={() => goToStory(activeStory + 1)} aria-label={say("التجربة التالية", "Next story")}>{ar ? <ArrowLeft size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}</button></div></figcaption></figure>; })}</div><p className={styles.srOnly} aria-live="polite">{say(`التجربة ${activeStory} من ${STORY_COUNT}`, `Story ${activeStory} of ${STORY_COUNT}`)}</p></div></section>

        <AudiencePaths ar={ar} />
      </main>

      <footer className={styles.footer}><div className={styles.container}><div className={styles.footerTop}><div className={styles.footerBrand}><div className={styles.footerLogo}><Image src={`/preview/brand/${ar ? "arabic" : "english"}.svg`} alt={say("خطوة", "Khotwa")} width={124} height={40} /></div><p>{say("مبادرة تعرّف طلاب الجامعة على بيئة العمل قبل التخرج", "An initiative that introduces university students to the workplace before they graduate")}</p></div><nav aria-label={say("روابط التذييل", "Footer links")}>{links.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav><div className={styles.contact}><Link href="/contact" className={styles.contactLink}>{say("تواصل معنا", "Get in touch")}<ArrowLeft className={styles.arrow} size={18} aria-hidden="true" /></Link><a href="https://www.linkedin.com/company/khotwa-%D8%AE%D8%B7%D9%88%D8%A9" target="_blank" rel="noopener noreferrer" dir="ltr">LinkedIn<ArrowUpLeft size={18} aria-hidden="true" /></a><a href="https://x.com/SccKhotwa" target="_blank" rel="noopener noreferrer" dir="ltr">X<ArrowUpLeft size={18} aria-hidden="true" /></a></div></div><div className={styles.footerBottom}><p>{say("© 2026 مبادرة خطوة", "© 2026 Khotwa Initiative")}</p><span className={styles.aiClub}>{say("إحدى مبادرات", "An initiative of")}<Image src="/preview/brand/ai-club-ink.png" alt={say("نادي الذكاء الاصطناعي بجامعة الملك سعود", "Artificial Intelligence Club, King Saud University")} width={480} height={117} /></span></div><div className={styles.footerWordmark}><Image src={`/preview/brand/${ar ? "arabic" : "english"}.svg`} alt="" width={1200} height={348} /></div></div></footer>
    </div>
  );
}
