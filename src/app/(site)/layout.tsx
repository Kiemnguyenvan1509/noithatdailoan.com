import { TopBar } from "@/components/site/TopBar";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { FloatingContact } from "@/components/site/FloatingContact";
import { ContactProvider } from "@/components/site/ContactContext";
import { getContact } from "@/lib/settings";
import { getHeroImage } from "@/lib/queries";
import { JsonLd, storeSchema } from "@/components/site/JsonLd";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [contact, heroImage] = await Promise.all([getContact(), getHeroImage()]);
  return (
    <ContactProvider value={contact}>
      {/* Thông tin cửa hàng cho Google (có trên mọi trang công khai) */}
      <JsonLd data={storeSchema(contact, heroImage)} />
      <TopBar />
      <Header />
      <main>{children}</main>
      <Footer />
      <FloatingContact />
    </ContactProvider>
  );
}
