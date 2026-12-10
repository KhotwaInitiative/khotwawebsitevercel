"use client";

import { ArrowLeft, ArrowRight, GraduationCap } from "lucide-react";
import { Stage, type LookTokens } from "../stageshow/kit/stage";
import { Text, Window } from "../stageshow/kit/window";
import { Card } from "../stageshow/kit/parts/Card";
import { Row } from "../stageshow/kit/parts/Row";
import { Field } from "../stageshow/kit/controls/Field";
import "./registration.css";

const tokens: LookTokens = {
  "--ss-font": "KhotwaPreview",
  "--ss-mono": "KhotwaPreview",
  "--ss-surface": "#ffffff",
  "--ss-canvas": "#eef0f4",
  "--ss-well": "#ffffff",
  "--ss-raised": "#ffffff",
  "--ss-text-strong": "#0c263b",
  "--ss-text": "#0c263b",
  "--ss-text-faint": "#0c263ba6",
  "--ss-icon": "#0c263b",
  "--ss-icon-faint": "#0c263b99",
  "--ss-accent": "#0c263b",
  "--ss-accent-soft": "#abcfe060",
  "--ss-accent-text": "#0c263b",
  "--ss-line": "#0c263b16",
  "--ss-line-faint": "#0c263b0d",
  "--ss-radius-window": "16px",
  "--ss-radius-lg": "14px",
  "--ss-shadow-hero": "0 12px 36px #0c263b12, 0 0 0 1px #0c263b0d",
  "--ss-shadow-satellite": "0 14px 35px #0c263b20, 0 2px 6px #0c263b08",
};

/** Still illustration of the existing registration form; never submits data. */
export default function RegistrationDemo({ ar }: { ar: boolean }) {
  const say = (arabic: string, english: string) => ar ? arabic : english;
  const steps = [say("البيانات الشخصية", "Personal details"), say("المعلومات الجامعية", "Academic details"), say("اهتماماتك", "Your interests"), say("تفضيلاتك", "Your preferences")];

  return (
    <figure className="kw-registration" aria-label={say("معاينة توضيحية لخطوات التسجيل", "Illustration of the registration steps")}>
      <div className="kw-registration__scene" aria-hidden="true" dir="ltr">
        <Stage width={400} height={310} compact={{ below: 400, width: 318, height: 310 }} fidelity="realistic" theme="light" tokens={tokens}>
          {() => (
            <>
              <Window url="/register" lights="grey" className="kw-registration__window">
                <aside className="kw-registration__sidebar" dir={ar ? "rtl" : "ltr"}>
                  <GraduationCap size={20} strokeWidth={1.5} />
                  {steps.map((label, index) => <Row key={index} pad={8} selected={index === 1} className="kw-registration__step" title={<Text style={{fontSize: 11}}>{label}</Text>} />)}
                </aside>
                <div className="kw-registration__main" dir={ar ? "rtl" : "ltr"}>
                  <div className="kw-registration__title"><Text style={{fontSize: 14}}>{say("المعلومات الجامعية", "Academic details")}</Text></div>
                  <Field label={say("الجامعة", "University")} value={say("جامعة الملك سعود", "King Saud University")} />
                  <Field label={say("التخصص", "Major")} value={say("علوم الحاسب", "Computer Science")} />
                  <Field label={say("عام التخرج", "Graduation year")} value="2027" />
                </div>
              </Window>
              <Card pad="large" gap={12} lift className="kw-registration__detail" dir={ar ? "rtl" : "ltr"}>
                <Text style={{fontSize: 12}}>{say("خطوة بخطوة", "Step by step")}</Text>
                <div className="kw-registration__number" dir="ltr"><span>02</span><span>/ 04</span></div>
                <div className="kw-registration__track" aria-hidden="true">{[1,2,3,4].map(step=><i key={step} data-current={step===2 || undefined} data-done={step<2 || undefined} />)}</div>
                <div className="kw-registration__next">{ar ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}</div>
              </Card>
            </>
          )}
        </Stage>
      </div>
      <figcaption>{say("معاينة توضيحية · بيانات نموذجية", "Registration illustration · Sample details")}</figcaption>
    </figure>
  );
}
