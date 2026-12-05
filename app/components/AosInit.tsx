"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import AOS from "aos";
import "aos/dist/aos.css";

const MOBILE_UA_REGEX =
  /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini|silk|playbook/i;

function isMobileView() {
  if (typeof window === "undefined") return false;
  const isSmallViewport = window.matchMedia("(max-width: 767px)").matches;
  const isMobileUA = MOBILE_UA_REGEX.test(navigator.userAgent || "");
  return isSmallViewport || isMobileUA;
}

function stripAosAttributes() {
  document.querySelectorAll("[data-aos]").forEach((el) => {
    el.removeAttribute("data-aos");
    el.removeAttribute("data-aos-delay");
    el.removeAttribute("data-aos-duration");
    el.removeAttribute("data-aos-easing");
    el.removeAttribute("data-aos-offset");
    el.removeAttribute("data-aos-anchor");
    el.removeAttribute("data-aos-anchor-placement");
  });
}

export default function AosInit() {
  const pathname = usePathname();

  useEffect(() => {
    AOS.init({
      once: true,
      disable: isMobileView,
      duration: 700,
      easing: "ease-out-cubic",
      offset: 80,
    });

    if (isMobileView()) {
      stripAosAttributes();
      const observer = new MutationObserver(() => stripAosAttributes());
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
      });
      return () => observer.disconnect();
    }
  }, []);

  useEffect(() => {
    if (isMobileView()) {
      stripAosAttributes();
    } else {
      AOS.refreshHard();
    }
  }, [pathname]);

  return null;
}
