"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import { ArrowRight, Briefcase, Clock } from "lucide-react";
import EnquiryModal from "@/components/EnquiryModal";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ResumeModal from "@/components/ResumeModal";
import ScrollProgressIndicator from "@/components/ScrollProgressIndicator";

export default function WorkInIndiaClient() {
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
    <MotionConfig reducedMotion="user">
      <Navbar onOpenEnquiry={openEnquiry} />
      <ScrollProgressIndicator />

      <main className="relative z-10 bg-white">
        <section className="relative overflow-hidden min-h-[calc(100vh-140px)] flex items-center justify-center bg-[linear-gradient(180deg,#EEF1FF_0%,#F7F8FD_48%,#FFFFFF_100%)] pt-[128px] pb-[88px] px-[24px] sm:px-[32px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(75,74,239,0.12),transparent_70%)]"
          />

          <div className="relative z-10 max-w-[680px] mx-auto text-center">
            <span className="inline-flex items-center gap-[8px] rounded-full bg-white border border-[#4B4AEF]/15 shadow-sm px-[14px] py-[6px] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#4B4AEF]">
              <Clock className="w-[13.5px] h-[13.5px] text-[#4B4AEF]" />
              <span>Coming Soon</span>
            </span>

            <h1 className="font-heading text-[34px] sm:text-[46px] font-bold tracking-[-0.03em] leading-[1.1] text-[#111322] mt-[20px]">
              Work in India{" "}
              <span className="bg-[linear-gradient(135deg,#4B4AEF_0%,#7C5CFF_100%)] bg-clip-text text-transparent">
                — Coming Soon
              </span>
            </h1>

            <p className="text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#525874] mt-[16px] max-w-[560px] mx-auto">
              We are building a curated Work in India careers experience
              featuring verified openings across top employers. In the
              meantime, register your candidate profile to get matched with
              upcoming opportunities directly.
            </p>

            <div className="mt-[32px] flex flex-col sm:flex-row items-center justify-center gap-[12px]">
              <Link
                href="/candidate-registration"
                className="inline-flex items-center justify-center gap-[8px] rounded-full bg-[#4B4AEF] hover:bg-[#3B3AD9] text-white px-[28px] py-[13px] text-[14px] font-semibold shadow-[0_12px_26px_-10px_rgba(75,74,239,0.55)] transition-all duration-200 hover:-translate-y-0.5"
              >
                <span>Register as a Candidate</span>
                <ArrowRight className="w-[15px] h-[15px]" />
              </Link>

              <Link
                href="/"
                className="inline-flex items-center justify-center gap-[8px] rounded-full bg-white hover:bg-[#F7F8FC] text-[#161822] border border-[#DCE0EC] px-[24px] py-[13px] text-[14px] font-semibold transition-colors duration-200"
              >
                <Briefcase className="w-[15px] h-[15px] text-[#4B4AEF]" />
                <span>Back to Home</span>
              </Link>
            </div>
          </div>
        </section>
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
    </MotionConfig>
  );
}
