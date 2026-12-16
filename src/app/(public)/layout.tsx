import { Suspense, type ReactNode } from "react";
import { NovaConcierge } from "@/components/ai/NovaConcierge";
import { Footer } from "@/components/portfolio/Footer";
import { Navbar } from "@/components/portfolio/Navbar";
import { PageTransitionShell } from "@/components/portfolio/PageTransitionShell";
import { ScrollToTop } from "@/components/portfolio/ScrollToTop";
import { getPublicNavigationData } from "@/lib/portfolio-data";

async function PublicChrome({ children }: { children: ReactNode }) {
  const { settings, socialLinks } =
    (await getPublicNavigationData().catch(() => null)) ?? {
      settings: null,
      socialLinks: [],
    };

  const heroName = settings?.heroName || "Your Name";
  const heroRole = settings?.heroRole || "Full-Stack Developer";
  const availabilityOpen = settings?.availabilityOpen ?? true;
  const contactEmail = settings?.contactEmail ?? null;
  const announcementText = settings?.announcementText ?? null;
  const announcementActive = settings?.announcementActive ?? false;
  const aiEnabled = settings?.aiEnabled ?? true;

  const footerSocials = socialLinks
    .filter((s) => s.showInFooter)
    .map((s) => ({
      id: s.id,
      platform: s.platform,
      label: s.label,
      url: s.url,
      iconKey: s.iconKey,
    }));

  return (
    <div className="flex min-h-screen flex-col bg-canvas bg-studio-noise">
      <Navbar
        brandName={heroName}
        availabilityOpen={availabilityOpen}
        announcementText={announcementText}
        announcementActive={announcementActive}
      />
      <main id="main-content" className="flex-1 flex flex-col">
        <PageTransitionShell>{children}</PageTransitionShell>
      </main>
      <NovaConcierge developerName={heroName} aiEnabled={aiEnabled} />
      <ScrollToTop />
      <Footer
        heroName={heroName}
        heroRole={heroRole}
        contactEmail={contactEmail}
        socialLinks={footerSocials}
      />
    </div>
  );
}

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-canvas flex items-center justify-center font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Loading Portfolio...
        </div>
      }
    >
      <PublicChrome>{children}</PublicChrome>
    </Suspense>
  );
}
