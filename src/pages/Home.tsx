import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import HowItWorks from "@/components/HowItWorks";
import MissionSection from "@/components/MissionSection";
import PricingPromise from "@/components/PricingPromise";
import Footer from "@/components/Footer";

const Home = () => {
  return (
    <div className="min-h-screen bg-transparent">
      <Navbar />
      <HeroSection />
      <HowItWorks />
      <MissionSection />
      <PricingPromise />
      <Footer />
    </div>
  );
};

export default Home;
