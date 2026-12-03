import { Suspense } from "react";
import { CountdownSection } from "@/components/CountdownSection";
import { DetailsSection } from "@/components/DetailsSection";
import { GiftCatalog } from "@/components/GiftCatalog";
import { GiftsSection } from "@/components/GiftsSection";
import { HeroSection } from "@/components/HeroSection";
import { RsvpSection } from "@/components/RsvpSection";
import { SiteHeader } from "@/components/SiteHeader";
import { StorySection } from "@/components/StorySection";

export default function Home() {
  return (
    <main className="wedding-site">
      <SiteHeader />
      <HeroSection />
      <StorySection />
      <CountdownSection />
      <DetailsSection />
      <Suspense fallback={<GiftCatalog gifts={[]} loading />}>
        <GiftsSection />
      </Suspense>
      <RsvpSection />
    </main>
  );
}
