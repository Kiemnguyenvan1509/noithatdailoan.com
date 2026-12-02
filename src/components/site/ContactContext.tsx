"use client";

import { createContext, use } from "react";
import { DEFAULT_CONTACT, type Contact } from "@/lib/contact";

const ContactContext = createContext<Contact>(DEFAULT_CONTACT);

/** Đưa thông tin liên hệ (đọc từ cài đặt) xuống các Client Component. */
export function ContactProvider({ value, children }: { value: Contact; children: React.ReactNode }) {
  return <ContactContext value={value}>{children}</ContactContext>;
}

export function useContact() {
  return use(ContactContext);
}
