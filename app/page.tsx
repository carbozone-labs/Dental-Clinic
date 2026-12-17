import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import LocationContact from "@/components/LocationContact";
import Navbar from "@/components/Navbar";
import ServicesGrid from "@/components/ServicesGrid";
import StickyMobileBar from "@/components/StickyMobileBar";
import Testimonials from "@/components/Testimonials";
import TrustStats from "@/components/TrustStats";
import WaterWave from "@/components/WaterWave";
import WhyChooseUs from "@/components/WhyChooseUs";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <WaterWave from="light" to="tint" />
        <TrustStats />
        <WaterWave from="tint" to="light" />
        <ServicesGrid />
        <WaterWave from="light" to="tint" />
        <WhyChooseUs />
        <WaterWave from="tint" to="light" />
        <Testimonials />
        <WaterWave from="light" to="tint" />
        <LocationContact />
      </main>
      <Footer />
      <StickyMobileBar />
    </>
  );
}
