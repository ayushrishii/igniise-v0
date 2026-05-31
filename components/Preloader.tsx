"use client";
import { useState, useEffect, useRef, useId } from "react";

type Phase = "checking" | "animating" | "done";

function resolveTheme(): "light" | "dark" {
  const explicit = document.documentElement.getAttribute("data-theme");
  if (explicit === "light" || explicit === "dark") return explicit;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

const COLORS = {
  light: {
    panel: "transparent",
    logo: "#18206f",
    backdrop: "blur(40px) saturate(1.8) brightness(1.04)",
  },
  dark: {
    panel: "transparent",
    logo: "#ffffff",
    backdrop: "blur(40px) saturate(1.4) brightness(0.96)",
  },
};

export default function Preloader() {
  const [phase, setPhase] = useState<Phase>("checking");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const clipId = useId();
  const strokeLayerRef = useRef<SVGGElement>(null);
  const clipRectRef = useRef<SVGRectElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alreadyShown = false;
    try {
      alreadyShown = !!sessionStorage.getItem("igniise_preloader_shown");
    } catch {
      // sessionStorage unavailable — treat as first visit
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (alreadyShown || reduced) {
      setPhase("done");
      return;
    }

    document.documentElement.setAttribute("data-preloading", "");
    setTheme(resolveTheme());
    setPhase("animating");
  }, []);

  useEffect(() => {
    if (phase !== "animating") return;

    const panel = panelRef.current;
    const strokeLayer = strokeLayerRef.current;
    const clipRect = clipRectRef.current;
    if (!panel || !strokeLayer || !clipRect) return;

    let tlKill: (() => void) | undefined;

    (async () => {
      const { gsap } = await import("gsap");

      // Measure each stroke path and set initial dash state (fully hidden)
      const strokePaths = Array.from(
        strokeLayer.querySelectorAll<SVGPathElement>("path")
      );
      strokePaths.forEach((path) => {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      });

      // Ensure clip rect starts fully below the logo content
      gsap.set(clipRect, { attr: { y: 346 } });

      const tl = gsap.timeline();
      tlKill = () => tl.kill();

      // 1. Stroke draw — slow, dampened, staggered per path
      tl.to(strokePaths, {
        strokeDashoffset: 0,
        duration: 1.8,
        ease: "sine.inOut",
        stagger: 0.1,
      });

      // 2. Fill flood — starts at t=1.5s (after most of the draw lands),
      //    slow enough to feel deliberate, expo.out for liquid deceleration
      tl.to(
        clipRect,
        { attr: { y: 0 }, duration: 1.2, ease: "expo.out" },
        1.5
      );

      // 3. Hold — full logo visible before lift
      tl.to({}, { duration: 0.7 });

      // 4. Curtain lift — panel translates up out of viewport
      tl.to(panel, {
        y: "-100%",
        duration: 0.9,
        ease: "power3.out",
        onStart: () => {
          gsap.delayedCall(0.4, () => {
            document.dispatchEvent(new CustomEvent("preloader:lifting"));
          });
        },
        onComplete: () => {
          document.documentElement.removeAttribute("data-preloading");
          try {
            sessionStorage.setItem("igniise_preloader_shown", "1");
          } catch {
            // sessionStorage unavailable (private browsing, iframe restriction)
          }
          setPhase("done");
        },
      });
    })();

    return () => {
      tlKill?.();
      document.documentElement.removeAttribute("data-preloading");
    };
  }, [phase]);

  if (phase !== "animating") return null;

  const { panel: panelColor, logo: logoColor, backdrop } = COLORS[theme];

  return (
    <div
      ref={panelRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        overflow: "hidden",
        backgroundColor: panelColor,
        backdropFilter: backdrop,
        WebkitBackdropFilter: backdrop,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        viewBox="0 0 692 346"
        width="260"
        height="130"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
          <defs>
            <clipPath id={clipId}>
              {/*
                userSpaceOnUse coordinates match the 692×346 viewBox.
                Rect starts at y=346 (fully below content) and animates
                to y=0 — revealing fill from the bottom up.
              */}
              <rect
                ref={clipRectRef}
                x="0"
                y="346"
                width="692"
                height="346"
              />
            </clipPath>
          </defs>

          {/* Layer 1: stroke draw */}
          <g ref={strokeLayerRef}>
            <path d="M638.733 271.495C650.066 271.495 659.253 280.682 659.253 292.015C659.253 303.348 650.066 312.535 638.733 312.535C627.4 312.535 618.213 303.348 618.213 292.015C618.213 280.682 627.4 271.495 638.733 271.495ZM638.733 275.599C634.379 275.599 630.204 277.329 627.125 280.407C624.047 283.486 622.317 287.661 622.317 292.015C622.317 296.369 624.047 300.544 627.125 303.623C630.204 306.701 634.379 308.431 638.733 308.431C643.087 308.431 647.262 306.701 650.341 303.623C653.419 300.544 655.149 296.369 655.149 292.015C655.149 287.661 653.419 283.486 650.341 280.407C647.262 277.329 643.087 275.599 638.733 275.599ZM639.759 281.755C641.326 281.755 642.85 282.267 644.099 283.213C645.347 284.16 646.252 285.489 646.676 286.998C647.099 288.506 647.017 290.112 646.442 291.57C645.987 292.725 645.242 293.737 644.287 294.513C643.881 294.843 643.757 295.435 644.064 295.858L647.69 300.853C648.12 301.445 647.697 302.275 646.966 302.275H644.106C643.819 302.275 643.55 302.138 643.381 301.906L639.444 296.488C639.276 296.256 639.007 296.119 638.72 296.119H635.524C635.03 296.119 634.629 296.52 634.629 297.014V301.379C634.629 301.874 634.228 302.275 633.734 302.275H631.42C630.926 302.275 630.525 301.874 630.525 301.379V282.65C630.525 282.156 630.926 281.755 631.42 281.755H639.759ZM639.759 285.859H635.524C635.03 285.859 634.629 286.26 634.629 286.754V291.12C634.629 291.614 635.03 292.015 635.524 292.015H639.759C640.524 292.015 641.262 291.73 641.828 291.215C642.395 290.701 642.749 289.994 642.823 289.232L642.837 288.937C642.837 288.121 642.513 287.338 641.935 286.761C641.358 286.183 640.575 285.859 639.759 285.859Z" stroke={logoColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M313.774 168.523C313.774 158.633 305.756 150.615 295.865 150.615H269.003C259.113 150.615 251.095 158.633 251.095 168.523V186.431C251.095 196.322 259.113 204.339 269.003 204.339H295.865C305.756 204.339 313.774 196.322 313.774 186.431V168.523Z" stroke={logoColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M322.728 168.523C322.728 158.633 330.746 150.615 340.636 150.615H367.498C377.389 150.615 385.406 158.633 385.406 168.523V186.431C385.406 196.322 377.389 204.339 367.498 204.339H340.636C330.746 204.339 322.728 196.322 322.728 186.431V168.523Z" stroke={logoColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M322.728 258.064V298.357C322.728 308.248 330.746 316.266 340.636 316.266H586.874C596.764 316.266 604.782 308.248 604.782 298.357V216.041C604.782 211.406 602.985 206.952 599.769 203.614L515.372 116.032C504.412 104.658 512.472 85.6975 528.267 85.6975H586.874C596.764 85.6975 604.782 77.6797 604.782 67.7893V47.6426C604.782 37.7522 596.764 29.7344 586.874 29.7344H340.636C330.746 29.7344 322.728 37.7522 322.728 47.6426V70.0278C322.728 79.9183 330.746 87.936 340.636 87.936H398.05C402.85 87.936 407.449 89.863 410.816 93.2846L536.961 221.498C540.256 224.847 542.103 229.358 542.103 234.057V240.156C542.103 250.046 534.086 258.064 524.195 258.064H403.315C393.424 258.064 385.406 250.046 385.406 240.156V231.202C385.406 221.311 377.389 213.293 367.498 213.293H340.636C330.746 213.293 322.728 221.311 322.728 231.202V258.064Z" stroke={logoColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M49.6277 316.266C39.7373 316.266 31.7195 308.248 31.7195 298.357V216.041C31.7195 211.406 33.5164 206.952 36.7324 203.614L145.079 91.1793C148.454 87.6765 153.11 85.6975 157.974 85.6975H233.187C243.077 85.6975 251.095 77.6797 251.095 67.7893V47.6426C251.095 37.7522 259.113 29.7344 269.003 29.7344H295.865C305.756 29.7344 313.774 37.7522 313.774 47.6426V70.0278C313.774 79.9183 305.756 87.936 295.865 87.936H238.451C233.651 87.936 229.052 89.863 225.686 93.2846L99.5409 221.498C96.2452 224.847 94.3982 229.358 94.3982 234.057V240.156C94.3982 250.046 102.416 258.064 112.306 258.064H204.086H233.187C243.077 258.064 251.095 250.046 251.095 240.156V231.202C251.095 221.311 259.113 213.293 269.003 213.293H295.865C305.756 213.293 313.774 221.311 313.774 231.202V258.064V298.357C313.774 308.248 305.756 316.266 295.865 316.266H49.6277Z" stroke={logoColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* Layer 2: fill flood (clipped bottom-to-top) */}
          <g clipPath={`url(#${clipId})`}>
            <path d="M638.733 271.495C650.066 271.495 659.253 280.682 659.253 292.015C659.253 303.348 650.066 312.535 638.733 312.535C627.4 312.535 618.213 303.348 618.213 292.015C618.213 280.682 627.4 271.495 638.733 271.495ZM638.733 275.599C634.379 275.599 630.204 277.329 627.125 280.407C624.047 283.486 622.317 287.661 622.317 292.015C622.317 296.369 624.047 300.544 627.125 303.623C630.204 306.701 634.379 308.431 638.733 308.431C643.087 308.431 647.262 306.701 650.341 303.623C653.419 300.544 655.149 296.369 655.149 292.015C655.149 287.661 653.419 283.486 650.341 280.407C647.262 277.329 643.087 275.599 638.733 275.599ZM639.759 281.755C641.326 281.755 642.85 282.267 644.099 283.213C645.347 284.16 646.252 285.489 646.676 286.998C647.099 288.506 647.017 290.112 646.442 291.57C645.987 292.725 645.242 293.737 644.287 294.513C643.881 294.843 643.757 295.435 644.064 295.858L647.69 300.853C648.12 301.445 647.697 302.275 646.966 302.275H644.106C643.819 302.275 643.55 302.138 643.381 301.906L639.444 296.488C639.276 296.256 639.007 296.119 638.72 296.119H635.524C635.03 296.119 634.629 296.52 634.629 297.014V301.379C634.629 301.874 634.228 302.275 633.734 302.275H631.42C630.926 302.275 630.525 301.874 630.525 301.379V282.65C630.525 282.156 630.926 281.755 631.42 281.755H639.759ZM639.759 285.859H635.524C635.03 285.859 634.629 286.26 634.629 286.754V291.12C634.629 291.614 635.03 292.015 635.524 292.015H639.759C640.524 292.015 641.262 291.73 641.828 291.215C642.395 290.701 642.749 289.994 642.823 289.232L642.837 288.937C642.837 288.121 642.513 287.338 641.935 286.761C641.358 286.183 640.575 285.859 639.759 285.859Z" fill={logoColor} />
            <path d="M313.774 168.523C313.774 158.633 305.756 150.615 295.865 150.615H269.003C259.113 150.615 251.095 158.633 251.095 168.523V186.431C251.095 196.322 259.113 204.339 269.003 204.339H295.865C305.756 204.339 313.774 196.322 313.774 186.431V168.523Z" fill={logoColor} />
            <path d="M322.728 168.523C322.728 158.633 330.746 150.615 340.636 150.615H367.498C377.389 150.615 385.406 158.633 385.406 168.523V186.431C385.406 196.322 377.389 204.339 367.498 204.339H340.636C330.746 204.339 322.728 196.322 322.728 186.431V168.523Z" fill={logoColor} />
            <path d="M322.728 258.064V298.357C322.728 308.248 330.746 316.266 340.636 316.266H586.874C596.764 316.266 604.782 308.248 604.782 298.357V216.041C604.782 211.406 602.985 206.952 599.769 203.614L515.372 116.032C504.412 104.658 512.472 85.6975 528.267 85.6975H586.874C596.764 85.6975 604.782 77.6797 604.782 67.7893V47.6426C604.782 37.7522 596.764 29.7344 586.874 29.7344H340.636C330.746 29.7344 322.728 37.7522 322.728 47.6426V70.0278C322.728 79.9183 330.746 87.936 340.636 87.936H398.05C402.85 87.936 407.449 89.863 410.816 93.2846L536.961 221.498C540.256 224.847 542.103 229.358 542.103 234.057V240.156C542.103 250.046 534.086 258.064 524.195 258.064H403.315C393.424 258.064 385.406 250.046 385.406 240.156V231.202C385.406 221.311 377.389 213.293 367.498 213.293H340.636C330.746 213.293 322.728 221.311 322.728 231.202V258.064Z" fill={logoColor} />
            <path d="M49.6277 316.266C39.7373 316.266 31.7195 308.248 31.7195 298.357V216.041C31.7195 211.406 33.5164 206.952 36.7324 203.614L145.079 91.1793C148.454 87.6765 153.11 85.6975 157.974 85.6975H233.187C243.077 85.6975 251.095 77.6797 251.095 67.7893V47.6426C251.095 37.7522 259.113 29.7344 269.003 29.7344H295.865C305.756 29.7344 313.774 37.7522 313.774 47.6426V70.0278C313.774 79.9183 305.756 87.936 295.865 87.936H238.451C233.651 87.936 229.052 89.863 225.686 93.2846L99.5409 221.498C96.2452 224.847 94.3982 229.358 94.3982 234.057V240.156C94.3982 250.046 102.416 258.064 112.306 258.064H204.086H233.187C243.077 258.064 251.095 250.046 251.095 240.156V231.202C251.095 221.311 259.113 213.293 269.003 213.293H295.865C305.756 213.293 313.774 221.311 313.774 231.202V258.064V298.357C313.774 308.248 305.756 316.266 295.865 316.266H49.6277Z" fill={logoColor} />
          </g>
      </svg>
    </div>
  );
}
