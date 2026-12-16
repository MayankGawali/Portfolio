import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactSection } from "@/components/portfolio/ContactSection";
import { PageIntroBanner } from "@/components/portfolio/PageIntroBanner";
import { getPublicPortfolioData } from "@/lib/portfolio-data";
import {
  getFallbackSettings,
  serializeSocialLinks,
} from "@/lib/portfolio-serializers";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch via the validated inquiry console, direct email, LinkedIn, GitHub, or WhatsApp.",
};

async function ContactPageContent() {
  const data = await getPublicPortfolioData();
  const settings = getFallbackSettings(data.settings);
  const socials = serializeSocialLinks(data.socialLinks);

  return (
    <>
      <PageIntroBanner
        index="07"
        eyebrow="DIRECT DISPATCH"
        title="Contact & Inquiries"
        description="Reach out for software engineering roles, architecture consulting, or technical collaborations."
        breadcrumbLabel="Contact"
      />
      <ContactSection
        contactEmail={settings.contactEmail}
        whatsappUrl={settings.whatsappUrl}
        socialLinks={socials}
        hideHeader
      />
    </>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="py-36 text-center font-mono text-xs text-accent">
          Loading Contact Console...
        </div>
      }
    >
      <ContactPageContent />
    </Suspense>
  );
}
