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

const placeholder = (role: Text): Member => ({ name: { ar: "اسم العضو", en: "Member name" }, role });

export const president: Member = {
  name: { ar: "علي الربيعان", en: "Ali Alrubayan" },
  role: { ar: "رئيس المبادرة", en: "President" },
  linkedin: "https://www.linkedin.com/in/ali-alrubayan-55401228b/",
};

export const advisors: Member[] = [
  placeholder({ ar: "مستشار", en: "Advisor" }),
  placeholder({ ar: "مستشار", en: "Advisor" }),
  placeholder({ ar: "مستشار", en: "Advisor" }),
];

export const teams: Team[] = [
  {
    key: "relations",
    name: { ar: "فريق العلاقات", en: "Relationships" },
    about: { ar: "يبني الشراكات مع الشركات ويرتب أسبوع كل طالب", en: "Builds partnerships with companies and arranges each student’s week" },
    members: [placeholder({ ar: "عضو", en: "Member" }), placeholder({ ar: "عضو", en: "Member" }), placeholder({ ar: "عضو", en: "Member" })],
  },
  {
    key: "pr",
    name: { ar: "فريق العلاقات العامة", en: "Public Relations" },
    about: { ar: "يوصل قصة خطوة للطلاب والجامعة والإعلام", en: "Tells the Khotwa story to students and the university and the media" },
    members: [placeholder({ ar: "عضو", en: "Member" }), placeholder({ ar: "عضو", en: "Member" }), placeholder({ ar: "عضو", en: "Member" })],
  },
  {
    key: "design",
    name: { ar: "فريق التصميم", en: "UI/UX and Graphic Design" },
    about: { ar: "يصمم هوية خطوة وموقعها ومحتواها", en: "Designs the Khotwa identity and website and content" },
    members: [placeholder({ ar: "عضو", en: "Member" }), placeholder({ ar: "عضو", en: "Member" }), placeholder({ ar: "عضو", en: "Member" })],
  },
];
