import Hero from "@/components/Hero";
import Idea from "@/components/Idea";
import InteractionLab from "@/components/InteractionLab";
import MakingOf from "@/components/MakingOf";
import ModelCarousel from "@/components/ModelCarousel";
import ReactionLab from "@/components/ReactionLab";
import ScrollRide from "@/components/ScrollRide";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Idea />
        <ScrollRide />
        <ReactionLab />
        <ModelCarousel />
        <MakingOf />
        <InteractionLab />
      </main>
      <SiteFooter />
    </>
  );
}
