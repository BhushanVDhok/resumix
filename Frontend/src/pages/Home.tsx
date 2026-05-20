import { lazy, Suspense } from "react";
import Hero from "../components/home/Hero";
import Stats from "../components/home/Stats";
import Features from "../components/home/Features";
import CallToAction from "../components/home/CallToAction";
import Footer from "../components/home/Footer";

const Showcase = lazy(() => import("../components/home/Showcase"));
const Principles = lazy(() => import("../components/home/Testimonials"));

const Home = () => {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbff_0%,#f0f7ff_38%,#f8fafc_100%)]">
      <Hero />
      <Stats />
      <Features />
      <Suspense fallback={null}>
        <Showcase />
        <Principles />
      </Suspense>
      <CallToAction />
      <Footer />
    </div>
  );
};

export default Home;
