import dynamic from "next/dynamic";
import { Navbar } from "@/components/layout/Navbar";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { Hero } from "@/components/home/Hero";
import { SocialProof } from "@/components/home/SocialProof";

const ProductOverview = dynamic(() =>
  import("@/components/home/ProductOverview").then((m) => m.ProductOverview)
);
const Statistics = dynamic(() =>
  import("@/components/home/Statistics").then((m) => m.Statistics)
);
const Visibility = dynamic(() =>
  import("@/components/home/Visibility").then((m) => m.Visibility)
);
const GrowthStack = dynamic(() =>
  import("@/components/home/GrowthStack").then((m) => m.GrowthStack)
);
const CoreFeatures = dynamic(() =>
  import("@/components/home/CoreFeatures").then((m) => m.CoreFeatures)
);
const PowerPack = dynamic(() =>
  import("@/components/home/PowerPack").then((m) => m.PowerPack)
);
const Testimonials = dynamic(() =>
  import("@/components/home/Testimonials").then((m) => m.Testimonials)
);
const Integrations = dynamic(() =>
  import("@/components/home/Integrations").then((m) => m.Integrations)
);
const Pricing = dynamic(() =>
  import("@/components/home/Pricing").then((m) => m.Pricing)
);
const FAQ = dynamic(() =>
  import("@/components/home/FAQ").then((m) => m.FAQ)
);
const Blog = dynamic(() =>
  import("@/components/home/Blog").then((m) => m.Blog)
);
const Contact = dynamic(() =>
  import("@/components/home/Contact").then((m) => m.Contact)
);
const FinalCTA = dynamic(() =>
  import("@/components/home/FinalCTA").then((m) => m.FinalCTA)
);
const Footer = dynamic(() =>
  import("@/components/layout/Footer").then((m) => m.Footer)
);

export default function Home() {
  return (
    <div className="relative min-h-screen bg-white text-slate-900 selection:bg-slate-200 selection:text-black">
      <ScrollProgress />

      <Navbar />

      <main>
        <Hero />
        <SocialProof />
        <ProductOverview />
        <Statistics />
        <Visibility />
        <GrowthStack />
        <CoreFeatures />
        <PowerPack />
        <Testimonials />
        <Integrations />
        <Pricing />
        <FAQ />
        <Blog />
        <Contact />
        <FinalCTA />
      </main>

      <Footer />
    </div>
  );
}
