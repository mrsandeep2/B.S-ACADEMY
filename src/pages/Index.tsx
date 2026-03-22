import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import PageTransition from "@/components/PageTransition";
import Navbar from "@/components/school/Navbar";
import NoticeMarquee from "@/components/school/NoticeMarquee";
import HeroSection from "@/components/school/HeroSection";
import AboutSection from "@/components/school/AboutSection";
import GallerySection from "@/components/school/GallerySection";
import TeachersSection from "@/components/school/TeachersSection";
import AchievementsSection from "@/components/school/AchievementsSection";
import ResultsPreviewSection from "@/components/school/ResultsPreviewSection";
import FAQSection from "@/components/school/FAQSection";
import TestimonialsSection from "@/components/school/TestimonialsSection";
import ContactSection from "@/components/school/ContactSection";
import Footer from "@/components/school/Footer";
import ChatBot from "@/components/school/ChatBot";

const sectionVariants = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
  },
};

const SectionReveal = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, margin: "-80px" }}
    variants={sectionVariants}
  >
    {children}
  </motion.div>
);

const Index = () => {
  const headerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const header = headerRef.current;
    const headerGap = 2;

    if (!header) return;

    const updateHeaderHeight = () => {
      const headerHeight = Math.ceil(header.getBoundingClientRect().height);
      root.style.setProperty("--header-total-height", `${headerHeight + headerGap}px`);
    };

    updateHeaderHeight();
    const rafId = window.requestAnimationFrame(updateHeaderHeight);
    const observer = new ResizeObserver(updateHeaderHeight);

    observer.observe(header);
    window.addEventListener("load", updateHeaderHeight);
    window.addEventListener("resize", updateHeaderHeight);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("load", updateHeaderHeight);
      window.removeEventListener("resize", updateHeaderHeight);
    };
  }, []);

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <div ref={headerRef} className="fixed top-0 left-0 right-0 z-50">
          <NoticeMarquee />
          <Navbar />
        </div>
        <HeroSection />
        <SectionReveal><AboutSection /></SectionReveal>
        <SectionReveal><GallerySection /></SectionReveal>
        <SectionReveal><TeachersSection /></SectionReveal>
        <SectionReveal><AchievementsSection /></SectionReveal>
        <SectionReveal><ResultsPreviewSection /></SectionReveal>
        <SectionReveal><FAQSection /></SectionReveal>
        <SectionReveal><TestimonialsSection /></SectionReveal>
        <SectionReveal><ContactSection /></SectionReveal>
        <Footer />
      </div>
      <ChatBot />
    </PageTransition>
  );
};

export default Index;
