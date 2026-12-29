"use client";

import { useEffect, useState, ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod"; 
import Link from "next/link";
import Image from "next/image";
import { Lock, CheckCircle, X, ArrowLeft, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { SAUDI_UNIVERSITIES, PROFESSIONAL_MAJORS } from "@/lib/university-and-majors";
import { getAllSkillsGrouped } from "@/lib/skills";
import { ABOUT_YOU_MAX, CITIES, COMPANIES, DURATIONS, EXPERTISE_FIELDS, companyById, STAGES, needsTravelAnswer, rankedCompanyLabel } from "@/lib/companies";
import CompanyRanking from "./CompanyRanking";

const TOTAL_STEPS = 6;
const ACADEMIC_STEP = 2;

const EXPERTISE_OPTIONS = Object.values(EXPERTISE_FIELDS);

// Zod validation schemas
const phoneRegex = /^05\d{8}$/;

const FullSchema = z.object({
  full_name: z.string().min(2, "regErrorFullNameRequired"),
  gender: z.enum(["male", "female"], {
    required_error: "regErrorGenderRequired",
    invalid_type_error: "regErrorGenderRequired",
  }),
  email: z.string().min(1, "regErrorEmailRequired").email("regErrorEmailInvalid"),
  phone_number: z.string().min(1, "regErrorPhoneRequired").regex(phoneRegex, "regErrorPhoneInvalid"),
  city: z.string().min(1, "regErrorCityRequired"),
  willing_to_travel: z.enum(["yes", "no"]).optional(),
  full_time: z.enum(["yes", "no"], {
    required_error: "regErrorAnswerRequired",
    invalid_type_error: "regErrorAnswerRequired",
  }),
  start_jan_3: z.enum(["yes", "no"], {
    required_error: "regErrorAnswerRequired",
    invalid_type_error: "regErrorAnswerRequired",
  }),
  free_jan_10_to_14: z.enum(["yes", "no"], {
    required_error: "regErrorAnswerRequired",
    invalid_type_error: "regErrorAnswerRequired",
  }),
  education_stage: z.enum(["High school", "University", "Fresh graduate"], {
    required_error: "regErrorStageRequired",
    invalid_type_error: "regErrorStageRequired",
  }),
  // Needed only for some stages, so validateStep checks these three.
  university: z.string().default(""),
  university_other: z.string().default(""),
  major: z.string().default(""),
  major_other: z.string().default(""),
  graduation_year: z.string().default(""),
  linkedin: z.string().default(""),
  skills: z.array(z.string()).min(1, "regErrorSkillsRequired").max(7, "regErrorSkillsMax"),
  experience_projects: z.string().optional().or(z.literal("")),
  commitment_duration: z.enum(DURATIONS, {
    required_error: "regErrorCommitmentRequired",
    invalid_type_error: "regErrorCommitmentRequired",
  }),
  continue_after: z.enum(["yes", "no"], {
    required_error: "regErrorContinueRequired",
    invalid_type_error: "regErrorContinueRequired",
  }),
  about_you: z.string().trim().min(1, "regErrorAboutYouRequired").max(ABOUT_YOU_MAX),
  cv_link: z.string().trim().min(1, "regErrorCVRequired").regex(/^https?:\/\/[^\s.]+\.[^\s]{2,}$/i, "regErrorCvLinkInvalid").max(500, "regErrorCvLinkInvalid"),
});

type FormData = z.infer<typeof FullSchema>;

function RatingRow({ label, value, onChange }: { label: string; value: number; onChange: (score: number) => void }) {
  return (
    <label className="block py-4">
      <span className="flex items-center justify-between gap-3 mb-2">
        <bdi className="font-semibold text-gray-800">{label}</bdi>
        <span className={`text-sm font-bold ${value > 1 ? "text-[#F24E24]" : "text-gray-400"}`} dir="ltr">
          {value}/10
        </span>
      </span>
      <input
        type="range"
        min="1"
        max="10"
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#F24E24]"
      />
    </label>
  );
}

export default function RegisterForm({ isRegistrationOpen }: { isRegistrationOpen: boolean }) {
  const { lang, t, toggleLang } = useLanguage();
  const getErrorText = (message?: string) => (message ? t(message) : "");

  const [currentStep, setCurrentStep] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [isInfoConfirmed, setIsInfoConfirmed] = useState(false);
  const [isDurationConfirmed, setIsDurationConfirmed] = useState(false);
  const resetConsents = () => {
    setIsInfoConfirmed(false);
    setIsDurationConfirmed(false);
  };
  const [skillInput, setSkillInput] = useState("");
  const [skillsDropdownOpen, setSkillsDropdownOpen] = useState(false);
  const [searchSkill, setSearchSkill] = useState("");
  const [companiesOrder, setCompaniesOrder] = useState<string[]>(() => COMPANIES.map((company) => company.id));
  const [ranked, setRanked] = useState(false);
  // Every field starts at 1, so students only raise the ones they know.
  const [ratings, setRatings] = useState<Record<string, number>>(() => Object.fromEntries(EXPERTISE_OPTIONS.map((field) => [field.en, 1])));
  const [otherField, setOtherField] = useState("");
  const [otherRating, setOtherRating] = useState(1);
  const [stepError, setStepError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    trigger,
    getValues,
    setValue,
    setError,
    clearErrors,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(FullSchema) as any,
    mode: "onBlur",
    defaultValues: {
      skills: [],
    },
  });

  const selectedUniversity = watch("university");
  const selectedMajor = watch("major");
  const skills = watch("skills");
  const stage = watch("education_stage");
  const asksUniversity = stage === "University" || stage === "Fresh graduate";
  const asksGraduationYear = stage === "University";
  // High school students have nothing to answer in the academic step, so they go past it.
  const skipsAcademicStep = stage === "High school";
  const totalSteps = skipsAcademicStep ? TOTAL_STEPS - 1 : TOTAL_STEPS;
  const stepNumber = skipsAcademicStep && currentStep > ACADEMIC_STEP ? currentStep : currentStep + 1;
  // Asked only outside Riyadh and Jeddah, where the companies are.
  const asksTravel = needsTravelAnswer(watch("city") ?? "");

  const companyName = (id: string) => companyById(id)?.name[lang === "ar" ? "ar" : "en"] ?? id;

  // An error about this step goes away as soon as the student changes an answer.
  useEffect(() => setStepError(""), [companiesOrder, ratings, currentStep]);

  /** What is saved: every field with its rating, strongest first. */
  const ratedFields = [
    ...EXPERTISE_OPTIONS.map((field) => ({ name: field.en, score: ratings[field.en] })),
    ...(otherField.trim() ? [{ name: otherField.trim(), score: otherRating, isCustom: true }] : []),
  ].sort((a, b) => b.score - a.score);
  const fieldName = (name: string) => EXPERTISE_OPTIONS.find((field) => field.en === name)?.[lang === "ar" ? "ar" : "en"] ?? name;

  /**
   * Checks an answer that is only needed in some cases. The schema cannot do this step by step:
   * zod skips checks across fields while the later steps are still empty.
   */
  const requireAnswer = (needed: boolean, field: "willing_to_travel" | "university" | "university_other" | "major" | "major_other" | "graduation_year", message: string) => {
    if (!needed || getValues(field)?.trim()) return true;
    setError(field, { type: "required", message });
    return false;
  };

  const validateStep = async (): Promise<boolean> => {
    if (currentStep === 0) {
      return trigger(["education_stage", "full_name", "gender", "email", "phone_number", "city"]);
    } else if (currentStep === 1) {
      // Clear an untouched radio first: the form library reads it as null, which the schema refuses.
      if (!getValues("willing_to_travel")) setValue("willing_to_travel", undefined);
      const valid = await trigger(["full_time", "commitment_duration", "start_jan_3", "free_jan_10_to_14", "continue_after"]);
      const travelOk = requireAnswer(asksTravel, "willing_to_travel", "regErrorAnswerRequired");
      return valid && travelOk;
    } else if (currentStep === 2) {
      const answers = [
        requireAnswer(asksUniversity, "university", "regErrorUniversityRequired"),
        requireAnswer(asksUniversity && selectedUniversity === "Other", "university_other", "regErrorUniversityOtherRequired"),
        requireAnswer(asksUniversity, "major", "regErrorMajorRequired"),
        requireAnswer(asksUniversity && selectedMajor === "Other", "major_other", "regErrorMajorOtherRequired"),
        requireAnswer(asksGraduationYear, "graduation_year", "regErrorGraduationYearRequired"),
      ];
      return answers.every(Boolean);
    } else if (currentStep === 3) {
      return trigger(["skills", "experience_projects", "cv_link", "linkedin", "about_you"]);
    } else if (currentStep === 4) {
      if (ratedFields.every((field) => field.score === 1)) {
        setStepError(lang === "ar" ? "ارفع تقييم المجالات اللي تعرفها" : "Raise the rating of the fields you know");
        return false;
      }
    } else if (currentStep === 5) {
      if (!ranked) {
        setStepError(lang === "ar" ? "رتّب الشركات حسب رغبتك أول" : "Put the companies in your order first");
        return false;
      }
    }
    return true;
  };

  const goNext = async () => {
    const isValid = await validateStep();
    if (isValid && currentStep < TOTAL_STEPS - 1) {
      setCurrentStep((s) => s + (skipsAcademicStep && s + 1 === ACADEMIC_STEP ? 2 : 1));
    }
  };

  const goPrev = () => {
    if (currentStep > 0) {
      setCurrentStep((s) => s - (skipsAcademicStep && s - 1 === ACADEMIC_STEP ? 2 : 1));
    }
  };

  const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    setValue("phone_number", value);
    setSubmissionError("");
    if (phoneRegex.test(value)) clearErrors("phone_number");
  };

  const handleSubmitClick = async () => {
    // Validate the last step before showing confirmation
    const isValid = await validateStep();
    if (isValid) {
      setShowConfirmation(true);
    }
  };

  const addSkill = (skill: string) => {
    const currentSkills = getValues("skills") || [];
    const lowerSkill = skill.trim().toLowerCase();
    
    // Check if skill already exists (case-insensitive)
    if (currentSkills.some(s => s.toLowerCase() === lowerSkill)) {
      return; // Skill already added
    }
    
    if (currentSkills.length < 7 && lowerSkill) {
      const newSkills = [...currentSkills, lowerSkill];
      setValue("skills", newSkills);
      setSkillInput("");
      setSearchSkill("");
      setSkillsDropdownOpen(false);
      clearErrors("skills");
    }
  };

  const handleSkillInputKeypress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (skillInput.trim()) {
        addSkill(skillInput);
      }
    }
  };

  const removeSkill = (index: number) => {
    const currentSkills = getValues("skills") || [];
    const newSkills = currentSkills.filter((_, i) => i !== index);
    setValue("skills", newSkills);
  };

  const handleFormSubmit = handleSubmit(async () => {
    if (currentStep !== TOTAL_STEPS - 1) return;

    setSubmissionError("");
    resetConsents();
    setShowConfirmation(true);
  });

  const handleConfirmedSubmit = async () => {
    if (!isInfoConfirmed || !isDurationConfirmed) return;
    setIsSubmitting(true);

    try {
      const data = getValues();
      const universityName =
        data.university === "Other" ? data.university_other : data.university;
      const majorName = data.major === "Other" ? data.major_other : data.major;

      const formData = new FormData();
      formData.append("full_name", data.full_name);
      formData.append("gender", data.gender);
      formData.append("email", data.email);
      formData.append("phone_number", data.phone_number);
      formData.append("education_stage", data.education_stage);
      if (asksUniversity) {
        formData.append("university", universityName || "");
        formData.append("major", majorName || "");
        formData.append("graduation_year", asksGraduationYear ? data.graduation_year : "Fresh Graduate");
      }
      formData.append("linkedin", data.linkedin || "");
      formData.append("skills", JSON.stringify(data.skills));
      formData.append("experience_projects", data.experience_projects || "");
      // No extra column in the database: the answer to "continue after?" is kept with the duration.
      formData.append("commitment_duration", `${data.commitment_duration} | continue after: ${data.continue_after}`);
      const formattedCompaniesOrder = companiesOrder.map(rankedCompanyLabel);
      formData.append("companies_ratings", JSON.stringify(formattedCompaniesOrder));
      formData.append("expertise_fields", JSON.stringify(ratedFields));
      formData.append("city", data.city);
      if (asksTravel) formData.append("willing_to_travel", data.willing_to_travel || "");
      formData.append("full_time", data.full_time);
      formData.append("start_jan_3", data.start_jan_3);
      formData.append("free_jan_10_to_14", data.free_jan_10_to_14);
      formData.append("about_you", data.about_you.trim());
      formData.append("cv_link", data.cv_link.trim());

      const response = await fetch("/api/register", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.code === "PHONE_ALREADY_EXISTS") {
          setSubmissionError(t("regErrorPhoneAlreadyExists"));
        } else {
          setSubmissionError(result.error || (lang === "ar" ? "حدث خطأ أثناء التسجيل" : "An error occurred while registering"));
        }
        return;
      }

      setSubmissionError("");
      resetConsents();
      setShowSuccess(true);
      setShowConfirmation(false);
    } catch (error: unknown) {
      console.error("Registration Error:", error);
      setSubmissionError(lang === "ar" ? "حدث خطأ أثناء التسجيل" : "An error occurred while registering");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Close dropdown when clicking outside
  const handleClickOutside = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (!target.closest(".skills-dropdown-wrapper")) {
      setSkillsDropdownOpen(false);
    }
  };

  const progressPercent = (stepNumber / totalSteps) * 100;

  if (!isRegistrationOpen) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="animated-bg" />
        <div className="relative z-10 bg-white/95 backdrop-blur-xl border border-white/40 rounded-3xl shadow-xl p-10 max-w-lg w-full text-center">
          <div className="w-20 h-20 bg-brand/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-9 h-9 text-brand" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-3">{t("regUnavailableTitle")}</h1>
          <p className="text-gray-500 text-lg mb-8 leading-relaxed">{t("regUnavailableDesc")}</p>
          <Link
            href="/"
            className="inline-block bg-gray-900 text-white px-8 py-3 rounded-full font-semibold hover:bg-black transition shadow-md"
          >
            {t("goBackHome")}
          </Link>
        </div>
      </div>
    );
  }

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="animated-bg" />
        <div className="relative z-10 bg-white/95 backdrop-blur-xl border border-white/40 rounded-3xl shadow-xl p-10 max-w-lg w-full text-center">
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-3">{t("regSuccessTitle")}</h1>
          <p className="text-gray-500 text-lg mb-8 leading-relaxed">{t("regSuccessDesc")}</p>
          <Link
            href="/"
            className="inline-block bg-brand text-white px-8 py-3 rounded-full font-semibold hover:bg-brand-light transition shadow-md shadow-brand/20"
          >
            {t("regReturnHome")}
          </Link>
        </div>
      </div>
    );
  }

  const choiceQuestion = (
    field: "willing_to_travel" | "full_time" | "start_jan_3" | "free_jan_10_to_14" | "continue_after" | "education_stage",
    labelKey: string,
    options: { value: string; label: string }[] = [
      { value: "yes", label: t("regContinueYes") },
      { value: "no", label: t("regContinueNo") },
    ],
  ) => (
    <div>
      <p id={`${field}-label`} className="block text-sm font-semibold text-gray-800 mb-4">
        {t(labelKey)}
        <span className="text-red-500 ms-1">*</span>
      </p>
      <div role="radiogroup" aria-labelledby={`${field}-label`} className="flex flex-wrap gap-x-8 gap-y-4">
        {options.map((opt) => (
          <label key={opt.value} className="flex items-center cursor-pointer text-lg font-medium text-gray-800">
            <input type="radio" value={opt.value} {...register(field)} className="absolute opacity-0" />
            <span className="custom-radio" />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
      {errors[field] && <p className="text-red-600 text-sm mt-2">{getErrorText(errors[field]?.message)}</p>}
    </div>
  );

  const ConfirmationModal = () => (
    <>
      {showConfirmation && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setShowConfirmation(false)}
        />
      )}
      {showConfirmation && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50 pointer-events-none">
          <div className="pointer-events-auto bg-white/95 backdrop-blur-xl border border-white/40 rounded-3xl shadow-2xl p-6 sm:p-8 max-w-md w-full">
            <button
              onClick={() => {
                setShowConfirmation(false);
                resetConsents();
                setSubmissionError("");
              }}
              className="absolute top-4 end-4 p-2 hover:bg-gray-100 rounded-full transition text-gray-500"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {lang === "ar" ? "تأكيد التسجيل" : "Confirm Registration"}
            </h2>
            <div className="space-y-3 mb-6 bg-gray-50 rounded-2xl p-4">
              <div>
                <p className="text-xs text-gray-500 font-semibold">{lang === "ar" ? "الاسم" : "Name"}</p>
                <p className="text-gray-800 font-semibold">{getValues("full_name")}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-semibold">{lang === "ar" ? "البريد" : "Email"}</p>
                <p className="text-gray-800 font-semibold break-all">{getValues("email")}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-semibold">{lang === "ar" ? "أعلى تقييماتك" : "Your highest ratings"}</p>
                <div className="space-y-1 mt-1">
                  {ratedFields.slice(0, 3).map((field) => (
                    <div key={field.name} className="flex justify-between text-sm text-gray-800 font-semibold">
                      <span>{fieldName(field.name)}</span>
                      <span className="text-brand">({field.score}/10)</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-semibold">{lang === "ar" ? "أول ٥ شركات عندك" : "Your top 5 companies"}</p>
                <ol className="list-decimal list-inside text-gray-800 font-semibold text-sm">
                  {companiesOrder.slice(0, 5).map((id) => (
                    <li key={id}><bdi>{companyName(id)}</bdi></li>
                  ))}
                </ol>
              </div>
            </div>
            <div className="space-y-3 mb-5">
              {[
                {
                  id: "consent-info",
                  checked: isInfoConfirmed,
                  set: setIsInfoConfirmed,
                  text: lang === "ar" ? "أقر بأن جميع المعلومات صحيحة" : "I confirm that all the information is correct",
                },
                {
                  id: "consent-duration",
                  checked: isDurationConfirmed,
                  set: setIsDurationConfirmed,
                  text: lang === "ar" ? "أقر بأني سألتزم بالمدة التي اخترتها" : "I confirm that I will commit to the duration I chose",
                },
              ].map((consent) => (
                <label key={consent.id} className="flex items-start gap-3 text-sm text-gray-700 cursor-pointer select-none">
                  <input
                    id={consent.id}
                    type="checkbox"
                    checked={consent.checked}
                    onChange={(e) => consent.set(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand"
                  />
                  <span>{consent.text}</span>
                </label>
              ))}
            </div>
            {submissionError && (
              <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {submissionError}
              </p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowConfirmation(false);
                  resetConsents();
                  setSubmissionError("");
                }}
                className="flex-1 px-4 py-3 text-gray-600 font-semibold rounded-full border-2 border-gray-200 hover:bg-gray-50 transition"
              >
                {lang === "ar" ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={handleConfirmedSubmit}
                disabled={isSubmitting || !isInfoConfirmed || !isDurationConfirmed}
                className="flex-1 px-4 py-3 bg-brand text-white font-semibold rounded-full hover:bg-brand-light transition disabled:opacity-70"
              >
                {isSubmitting ? (lang === "ar" ? "جاري..." : "Submitting...") : (lang === "ar" ? "تأكيد" : "Confirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="min-h-screen flex flex-col items-center p-4 pt-8 pb-12 relative">
      <div className="animated-bg" />
      <ConfirmationModal />

      <div className="relative z-10 w-full max-w-[580px]">
        <header className="flex justify-center items-center relative mb-12">
          {currentStep > 0 ? (
            <button
              type="button"
              onClick={goPrev}
              aria-label={lang === "ar" ? "رجوع" : "Back"}
              className="absolute start-0 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-md border border-gray-200 rounded-full p-2 text-gray-700 hover:text-brand transition z-10"
            >
              {lang === "ar" ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
            </button>
          ) : (
            <Link
              href="/"
              aria-label={lang === "ar" ? "رجوع" : "Back"}
              className="absolute start-0 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-md border border-gray-200 rounded-full p-2 text-gray-700 hover:text-brand transition z-10"
            >
              {lang === "ar" ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
            </Link>
          )}
          <Link href="/" className="inline-block z-10 hover:scale-105 transition-transform">
            <Image
              src={`/preview/brand/${lang === "ar" ? "arabic" : "english"}.svg`}
              alt={lang === "ar" ? "خطوة" : "Khotwa"}
              width={124}
              height={40}
              priority
              className="h-10 w-auto object-contain my-9"
            />
          </Link>
          <button
            onClick={toggleLang}
            type="button"
            className="absolute end-0 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-md border border-gray-200 rounded-full px-4 py-2 text-sm font-semibold text-gray-800 hover:text-brand transition z-10"
          >
            {lang === "ar" ? "English" : "عربي"}
          </button>
        </header>

        <div className="bg-white/95 backdrop-blur-xl border border-white/40 rounded-3xl shadow-xl p-8 md:p-10">
          <div className="mb-8">
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-brand rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-sm text-gray-400 font-semibold uppercase tracking-wider">
              {t("stepWord")} {stepNumber} / {totalSteps}
            </p>
          </div>

          <form
            onSubmit={handleFormSubmit}
            onClick={handleClickOutside}
            onChange={(e) => {
              // An error goes away as soon as the student changes that answer. Next checks it again.
              const field = (e.target as unknown as HTMLInputElement).name as keyof FormData;
              if (field && errors[field]) clearErrors(field);
            }}
          >
            {/* Step 1 */}
            {currentStep === 0 && (
              <div className="step-card active">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{t("regNewStep1Title")}</h2>

                <div className="space-y-5">
                  {choiceQuestion("education_stage", "regStage", STAGES.map((option) => ({ value: option.value, label: option[lang === "ar" ? "ar" : "en"] })))}

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {t("regFullName")}
                      <span className="text-red-500 ms-1">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder={t("regFullNamePlaceholder")}
                      {...register("full_name")}
                      className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition ${
                        errors.full_name ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                      }`}
                    />
                    {errors.full_name && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.full_name.message)}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-4">
                      {t("regGender")}
                      <span className="text-red-500 ms-1">*</span>
                    </label>
                    <div className="flex gap-8">
                      {[
                        { value: "male", labelKey: "regMale" },
                        { value: "female", labelKey: "regFemale" },
                      ].map((opt) => (
                        <label
                          key={opt.value}
                          className="flex items-center cursor-pointer text-lg font-medium text-gray-800"
                        >
                          <input
                            type="radio"
                            value={opt.value}
                            {...register("gender")}
                            className="absolute opacity-0"
                          />
                          <span className="custom-radio" />
                          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                          <span>{t(opt.labelKey as any)}</span>
                        </label>
                      ))}
                    </div>
                    {errors.gender && <p className="text-red-600 text-sm mt-2">{getErrorText(errors.gender.message)}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {t("regEmail")}
                      <span className="text-red-500 ms-1">*</span>
                    </label>
                    <input
                      type="email"
                      placeholder={t("regEmailPlaceholder")}
                      {...register("email")}
                      className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition ${
                        errors.email ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                      }`}
                      dir="ltr"
                    />
                    {errors.email && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.email.message)}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {t("regPhoneNumber")}
                      <span className="text-red-500 ms-1">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder={t("regPhoneNumberFieldPlaceholder")}
                      {...register("phone_number")}
                      onChange={handlePhoneChange}
                      maxLength={10}
                      className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition ${
                        errors.phone_number ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                      }`}
                      dir="ltr"
                    />
                    {errors.phone_number && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.phone_number.message)}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {lang === "ar" ? "وش مدينتك؟" : "Which city are you in?"}
                      <span className="text-red-500 ms-1">*</span>
                    </label>
                    <select
                      {...register("city")}
                      className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition ${
                        errors.city ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                      }`}
                    >
                      <option value="">{lang === "ar" ? "اختر مدينتك" : "Select your city"}</option>
                      {CITIES.map((city) => (
                        <option key={city.en} value={city.ar}>
                          {city[lang === "ar" ? "ar" : "en"]}
                        </option>
                      ))}
                    </select>
                    {errors.city && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.city.message)}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2 */}
            {currentStep === 1 && (
              <div className="step-card active">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{t("regAvailabilityTitle")}</h2>
                <p className="text-gray-500 text-lg mb-8">{t("regAvailabilityDesc")}</p>

                <div className="space-y-5">
                  {asksTravel && choiceQuestion("willing_to_travel", "regTravel")}
                  {choiceQuestion("full_time", "regFullTime")}

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {t("regCommitmentDuration")}
                      <span className="text-red-500 ms-1">*</span>
                    </label>
                    <select
                      {...register("commitment_duration")}
                      className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition ${
                        errors.commitment_duration ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                      }`}
                    >
                      <option value="">{t("regSelectDuration")}</option>
                      <option value="One week">{t("regCommitment1Week")}</option>
                      <option value="Two weeks">{t("regCommitment2Weeks")}</option>
                      <option value="One month or more">{t("regCommitment1Month")}</option>
                    </select>
                    {errors.commitment_duration && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.commitment_duration.message)}</p>}
                  </div>

                  {choiceQuestion("start_jan_3", "regStartJan3")}
                  {choiceQuestion("free_jan_10_to_14", "regFreeJan10")}
                  {choiceQuestion("continue_after", "regContinueAfter")}
                </div>
              </div>
            )}

            {/* Step 3 */}
            {currentStep === 2 && (
              <div className="step-card active">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{t("regNewStep2Title")}</h2>
                <p className="text-gray-500 text-lg mb-8">{t("regNewStep2Desc")}</p>

                <div className="space-y-5">
                  {asksUniversity && (<>
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {t("regUniversity")}
                      <span className="text-red-500 ms-1">*</span>
                    </label>
                    <select
                      {...register("university")}
                      className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition ${
                        errors.university ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                      }`}
                    >
                      <option value="">{t("regSelectUniversity")}</option>
                      {SAUDI_UNIVERSITIES.map((uni) => (
                        <option key={uni.en} value={uni.en}>
                          {lang === "ar" ? uni.ar : uni.en}
                        </option>
                      ))}
                    </select>
                    {errors.university && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.university.message)}</p>}

                    {selectedUniversity === "Other" && (
                      <div className="mt-3">
                        <label className="block text-sm font-semibold text-gray-800 mb-2">
                          {lang === "ar" ? "اسم جامعتك" : "University name"}
                          <span className="text-red-500 ms-1">*</span>
                        </label>
                        <input
                          type="text"
                          placeholder={lang === "ar" ? "اسم جامعتك" : "Enter your university name"}
                          {...register("university_other")}
                          className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition ${
                            errors.university_other ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                          }`}
                        />
                        {errors.university_other && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.university_other.message)}</p>}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {t("regMajor")}
                      <span className="text-red-500 ms-1">*</span>
                    </label>
                    <select
                      {...register("major")}
                      className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition ${
                        errors.major ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                      }`}
                    >
                      <option value="">{t("regSelectMajor")}</option>
                      {PROFESSIONAL_MAJORS.map((maj) => (
                        <option key={maj.en} value={maj.en}>
                          {lang === "ar" ? maj.ar : maj.en}
                        </option>
                      ))}
                    </select>
                    {errors.major && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.major.message)}</p>}

                    {selectedMajor === "Other" && (
                      <div className="mt-3">
                        <label className="block text-sm font-semibold text-gray-800 mb-2">
                          {lang === "ar" ? "تخصصك" : "Major"}
                          <span className="text-red-500 ms-1">*</span>
                        </label>
                        <input
                          type="text"
                          placeholder={lang === "ar" ? "تخصصك" : "Enter your major"}
                          {...register("major_other")}
                          className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition ${
                            errors.major_other ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                          }`}
                        />
                        {errors.major_other && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.major_other.message)}</p>}
                      </div>
                    )}
                  </div>
                  </>)}

                  {asksGraduationYear && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {t("regGraduationYear")}
                      <span className="text-red-500 ms-1">*</span>
                    </label>
                    <select
                      {...register("graduation_year")}
                      className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition ${
                        errors.graduation_year ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                      }`}
                    >
                      <option value="">{t("regSelectGraduationYear")}</option>
                      <option value="2027">{t("regYear2027")}</option>
                      <option value="2028">{t("regYear2028")}</option>
                      <option value="2029">{t("regYear2029")}</option>
                    </select>
                    {errors.graduation_year && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.graduation_year.message)}</p>}
                  </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 4 */}
            {currentStep === 3 && (
              <div className="step-card active">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{t("regNewStep3Title")}</h2>
                <p className="text-gray-500 text-lg mb-8">{t("regNewStep3Desc")}</p>

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {t("regSkillsInput")}
                      <span className="text-red-500 ms-1">*</span>
                    </label>
                    
                    {/* Skills Dropdown Section */}
                    <div className="relative mb-4 skills-dropdown-wrapper">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={skillInput}
                          onChange={(e) => {
                            setSkillInput(e.target.value);
                            setSearchSkill(e.target.value.toLowerCase());
                            if (e.target.value) setSkillsDropdownOpen(true);
                          }}
                          onKeyDown={handleSkillInputKeypress}
                          onFocus={() => setSkillsDropdownOpen(true)}
                          placeholder={t("regSkillsPlaceholder")}
                          disabled={skills.length >= 7}
                          maxLength={60}
                          className="flex-1 min-w-0 px-4 py-3.5 text-lg border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-brand focus:ring-4 focus:ring-brand/10 outline-none transition disabled:opacity-60"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (skillInput.trim()) {
                              addSkill(skillInput);
                            }
                          }}
                          disabled={skills.length >= 7 || !skillInput.trim()}
                          className="shrink-0 px-5 sm:px-6 py-3.5 bg-brand text-white font-semibold rounded-xl hover:bg-brand-dark transition disabled:opacity-50"
                        >
                          {lang === "ar" ? "إضافة" : "Add"}
                        </button>
                      </div>

                      {/* Skills Dropdown Menu */}
                      {skillsDropdownOpen && skills.length < 7 && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border-2 border-gray-200 rounded-xl shadow-lg z-50 max-h-96 overflow-y-auto">
                          {(() => {
                            const skillsGrouped = getAllSkillsGrouped();
                            const allSkillsLower = skills.map(s => s.toLowerCase());
                            let hasResults = false;

                            return (
                              <>
                                {skillInput.trim() ? (
                                  <button
                                    type="button"
                                    onClick={() => addSkill(skillInput)}
                                    className="w-full text-start px-4 py-3 font-semibold text-[#F24E24] border-b border-gray-100 hover:bg-brand/10 transition"
                                  >
                                    {lang === "ar" ? "أضف" : "Add"} <bdi>«{skillInput.trim()}»</bdi>
                                  </button>
                                ) : (
                                  <p className="px-4 py-3 text-sm font-semibold text-gray-600 border-b border-gray-100">
                                    {lang === "ar" ? "ما لقيت مهارتك؟ اكتبها فوق واضغط إضافة" : "Can’t find your skill? Type it above and press Add"}
                                  </p>
                                )}
                                {Object.entries(skillsGrouped).map(([category, categorySkills]) => {
                                  const filtered = categorySkills.filter(
                                    (skill) =>
                                      (skill.en.toLowerCase().includes(searchSkill) || skill.ar.includes(searchSkill)) &&
                                      !allSkillsLower.includes(skill.en.toLowerCase())
                                  );

                                  if (filtered.length === 0) return null;
                                  hasResults = true;

                                  const categoryLabels: Record<string, string> = {
                                    computer: lang === "ar" ? "تكنولوجيا المعلومات" : "Computer & IT",
                                    design: lang === "ar" ? "التصميم" : "Design",
                                    business: lang === "ar" ? "الأعمال" : "Business",
                                    general: lang === "ar" ? "عام" : "General",
                                  };

                                  return (
                                    <div key={category}>
                                      <div className="px-4 py-2 bg-gray-100 font-semibold text-sm text-gray-700 sticky top-0">
                                        {categoryLabels[category as keyof typeof categoryLabels]}
                                      </div>
                                      {filtered.map((skill) => (
                                        <button
                                          key={skill.en}
                                          type="button"
                                          onClick={() => addSkill(skill.en)}
                                          className="w-full text-left px-4 py-2 hover:bg-brand/10 transition flex justify-between items-center"
                                        >
                                          <span className="text-gray-800">{skill.en}</span>
                                          <span className="text-xs text-gray-500">{skill.ar}</span>
                                        </button>
                                      ))}
                                    </div>
                                  );
                                })}
                                {!hasResults && !skillInput.trim() && (
                                  <div className="px-4 py-3 text-center text-gray-500 text-sm">
                                    {lang === "ar" ? "لا توجد نتائج" : "No results found"}
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-gray-500 mb-2">
                      {skills.length}/7 {lang === "ar" ? "مهارات، اختر من القائمة أو اكتب مهارتك" : "skills. Pick from the list or type your own"}
                    </p>

                    {skills.length > 0 && (
                      <div className="mb-3 flex flex-wrap gap-2">
                        {skills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-2 px-3 py-1 bg-brand/10 text-brand rounded-full text-sm font-medium"
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => removeSkill(idx)}
                              className="ml-1 hover:text-brand-dark"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                    {errors.skills && <p className="text-red-600 text-sm mt-2">{getErrorText(errors.skills.message)}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {t("regExperienceProjects")}
                    </label>
                    <textarea
                      placeholder={t("regExperienceProjectsPlaceholder")}
                      {...register("experience_projects")}
                      rows={4}
                      className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition resize-none ${
                        errors.experience_projects ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                      }`}
                    />
                    {errors.experience_projects && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.experience_projects.message)}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {t("regCvUpload")}
                      <span className="text-red-500 ms-1">*</span>
                    </label>
                    <input
                      type="url"
                      inputMode="url"
                      dir="ltr"
                      placeholder="https://drive.google.com/..."
                      {...register("cv_link", {
                        // Clear the error while typing, so the layout does not jump under the Next button on blur.
                        onChange: () => {
                          if (errors.cv_link) void trigger("cv_link");
                        },
                      })}
                      className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition ${
                        errors.cv_link ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                      }`}
                    />
                    <p className="text-sm text-gray-500 mt-2">{t("regCvLinkHint")}</p>
                    {errors.cv_link && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.cv_link.message)}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      {t("regLinkedInOptional")}
                    </label>
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/yourprofile"
                      {...register("linkedin")}
                      className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition ${
                        errors.linkedin ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                      }`}
                      dir="ltr"
                    />
                    {errors.linkedin && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.linkedin.message)}</p>}
                  </div>

                  <div>
                    <label htmlFor="about-you" className="block text-sm font-semibold text-gray-800 mb-2">
                      {t("regAboutYou")}
                      <span className="text-red-500 ms-1">*</span>
                    </label>
                    <textarea
                      id="about-you"
                      {...register("about_you", {
                        onChange: () => {
                          if (errors.about_you) void trigger("about_you");
                        },
                      })}
                      rows={6}
                      maxLength={ABOUT_YOU_MAX}
                      className={`w-full px-4 py-3.5 text-lg border-2 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 outline-none transition resize-none ${
                        errors.about_you ? "border-red-400 focus:border-red-400 focus:ring-red-100" : "border-gray-200 focus:border-brand focus:ring-brand/10"
                      }`}
                    />
                    {errors.about_you && <p className="text-red-600 text-sm mt-1">{getErrorText(errors.about_you.message)}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: rate every field */}
            {currentStep === 4 && (
              <div className="step-card active">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{lang === "ar" ? "مجالات الخبرة" : "Expertise Fields"}</h2>
                <p className="text-gray-500 text-lg mb-6">
                  {lang === "ar" ? "قيّم نفسك من ١ إلى ١٠ في كل مجال" : "Rate yourself from 1 to 10 in every field"}
                </p>
                <div className="divide-y divide-gray-100">
                  {EXPERTISE_OPTIONS.map((field) => (
                    <RatingRow
                      key={field.en}
                      label={field[lang === "ar" ? "ar" : "en"]}
                      value={ratings[field.en]}
                      onChange={(score) => setRatings((current) => ({ ...current, [field.en]: score }))}
                    />
                  ))}
                </div>
                <div className="mt-4 rounded-2xl bg-gray-50 p-4">
                  <label htmlFor="other-field" className="block text-sm font-semibold text-gray-800 mb-2">
                    {lang === "ar" ? "مجال ثاني (اختياري)" : "Another field (optional)"}
                  </label>
                  <input
                    id="other-field"
                    type="text"
                    maxLength={80}
                    value={otherField}
                    onChange={(e) => setOtherField(e.target.value)}
                    placeholder={lang === "ar" ? "اكتب المجال" : "Type the field"}
                    className="w-full px-4 py-3 text-base border-2 border-gray-200 rounded-xl bg-white focus:border-brand outline-none transition"
                  />
                  {otherField.trim() && <RatingRow label={otherField.trim()} value={otherRating} onChange={setOtherRating} />}
                </div>
              </div>
            )}

            {/* Step 5: rank the companies */}
            {currentStep === 5 && (
              <div className="step-card active">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">{lang === "ar" ? "رتّب الشركات" : "Rank the companies"}</h2>
                <CompanyRanking
                  order={companiesOrder}
                  onChange={(next) => {
                    setCompaniesOrder(next);
                    setRanked(true);
                  }}
                  ar={lang === "ar"}
                />
              </div>
            )}

            {stepError && (
              <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {stepError}
              </p>
            )}

            {/* Navigation */}
            <div className="flex items-center mt-10 pt-6 border-t border-gray-100">
              {currentStep > 0 ? (
                <button
                  type="button"
                  onClick={goPrev}
                  className="px-6 py-3 text-base font-semibold rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition"
                >
                  {t("regBtnPrev")}
                </button>
              ) : (
                <div />
              )}

              <div className="flex-1" />

              {currentStep < TOTAL_STEPS - 1 ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="px-8 py-3 text-base font-semibold rounded-full bg-brand text-white hover:bg-brand-light transition shadow-md shadow-brand/25"
                >
                  {t("regBtnNext")}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitClick}
                  disabled={isSubmitting}
                  className="px-8 py-3 text-base font-semibold rounded-full bg-brand text-white hover:bg-brand-light transition shadow-md shadow-brand/25 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? t("regBtnUploading") : t("regBtnSubmit")}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
