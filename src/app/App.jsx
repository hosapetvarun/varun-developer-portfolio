import {
  useEffect,
  useRef,
  useState,
} from "react";

import InteractiveIdentity from "../components/identity/InteractiveIdentity";
import HeroOrbit from "../components/hero/HeroOrbit";
import SidebarPlanet from "../components/sidebar/SidebarPlanet";
import ProjectsWheel from "../components/projects/ProjectsWheel";
import Education from "../components/education/Education";
import PortfolioFooter from "../components/footer/PortfolioFooter";
import PortfolioExperience from "../components/experience/PortfolioExperience.jsx";
import Intro from "../components/hero/Intro";
import LightModeSpotlight from "../components/identity/LightModeSpotlight";


import "./App.css";
import "../styles/PortfolioTheme.css";
import "../styles/PortfolioEffects.css";
import "../styles/LightModeFixes.css";

/* ============================================
   CONFIGURATION
============================================ */

const GITHUB =
  "https://github.com/hosapetvarun";

const EMAIL =
  "mailto:hosapetvarun@gmail.com";

const navigation = [
  ["01", "About", "about"],
  ["02", "Identity", "identity"],
  ["03", "Projects", "projects"],
  ["04", "Education", "education"],
  ["05", "Contact", "contact"],
];

/* ============================================
   THEME
============================================ */

function getInitialTheme() {
  try {
    const saved =
      localStorage.getItem("varun-theme");

    return (
      saved === "light" ||
      saved === "dark"
    )
      ? saved
      : "dark";
  } catch {
    return "dark";
  }
}

/* ============================================
   THEME TOGGLE
============================================ */

function ThemeToggle({
  theme,
  onToggle,
}) {
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={onToggle}
      aria-label={`Switch to ${theme === "dark"
        ? "light"
        : "dark"
        } theme`}
      aria-pressed={theme === "dark"}
    >
      <span className="toggle-track">
        <span className="toggle-thumb">
          {theme === "dark"
            ? "☾"
            : "☀"}
        </span>
      </span>

      <span className="toggle-label">
        {theme === "dark"
          ? "Dark"
          : "Light"} mode
      </span>
    </button>
  );
}

/* ============================================
   SOCIAL LINKS
============================================ */

function SocialLinks() {
  return (
    <div className="social-links">
      <a
        href={GITHUB}
        target="_blank"
        rel="noopener noreferrer"
      >
        GITHUB ↗
      </a>

      <a href={EMAIL}>
        EMAIL ↗
      </a>
    </div>
  );
}

/* ============================================
   EXISTING SIDEBAR
============================================ */

function Sidebar({ theme, toggle, active }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-planet-background">
        <SidebarPlanet />
      </div>

      <div
        className="sidebar-background-overlay"
        aria-hidden="true"
      />

      <div className="sidebar-content">
        <div className="sidebar-top">
          <a href="#about" className="brand">
            <span className="brand-mark">
              <img
                src="/inspo-logo2.jpg"
                alt="Varun Hosapet Logo"
              />
            </span>

            <span>VARUN HOSAPET</span>
          </a>

          <div className="sidebar-intro">
            <p className="micro">
              PORTFOLIO / 2026
            </p>

            <h2>
              Building things
              <br />
              for the <em>web.</em>
            </h2>

            <p>
              Computer Science graduate
              interested in software
              development and creating
              useful digital experiences.
            </p>
          </div>
        </div>

        <div className="sidebar-bottom-area">
          <nav
            className="side-navigation"
            aria-label="Portfolio sections"
          >
            <p className="micro">
              NAVIGATION
            </p>

            {navigation.map(([num, label, id]) => (
              <a
                key={id}
                href={`#${id}`}
                className={`nav-link ${active === id ? "active" : ""
                  }`}
                aria-current={
                  active === id
                    ? "location"
                    : undefined
                }
              >
                <span className="nav-number">
                  {num}
                </span>

                <span>{label}</span>

                <span className="nav-arrow">
                  ↗
                </span>
              </a>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <SocialLinks />

            <ThemeToggle
              theme={theme}
              onToggle={toggle}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}


/* ============================================
   MOBILE HEADER
============================================ */

function MobileHeader({ theme, toggle }) {
  return (
    <header className="mobile-header">
      <a
        href="#about"
        className="mobile-brand"
      >
        <img
          src="/inspo-logo1.jpg"
          alt="Varun Hosapet Logo"
        />
      </a>

      <span>
        VARUN HOSAPET
      </span>

      <ThemeToggle
        theme={theme}
        onToggle={toggle}
      />
    </header>
  );
}

/* ============================================
   MOBILE NAVIGATION
============================================ */

function MobileNav({ active }) {
  return (
    <nav
      className="mobile-nav"
      aria-label="Mobile portfolio navigation"
    >
      {navigation.map(
        ([num, label, id]) => (
          <a
            key={id}
            href={`#${id}`}
            className={
              active === id
                ? "active"
                : ""
            }
            aria-label={label}
            aria-current={
              active === id
                ? "location"
                : undefined
            }
          >
            {num}
          </a>
        )
      )}
    </nav>
  );
}

/* ============================================
   EXISTING HERO
============================================ */

function Hero() {
  return (
    <section
      id="about"
      className="hero"
      aria-labelledby="hero-title"
    >
      <HeroOrbit />

      <div className="hero-topline">
        <span>
          PORTFOLIO / 2026
        </span>

        <span>
          BASED IN INDIA
        </span>
      </div>

      <div className="hero-copy">
        <p className="eyebrow hero-eyebrow">
          <i aria-hidden="true" />
          HELLO, I'M VARUN
        </p>

        <h1 id="hero-title">
          Building thoughtful
          <br />
          digital{" "}
          <em>experiences</em>
          <br />
          for the web.
        </h1>

        <p className="hero-description">
          I'm a Computer Science graduate
          interested in software development,
          frontend engineering and building
          useful digital products.
        </p>

        <div className="hero-actions">
          <a
            className="button primary"
            href="#projects"
          >
            EXPLORE MY WORK
            <span>→</span>
          </a>

          <a
            className="button secondary"
            href={EMAIL}
          >
            GET IN TOUCH
            <span>↗</span>
          </a>
        </div>

        <div className="hero-meta">
          <span>
            SOFTWARE DEVELOPER
          </span>

          <span aria-hidden="true">
            ·
          </span>

          <SocialLinks />
        </div>
      </div>

      <div className="hero-bottom">
        <span className="availability">
          <i aria-hidden="true" />
          OPEN TO OPPORTUNITIES
        </span>

        <a href="#identity">
          SCROLL TO EXPLORE ↓
        </a>
      </div>

      <svg
        className="hero-word"
        viewBox="0 0 1000 240"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
      >
        <text
          x="500"
          y="215"
          textAnchor="middle"
          textLength="950"
          lengthAdjust="spacingAndGlyphs"
        >
          VARUN
        </text>
      </svg>
    </section>
  );
}

/* ============================================
   MAIN APPLICATION
============================================ */

export default function App() {
  const [theme, setTheme] =
    useState(getInitialTheme);

  const [active, setActive] =
    useState("about");

  const [progress, setProgress] =
    useState(0);

  const [
    portfolioVisible,
    setPortfolioVisible,
  ] = useState(false);

  const introRef = useRef(null);

  /* ========================================
     THEME PERSISTENCE
  ======================================== */

  useEffect(() => {
    document.documentElement.dataset.theme =
      theme;

    try {
      localStorage.setItem(
        "varun-theme",
        theme
      );
    } catch {
      // Storage unavailable.
    }
  }, [theme]);

  /* ========================================
     INTRO VISIBILITY OBSERVER
  ======================================== */

  useEffect(() => {
    const intro = introRef.current;

    if (!intro) return undefined;

    const updateVisibility = () => {
      const rect =
        intro.getBoundingClientRect();

      setPortfolioVisible(
        rect.bottom <=
        window.innerHeight * 0.15
      );
    };

    updateVisibility();

    if (
      !("IntersectionObserver" in window)
    ) {
      window.addEventListener(
        "scroll",
        updateVisibility,
        { passive: true }
      );

      window.addEventListener(
        "resize",
        updateVisibility
      );

      return () => {
        window.removeEventListener(
          "scroll",
          updateVisibility
        );

        window.removeEventListener(
          "resize",
          updateVisibility
        );
      };
    }

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          const threshold =
            window.innerHeight * 0.15;

          setPortfolioVisible(
            entry.boundingClientRect.bottom <=
            threshold
          );
        },
        {
          root: null,

          rootMargin:
            "0px 0px -85% 0px",

          threshold: 0,
        }
      );

    observer.observe(intro);

    return () =>
      observer.disconnect();
  }, []);

  /* ========================================
     EXISTING SCROLL OBSERVERS
  ======================================== */

  useEffect(() => {
    const revealObserver =
      new IntersectionObserver(
        (entries) => {
          entries.forEach(
            (entry) => {
              if (
                entry.isIntersecting
              ) {
                entry.target.classList.add(
                  "visible"
                );

                revealObserver.unobserve(
                  entry.target
                );
              }
            }
          );
        },
        {
          threshold: 0.08,
        }
      );

    document
      .querySelectorAll(".reveal")
      .forEach((element) => {
        revealObserver.observe(element);
      });

    let frame = 0;

    const update = () => {
      frame = 0;

      const maximum =
        document.documentElement
          .scrollHeight -
        window.innerHeight;

      setProgress(
        maximum > 0
          ? Math.min(
            100,
            Math.max(
              0,
              (
                window.scrollY /
                maximum
              ) * 100
            )
          )
          : 0
      );

      const marker =
        window.scrollY +
        window.innerHeight * 0.4;

      let current = "about";

      navigation.forEach(
        ([, , id]) => {
          const section =
            document.getElementById(id);

          if (!section) return;

          const top =
            section.getBoundingClientRect()
              .top +
            window.scrollY;

          if (top <= marker) {
            current = id;
          }
        }
      );

      setActive(current);
    };

    const scheduleUpdate = () => {
      if (!frame) {
        frame =
          requestAnimationFrame(update);
      }
    };

    window.addEventListener(
      "scroll",
      scheduleUpdate,
      {
        passive: true,
      }
    );

    window.addEventListener(
      "resize",
      scheduleUpdate
    );

    update();

    return () => {
      revealObserver.disconnect();

      cancelAnimationFrame(frame);

      window.removeEventListener(
        "scroll",
        scheduleUpdate
      );

      window.removeEventListener(
        "resize",
        scheduleUpdate
      );
    };
  }, []);

  /* ========================================
     THEME TOGGLE
  ======================================== */

  const toggleTheme = () => {
    setTheme((current) =>
      current === "dark"
        ? "light"
        : "dark"
    );
  };

  /* ========================================
     TWO-STAGE STRUCTURE
  ======================================== */

  return (
    <>
      <Intro introRef={introRef} />

      <LightModeSpotlight enabled={theme === "light"} />

      <div
        className={`portfolio portfolio-stage ${portfolioVisible
          ? "portfolio-stage-active"
          : ""
          }`}
      >
        {/* READING PROGRESS */}

        <div
          className="reading-progress"
          style={{
            width: `${progress}%`,
          }}
          aria-hidden="true"
        />

        {/* ORIGINAL SIDEBAR */}

        <Sidebar
          theme={theme}
          toggle={toggleTheme}
          active={active}
        />

        {/* ORIGINAL MOBILE HEADER */}

        <MobileHeader
          theme={theme}
          toggle={toggleTheme}
        />

        {/* ORIGINAL MOBILE NAV */}

        <MobileNav active={active} />

        {/* =================================
            EXISTING PORTFOLIO CONTENT
        ================================= */}

        <main className="main-content">

          {/* PROJECT HOVER ENGINE */}

          <PortfolioExperience />

          {/* 01 ABOUT */}

          <Hero />

          {/* 02 IDENTITY */}

          <InteractiveIdentity />

          {/* 03 PROJECTS */}

          <ProjectsWheel />

          {/* 04 EDUCATION */}

          <Education />

          {/* 05 CONTACT */}

          <PortfolioFooter />


        </main>
      </div>
    </>
  );
}