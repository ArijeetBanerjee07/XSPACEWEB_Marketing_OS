import dynamic from "next/dynamic";
import { Navbar } from "@/components/layout/Navbar";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { Hero } from "@/components/home/Hero";
import { DashboardScrollShowcase } from "@/components/home/DashboardScrollShowcase";
import { SocialProof } from "@/components/home/SocialProof";

const ProductOverview = dynamic(() =>
  import("@/components/home/ProductOverview").then((m) => m.ProductOverview)
);
const MetrivoWorkflowShowcase = dynamic(() =>
  import("@/components/home/MetrivoWorkflowShowcase").then((m) => m.MetrivoWorkflowShowcase)
);
const CheerioWorkflowSection = dynamic(() =>
  import("@/components/home/CheerioWorkflowSection").then((m) => m.CheerioWorkflowSection)
);
const CoreFeatures = dynamic(() =>
  import("@/components/home/CoreFeatures").then((m) => m.CoreFeatures)
);
const WaveGoodbyeSection = dynamic(() =>
  import("@/components/home/WaveGoodbyeSection").then((m) => m.WaveGoodbyeSection)
);
const Testimonials = dynamic(() =>
  import("@/components/home/Testimonials").then((m) => m.Testimonials)
);
const AboutStorySection = dynamic(() =>
  import("@/components/home/AboutStorySection").then((m) => m.AboutStorySection)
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
    <div className="relative min-h-screen bg-[#FAF9FC] text-slate-900 selection:bg-pink-100 selection:text-[#061124]">
      <ScrollProgress />

      <Navbar />

      <main>
        {/* Dual-Mode Hero (Dev Mode Switcher: Metrivo | Cheerio) */}
        <Hero />

        {/* Metrivo-style Scrolling Dashboard Reveal */}
        <DashboardScrollShowcase />

        {/* Cheerio-style Borderless Hover-Pausing Channel Marquee */}
        <SocialProof />

        {/* Stop Managing Tools. Start Managing Growth. (5-Card Animated Bento) */}
        <ProductOverview />

        {/* Metrivo-style Scroll-Driven Adapting Workflow Showcase ("Watch one campaign untangle") */}
        <MetrivoWorkflowShowcase />

        {/* Cheerio-style Adaptive Workflow Branching Section ("Workflows that adapt to how your business runs") */}
        <CheerioWorkflowSection />

        {/* Cheerio-style Stacked Omnichannel Feature Cards ("Powerful Tools. One Seamless Experience.") */}
        <CoreFeatures />

        {/* Cheerio-style Rotating "Wave goodbye to" Wheel + Credibility Metrics */}
        <WaveGoodbyeSection />

        {/* About Us & Testimonials Bento featuring Dhruv Karmakar (Founder & CEO) */}
        <Testimonials />

        {/* Cheerio-style Founder Insight & 5-Image Team Carousel */}
        <AboutStorySection />

        {/* Integrations & Pricing & FAQ & Editorial */}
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
