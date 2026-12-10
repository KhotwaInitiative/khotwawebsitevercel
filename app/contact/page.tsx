import type { Metadata } from "next";
import ContactForm from "@/components/site/contact-form";

export const metadata: Metadata = {
  title: "خطوة | تواصل معنا",
};

export default function ContactPage() {
  return <ContactForm />;
}
