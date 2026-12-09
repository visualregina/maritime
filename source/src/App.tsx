import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { OpsBar } from "@/components/site/OpsBar";
import { Hero } from "@/components/sections/Hero";
import { DirectorySection } from "@/components/sections/DirectorySection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { WhyUsSection } from "@/components/sections/WhyUsSection";
import { ForCrewSection } from "@/components/sections/ForCrewSection";
import { certifications, partners } from "@/content/maritime";

/** Section order is fixed (matches the live site's layout); the clinics/location section is removed. */
export default function App() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <DirectorySection id="certifications" {...certifications} />
        <ServicesSection />
        <WhyUsSection />
        <DirectorySection id="partners" tone="muted" {...partners} />
        <ForCrewSection />
      </main>
      <SiteFooter />
      <OpsBar />
    </>
  );
}
