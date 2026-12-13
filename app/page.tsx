import { NightLandingExperience } from "@/components/kaseya/NightLandingExperience";
import { AtlasMotionExperience } from "@/components/atlas/AtlasMotionExperience";
import { ContactSection } from "@/components/sections/ContactSection";

const siteVersion =
  process.env.NEXT_PUBLIC_SITE_VERSION === "concept2" ? "concept2" : "concept4";

export default function HomePage() {
  if (siteVersion === "concept2") {
    return (
      <main className="bg-[#111211]">
        <AtlasMotionExperience />
        <ContactSection surface="dark" includeIllustrative />
      </main>
    );
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="bg-[#F7F9FC] text-[#0B1628] focus:outline-none"
    >
      <NightLandingExperience />
    </main>
  );
}
