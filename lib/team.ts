/**
 * The people behind Khotwa, shown on /team.
 * To add someone: put their photo in public/team/ (square, about 600px) and add a row below.
 * A member without a photo shows a person outline.
 */
export type Text = { ar: string; en: string };
export type Member = {
  name: Text;
  role: Text;
  /** Path under public/, for example "/team/ali.jpg". */
  photo?: string;
  linkedin?: string;
};
export type Team = { key: string; name: Text; about: Text; members: Member[] };

const person = (ar: string, en: string, role: Text, linkedin?: string, photo?: string): Member => ({ name: { ar, en }, role, linkedin, photo });
const advisor: Text = { ar: "مستشار", en: "Advisor" };
const member: Text = { ar: "عضو", en: "Member" };

export const president: Member = {
  name: { ar: "علي الربيعان", en: "Ali Alrubayan" },
  role: { ar: "المؤسس ورئيس المبادرة", en: "Founder and President" },
  photo: "/team/ali.jpg",
  linkedin: "https://www.linkedin.com/in/ali-alrubayan-55401228b/",
};

export const advisors: Member[] = [
  person("نايف العبدالكريم", "Naif Alabdulkareem", advisor, "https://www.linkedin.com/in/naif-alabdulkareem-290771231", "/team/naif.jpg"),
  person("عبدالرحمن العرجاني", "Abdulrhman Alarjani", advisor, "https://www.linkedin.com/in/abdulrhman-alarjani-832387327", "/team/alarjani.jpg"),
  person("عبدالعزيز العجاجي", "Abdulaziz Alajaji", advisor, "https://www.linkedin.com/in/abdulaziz-swe", "/team/alajaji.jpg"),
];

/** A team with no members yet is hidden on the page. */
export const teams: Team[] = [
  {
    key: "pr",
    name: { ar: "فريق العلاقات العامة", en: "Public Relations" },
    about: { ar: "يوصل قصة خطوة للطلاب والجامعة والإعلام", en: "Tells the Khotwa story to students and the university and the media" },
    members: [person("محمد الموسى", "Mohammed Almousa", member, "https://www.linkedin.com/in/mohammed-almousa-b857523a4", "/team/almousa.jpg"), person("عبدالرحمن الربيعي", "Abdulrahman Alrubayyi", member, "https://www.linkedin.com/in/abdulrahmanalrubayyi", "/team/alrubayyi.jpg"), person("نواف البرقان", "Nawaf Albarqan", member, "https://www.linkedin.com/in/nawaf-albarqan-0a71b8338", "/team/nawaf.jpg")],
  },
  {
    key: "design",
    name: { ar: "فريق التصميم", en: "UI/UX and Graphic Design" },
    about: { ar: "يصمم هوية خطوة وموقعها ومحتواها", en: "Designs the Khotwa identity and website and content" },
    members: [person("طاهر المدني", "Taher Almadani", { ar: "مصمم", en: "Designer" }, "https://www.linkedin.com/in/taheralmadani", "/team/taher.jpg")],
  },
];
