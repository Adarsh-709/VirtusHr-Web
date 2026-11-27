"use client";

import { useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import ScrollProgressIndicator from "@/components/ScrollProgressIndicator";
import Hero from "@/components/Hero";
import SectorsMarquee from "@/components/SectorsMarquee";
import ServicesSection from "@/components/ServicesSection";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";
import EnquiryModal from "@/components/EnquiryModal";
import ResumeModal from "@/components/ResumeModal";

export default function HomeClient() {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryService, setEnquiryService] = useState("Recruitment & Staffing");

  const [resumeOpen, setResumeOpen] = useState(false);
  const [resumeRole, setResumeRole] = useState("General Candidate Registration");

  const footerRef = useRef<HTMLElement>(null);
  const footerRevealRef = useRef<HTMLDivElement>(null);
  const [footerHeight, setFooterHeight] = useState(0);

  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl) return;

    const updateHeight = () => {
      const nextHeight = footerEl.offsetHeight;
      setFooterHeight((prev) => (prev === nextHeight ? prev : nextHeight));
    };

    updateHeight();

    const observer = new ResizeObserver(() => {
      updateHeight();
    });
    observer.observe(footerEl);

    return () => observer.disconnect();
  }, []);

  const openEnquiry = (service = "Recruitment & Staffing") => {
    setEnquiryService(service);
    setEnquiryOpen(true);
  };

  const openResume = (role = "General Candidate Registration") => {
    setResumeRole(role);
    setResumeOpen(true);
  };

  return (
    <>
      <Navbar onOpenEnquiry={openEnquiry} />
      <ScrollProgressIndicator />
      <main className="relative z-10 bg-white">
        <Hero onOpenEnquiry={openEnquiry} onOpenResume={openResume} />
        <SectorsMarquee
          onSelectIndustry={(industry) =>
            openEnquiry(`Recruitment & Staffing (${industry})`)
          }
        />
        <ServicesSection onSelectService={openEnquiry} />
        <CtaBanner onOpenEnquiry={openEnquiry} onOpenResume={openResume} />
      </main>
      <div id="contact" ref={footerRevealRef}>
        <div
          aria-hidden="true"
          style={{ height: footerHeight }}
          className="hidden lg:block pointer-events-none"
        />
        <Footer
          footerRef={footerRef}
          revealRef={footerRevealRef}
          onOpenEnquiry={openEnquiry}
          onOpenResume={openResume}
        />
      </div>

      <EnquiryModal
        open={enquiryOpen}
        defaultService={enquiryService}
        onClose={() => setEnquiryOpen(false)}
      />
      <ResumeModal
        open={resumeOpen}
        defaultRole={resumeRole}
        onClose={() => setResumeOpen(false)}
      />
    </>
  );
}
