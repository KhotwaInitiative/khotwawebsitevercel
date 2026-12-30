/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase-server";
import { ABOUT_YOU_MAX, CITIES, COMPANIES, DURATIONS, EXPERTISE_FIELDS, STAGES, needsTravelAnswer, rankedCompanyLabel } from "@/lib/companies";
import { getRegistrationOpen } from "@/lib/registration-status";

export async function POST(req: NextRequest) {
  if (!(await getRegistrationOpen())) {
    return NextResponse.json({ error: "Registration is closed.", code: "REGISTRATION_CLOSED" }, { status: 403 });
  }
  if (!isSupabaseConfigured) {
    console.error("Registration: SUPABASE_URL / SUPABASE_SECRET_KEY are not set.");
    return NextResponse.json({ error: "Registration is not connected yet.", code: "NOT_CONFIGURED" }, { status: 503 });
  }

  try {
    const formData = await req.formData();
    
    // Step 1: Personal Information
    const full_name = formData.get("full_name")?.toString() || "";
    const gender = formData.get("gender")?.toString() || "";
    const email = formData.get("email")?.toString() || "";
    const phone_number = formData.get("phone_number")?.toString() || "";

    const city = formData.get("city")?.toString() || "";

    // Step 2: Academic Information
    // Pages opened before this question was added do not send a stage: those students always gave a university.
    const education_stage = formData.get("education_stage")?.toString() || "";
    const isHighSchool = education_stage === "High school";
    const university = formData.get("university")?.toString() || "";
    const university_custom =
      formData.get("university_other")?.toString() ||
      formData.get("university_custom")?.toString() ||
      "";
    const major = formData.get("major")?.toString() || "";
    const major_custom =
      formData.get("major_other")?.toString() ||
      formData.get("major_custom")?.toString() ||
      "";
    const graduation_year = formData.get("graduation_year")?.toString() || "";
    const linkedin = formData.get("linkedin")?.toString() || "";

    // Step 3: Skills & Experience
    const skillsRaw = formData.get("skills")?.toString() || "[]";
    const skills = JSON.parse(skillsRaw) as string[];
    const experience_projects = formData.get("experience_projects")?.toString() || "";
    const commitment_duration = formData.get("commitment_duration")?.toString() || "";

    const travelAnswer = formData.get("willing_to_travel")?.toString() || "";
    const fullTimeAnswer = formData.get("full_time")?.toString() || "";
    const startJan3 = formData.get("start_jan_3")?.toString() || "";
    const freeJan10To14 = formData.get("free_jan_10_to_14")?.toString() || "";
    // Form data sends each line break as two characters, which would count against the limit.
    const about_you = (formData.get("about_you")?.toString() || "").replace(/\r\n/g, "\n").trim();

    // Step 4: Company & Expertise Fields
    const companiesRatingsRaw = formData.get("companies_ratings")?.toString() || "[]";
    const expertiseFieldsRaw = formData.get("expertise_fields")?.toString() || "[]";
    const companies_ratings = JSON.parse(companiesRatingsRaw) as string[];
    const expertise_fields = JSON.parse(expertiseFieldsRaw) as unknown[];

    // CV link (students share a Drive link, the site stores no files)
    const cv_link = (formData.get("cv_link")?.toString() || "").trim();

    // Validate required fields
    if (
      !full_name || !gender || !email || !phone_number || !CITIES.some(option => option.ar === city) ||
      (education_stage && (!STAGES.some(option => option.value === education_stage) || !["yes", "no"].includes(startJan3))) ||
      (!isHighSchool && (!university || !major || !graduation_year)) || !commitment_duration ||
      !Array.isArray(expertise_fields) || expertise_fields.length === 0 ||
      !cv_link || (needsTravelAnswer(city) && !["yes", "no"].includes(travelAnswer)) || ![fullTimeAnswer, freeJan10To14].every(answer => ["yes", "no"].includes(answer)) || !about_you || about_you.length > ABOUT_YOU_MAX
    ) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    // The chosen duration, followed by the answer to "continue after it?"
    const [duration, continueAfter] = commitment_duration.split(" | continue after: ");
    if (!(DURATIONS as readonly string[]).includes(duration) || !["yes", "no"].includes(continueAfter)) {
      return NextResponse.json({ error: "Please choose a duration and answer whether you want to continue." }, { status: 400 });
    }

    // Validate phone format (must start with 05 and be 10 digits)
    const phoneRegex = /^05\d{8}$/;
    if (!phoneRegex.test(phone_number)) {
      return NextResponse.json({ error: "Phone number must start with 05 and be 10 digits." }, { status: 400 });
    }

    const { data: existingPhone, error: phoneLookupError } = await supabaseAdmin
      .from("registrations")
      .select("id")
      .eq("phone_number", phone_number)
      .maybeSingle();

    if (phoneLookupError) {
      throw new Error(`Failed to check phone number: ${phoneLookupError.message}`);
    }

    if (existingPhone) {
      return NextResponse.json(
        {
          error: "This phone number is already registered.",
          code: "PHONE_ALREADY_EXISTS",
        },
        { status: 409 }
      );
    }

    // Every company from the shared list, once each, saved as "rank-name".
    // A page opened before a company joined sends the list without it, and is still accepted.
    const rankedIds = Array.isArray(companies_ratings)
      ? companies_ratings.map((item, index) => COMPANIES.find(company => rankedCompanyLabel(company.id, index) === item)?.id)
      : [];
    if (rankedIds.some(id => !id) || new Set(rankedIds).size !== rankedIds.length || !COMPANIES.every(company => company.late || rankedIds.includes(company.id))) {
      return NextResponse.json({ error: "Invalid companies order list." }, { status: 400 });
    }

    // Every field rated from 1 to 10, plus at most one the student typed
    const rated = expertise_fields as { name?: unknown; score?: unknown }[];
    const ratedNames = new Set(rated.map(field => field?.name));
    if (
      rated.length > Object.keys(EXPERTISE_FIELDS).length + 1 ||
      !Object.values(EXPERTISE_FIELDS).every(field => ratedNames.has(field.en)) ||
      !rated.every(field => typeof field?.name === "string" && field.name.length <= 80 && Number.isInteger(field.score) && Number(field.score) >= 1 && Number(field.score) <= 10)
    ) {
      return NextResponse.json({ error: "Please rate every field from 1 to 10." }, { status: 400 });
    }

    // Validate skills array (max 7)
    if (!Array.isArray(skills) || skills.length === 0 || skills.length > 7) {
      return NextResponse.json({ error: "Please add 1-7 skills." }, { status: 400 });
    }

    // Validate the CV link
    let cvUrlOk = false;
    try {
      const parsed = new URL(cv_link);
      cvUrlOk = (parsed.protocol === "https:" || parsed.protocol === "http:") && parsed.hostname.includes(".") && cv_link.length <= 500;
    } catch {
      cvUrlOk = false;
    }
    if (!cvUrlOk) {
      return NextResponse.json({ error: "CV link is not a valid link.", code: "INVALID_CV_LINK" }, { status: 400 });
    }
    const cv_url = cv_link;

    // Determine final university and major (use custom if provided)
    const finalUniversity = university === "Other" ? university_custom : university;
    const finalMajor = major === "Other" ? major_custom : major;

    // Insert into database
    const { data: insertedRow, error: insertError } = await supabaseAdmin
      .from("registrations")
      .insert({
        full_name,
        gender,
        email,
        phone_number,
        city,
        willing_to_travel: needsTravelAnswer(city) ? travelAnswer === "yes" : null,
        full_time: fullTimeAnswer === "yes",
        start_jan_3: startJan3 ? startJan3 === "yes" : null,
        free_jan_10_to_14: freeJan10To14 === "yes",
        about_you,
        education_stage: education_stage || null,
        university: isHighSchool ? null : finalUniversity,
        major: isHighSchool ? null : finalMajor,
        graduation_year: isHighSchool ? null : graduation_year,
        linkedin,
        skills,
        experience_projects,
        commitment_duration,
        cv_path: "link",
        cv_url,
        companies_ratings,
        expertise_fields,
      })
      .select("id, created_at")
      .single();

    if (insertError) {
      if (insertError.code === "23505") {
        return NextResponse.json(
          {
            error: "This phone number is already registered.",
            code: "PHONE_ALREADY_EXISTS",
          },
          { status: 409 }
        );
      }
      throw new Error(`Failed to save registration: ${insertError.message}`);
    }

    return NextResponse.json(
      {
        success: true,
        registration: {
          id: insertedRow.id,
          created_at: insertedRow.created_at,
          cv_url,
        },
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error("Registration Server Error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
