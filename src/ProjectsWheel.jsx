import React, {
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import "./ProjectsWheel.css";

/* ============================================
   ORIGINAL PROJECT DATA
============================================ */

const PROJECTS = [
    {
        id: "01",
        title: "STAY HUB",
        category: "WEB APPLICATION",
        description:
            "A hotel booking platform designed to make discovering and booking stays simple and intuitive.",
        technologies: ["HTML", "CSS", "JavaScript"],
        color: "#b8d5b0",
        accent: "#456d4e",
        symbol: "STAY",
        subtitle: "Find your next stay",
        link: `${import.meta.env.BASE_URL}STAY_HUB.html`,
        github: null,
        upcoming: false,
    },
    {
        id: "02",
        title: "DISCOVER MYSORE",
        category: "WEB DEVELOPMENT",
        description:
            "A tourism website showcasing Mysore's attractions and helping visitors explore the city.",
        technologies: ["HTML", "CSS", "JavaScript"],
        color: "#e4c49b",
        accent: "#866044",
        symbol: "MYSORE",
        subtitle: "Explore the city",
        link: null,
        github: null,
        upcoming: false,
    },
    {
        id: "03",
        title: "HOSPITAL MANAGEMENT",
        category: "DATABASE PROJECT",
        description:
            "A hospital management project focused on organizing patient-related information and records.",
        technologies: [
            "MySQL",
            "HTML",
            "CSS",
            "JavaScript",
        ],
        color: "#adc4df",
        accent: "#456487",
        symbol: "H+",
        subtitle: "Database and records",
        link: null,
        github: null,
        upcoming: false,
    },
    {
        id: "04",
        title: "GARS ROBOTICS",
        category: "BUSINESS WEBSITE",
        description:
            "A company website built to present robotics solutions, company information and contact details.",
        technologies: ["HTML", "CSS", "JavaScript"],
        color: "#c8b6a9",
        accent: "#665044",
        symbol: "GARS",
        subtitle: "Robotics solutions",
        link: "https://garsrobotics.com",
        github: null,
        upcoming: false,
    },
    {
        id: "05",
        title: "UPCOMING PROJECT 01",
        category: "COMING SOON",
        description: "Reserved for a future project.",
        technologies: [],
        color: "#c9ced0",
        accent: "#657078",
        symbol: "05",
        subtitle: "Coming soon",
        link: null,
        github: null,
        upcoming: true,
    },
    {
        id: "06",
        title: "UPCOMING PROJECT 02",
        category: "COMING SOON",
        description:
            "Reserved for another future project.",
        technologies: [],
        color: "#d9c8a9",
        accent: "#857458",
        symbol: "06",
        subtitle: "Coming soon",
        link: null,
        github: null,
        upcoming: true,
    },
];

/* ============================================
   SETTINGS
============================================ */

const HELIX = {
    perTurn: 7,
    slices: 4,
    pitch: 1.34,
    tiltZ: -17,
    tiltX: -9,
};

const PHASE = {
    introSplit: [0.07, 0.32],
    introFade: [0.19, 0.38],

    ribbon: [0.04, 0.73],
    ribbonFade: [0.62, 0.78],

    landing: [0.67, 0.88],
    gridHold: [0.88, 1],
};

/* ============================================
   MATH
============================================ */

const clamp = (n, min = 0, max = 1) =>
    Math.max(min, Math.min(max, n));

const segment = (p, a, b) =>
    clamp((p - a) / (b - a));

const ease = (t) => {
    const x = clamp(t);

    return x < 0.5
        ? 4 * x * x * x
        : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

const easeOut = (t) =>
    1 - Math.pow(1 - clamp(t), 3);

const easeSine = (t) =>
    0.5 - 0.5 * Math.cos(Math.PI * clamp(t));

const px = (n) => `${n.toFixed(2)}px`;

/* ============================================
   PROJECT COVER IMAGE GENERATOR

   Uses original project artwork.
   No random stock images.
============================================ */

function escapeXML(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function createCoverImage(project) {
    const title = escapeXML(project.title);
    const symbol = escapeXML(project.symbol);
    const subtitle = escapeXML(project.subtitle);

    const symbolWidth = clamp(
        project.symbol.length * 68,
        100,
        550
    );

    const svg = `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="720"
      height="480"
      viewBox="0 0 720 480"
    >
      <rect
        width="720"
        height="480"
        fill="${project.color}"
      />

      <g
        fill="none"
        stroke="${project.accent}"
        stroke-width="1.5"
        opacity=".25"
      >
        <circle cx="520" cy="290" r="300"/>
        <circle cx="210" cy="185" r="205"/>
      </g>

      <g
        fill="${project.accent}"
        font-family="Arial, Helvetica, sans-serif"
      >
        <text
          x="32"
          y="38"
          font-size="16"
          font-weight="700"
          letter-spacing="2"
        >
          VARUN HOSAPET
        </text>

        <text
          x="688"
          y="38"
          text-anchor="end"
          font-size="16"
          font-weight="700"
        >
          ${project.id} / 06
        </text>

        <text
          x="360"
          y="250"
          text-anchor="middle"
          dominant-baseline="middle"
          font-size="110"
          font-weight="800"
          textLength="${symbolWidth}"
          lengthAdjust="spacingAndGlyphs"
        >
          ${symbol}
        </text>

        <text
          x="32"
          y="406"
          font-size="22"
          font-weight="800"
        >
          ${title}
        </text>

        <text
          x="32"
          y="440"
          font-size="18"
          opacity=".8"
        >
          ${subtitle}
        </text>
      </g>

      ${project.upcoming
            ? `
            <g transform="translate(360 240) rotate(-14)">
              <rect
                x="-135"
                y="-30"
                width="270"
                height="60"
                fill="${project.color}"
                stroke="${project.accent}"
                stroke-width="2"
              />

              <text
                x="0"
                y="8"
                text-anchor="middle"
                font-size="25"
                font-family="Arial"
                font-weight="800"
                fill="${project.accent}"
              >
                COMING SOON
              </text>
            </g>
          `
            : ""
        }
    </svg>
  `;

    return (
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(svg)
    );
}

/* ============================================
   ANIMATED LETTERS
============================================ */

function Letters({ text, delay = 0 }) {
    return Array.from(text).map((letter, index) => (
        <span
            key={`${letter}-${index}`}
            className="vw-letter"
            style={{
                animationDelay: `${delay + index * 0.045
                    }s`,
            }}
        >
            {letter === " " ? "\u00A0" : letter}
        </span>
    ));
}

/* ============================================
   NAME INTRO
============================================ */

function NameIntro({
    introRef,
    firstRef,
    secondRef,
    countRef,
}) {
    return (
        <div
            ref={introRef}
            className="vw-intro"
        >
            <div className="vw-intro-inner">
                <div
                    ref={firstRef}
                    className="vw-intro-first"
                >
                    <div className="vw-intro-text">
                        <Letters
                            text="HEY, I'M"
                            delay={0.08}
                        />
                    </div>

                    <div
                        className="vw-intro-monogram"
                        aria-hidden="true"
                    >
                        V.
                    </div>
                </div>

                <div
                    ref={secondRef}
                    className="vw-intro-second"
                >
                    <Letters
                        text="VARUN"
                        delay={0.32}
                    />
                </div>

                <div
                    ref={countRef}
                    className="vw-intro-count"
                >
                    ( 12 PROJECT FRAMES )
                </div>
            </div>
        </div>
    );
}

/* ============================================
   PROJECT CARD
============================================ */

function ProjectCard({
    project,
    image,
    index,
    preview = false,
}) {
    return (
        <article
            className={
                preview
                    ? "vw-project-card vw-preview-card"
                    : "vw-project-card"
            }
        >
            <div className="vw-project-image">
                <img
                    src={image}
                    alt={
                        preview
                            ? ""
                            : `${project.title} project artwork`
                    }
                    loading={preview ? "eager" : "lazy"}
                    decoding="async"
                    width="720"
                    height="480"
                />

                <span className="vw-project-number">
                    {project.id}
                </span>
            </div>

            <div className="vw-project-details">
                <div className="vw-project-topline">
                    <span>{project.category}</span>

                    <span>
                        {String(index + 1).padStart(2, "0")}
                    </span>
                </div>

                <h3>{project.title}</h3>

                {!preview && (
                    <>
                        <p>{project.description}</p>

                        {project.technologies.length > 0 && (
                            <div className="vw-technologies">
                                {project.technologies.map((tech) => (
                                    <span key={tech}>
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        )}

                        <div className="vw-project-links">
                            {project.link && (
                                <a
                                    href={project.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    VIEW LIVE ↗
                                </a>
                            )}

                            {project.github && (
                                <a
                                    href={project.github}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    GITHUB ↗
                                </a>
                            )}

                            {project.upcoming && (
                                <span>COMING SOON</span>
                            )}

                            {!project.upcoming &&
                                !project.link &&
                                !project.github && (
                                    <span>PERSONAL PROJECT</span>
                                )}
                        </div>
                    </>
                )}
            </div>
        </article>
    );
}

/* ============================================
   MAIN COMPONENT
============================================ */

export default function ProjectsWheel() {
    const rootRef = useRef(null);
    const stageRef = useRef(null);

    const viewRef = useRef(null);
    const groupRef = useRef(null);
    const screwRef = useRef(null);

    const introRef = useRef(null);
    const firstRef = useRef(null);
    const secondRef = useRef(null);
    const countRef = useRef(null);

    const landingRef = useRef(null);
    const hintRef = useRef(null);

    const frameRef = useRef(0);

    const [reduced, setReduced] = useState(
        () =>
            typeof window !== "undefined" &&
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
    );

    /* ============================================
       PROJECT IMAGES
    ============================================ */

    const projectImages = useMemo(
        () => PROJECTS.map(createCoverImage),
        []
    );

    /* ============================================
       TWELVE-PANEL HELIX
    ============================================ */

    const ribbon = useMemo(() => {
        return [...PROJECTS, ...PROJECTS]
            .map((project, index) => ({
                project,
                image:
                    projectImages[index % PROJECTS.length],
                key: `${project.id}-${index}`,
            }))
            .reverse();
    }, [projectImages]);

    /* ============================================
       REDUCED MOTION
    ============================================ */

    useEffect(() => {
        const media = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        const update = () =>
            setReduced(media.matches);

        media.addEventListener?.(
            "change",
            update
        );

        return () => {
            media.removeEventListener?.(
                "change",
                update
            );
        };
    }, []);

    /* ============================================
       SCROLL ANIMATION
    ============================================ */

    useEffect(() => {
        if (reduced) return;

        const root = rootRef.current;
        const stage = stageRef.current;

        const view = viewRef.current;
        const group = groupRef.current;
        const screw = screwRef.current;

        const intro = introRef.current;
        const first = firstRef.current;
        const second = secondRef.current;
        const counter = countRef.current;

        const landing = landingRef.current;
        const hint = hintRef.current;

        if (
            !root ||
            !stage ||
            !view ||
            !group ||
            !screw ||
            !intro ||
            !first ||
            !second ||
            !landing
        ) {
            return;
        }

        const slices = Array.from(
            screw.querySelectorAll(
                ".vw-ribbon-slice"
            )
        );

        const landingCards = Array.from(
            landing.querySelectorAll(
                ".vw-preview-card"
            )
        );

        const S = HELIX.slices;

        let destroyed = false;
        let visible = false;

        let current = 0;
        let target = 0;

        let previousTime = 0;
        let resizeFrame = 0;

        let previewColumns = 3;

        let landingOffsets = [];

        const geometry = {
            width: 0,
            height: 0,
            cardWidth: 0,
            cardHeight: 0,
            radius: 0,
            pitch: 0,
            angleStep: 0,
        };

        /* ========================================
           LAYOUT
        ======================================== */

        function layout() {
            const width = stage.clientWidth;
            const height = stage.clientHeight;

            if (!width || !height) return;

            geometry.width = width;
            geometry.height = height;

            const mobile = width < 650;

            const unit = Math.max(
                Math.min(width, height * 1.6),
                height * 0.62
            );

            const scale = mobile ? 0.75 : 0.9;

            geometry.cardWidth =
                unit * 0.4 * scale;

            geometry.cardHeight =
                geometry.cardWidth / 1.5;

            geometry.angleStep =
                (Math.PI * 2) / HELIX.perTurn;

            geometry.radius =
                geometry.cardWidth /
                geometry.angleStep;

            geometry.pitch =
                geometry.cardHeight * HELIX.pitch;

            const perspective = unit * 1.05;

            view.style.perspective = px(
                perspective
            );

            const sw =
                2 *
                geometry.radius *
                Math.sin(
                    geometry.angleStep / S / 2
                );

            const dy =
                geometry.pitch *
                (geometry.angleStep / S) /
                (Math.PI * 2);

            const skew =
                Math.atan2(dy, sw) *
                (180 / Math.PI);

            slices.forEach((element, k) => {
                const back = k % 2;

                const i = Math.floor(
                    k / (2 * S)
                );

                const j =
                    Math.floor(k / 2) % S;

                const angle =
                    i * geometry.angleStep +
                    (j + 0.5) *
                    (geometry.angleStep / S);

                const y =
                    -(geometry.pitch * angle) /
                    (Math.PI * 2);

                element.style.width = px(sw + 2);

                element.style.height = px(
                    geometry.cardHeight
                );

                element.style.backgroundSize =
                    `${px(sw * S)} ${px(
                        geometry.cardHeight
                    )}`;

                element.style.backgroundPosition =
                    `${px(
                        1 -
                        (back ? S - 1 - j : j) * sw
                    )} 0px`;

                element.style.transform = `
          rotateY(${angle * 180 / Math.PI
                    }deg)

          translate3d(
            ${px(-sw / 2 - 1)},
            ${px(
                        y -
                        geometry.cardHeight / 2 +
                        dy / 2
                    )},
            ${px(geometry.radius)}
          )

          skewY(${-skew}deg)

          ${back
                        ? `
                translateX(${px(sw + 2)})
                rotateY(180deg)
              `
                        : ""
                    }
        `;
            });

            /* ====================================
               LANDING GRID LAYOUT
      
               Only measured on resize.
            ==================================== */

            previewColumns =
                width < 650
                    ? 2
                    : 3;

            landingOffsets = landingCards.map(
                (card, index) => {
                    const column =
                        index % previewColumns;

                    const row = Math.floor(
                        index / previewColumns
                    );

                    const fromX =
                        row > 0
                            ? column % 2 === 0
                                ? -width * 0.8
                                : width * 0.8
                            : column === 0
                                ? -width * 0.9
                                : column === previewColumns - 1
                                    ? width * 0.9
                                    : 0;

                    const fromY =
                        row > 0
                            ? height * 0.65
                            : column === 1
                                ? -height * 0.65
                                : -height * 0.25;

                    return {
                        x: fromX,
                        y: fromY,
                    };
                }
            );

            render(current);
        }

        /* ========================================
           PER-FRAME RENDER
        ======================================== */

        function render(progress) {
            const {
                width,
                height,
                radius,
                pitch,
                angleStep,
                cardHeight,
            } = geometry;

            if (!width || !height) return;

            /* ====================================
               NAME INTRO ANIMATION
            ==================================== */

            const split = ease(
                segment(
                    progress,
                    PHASE.introSplit[0],
                    PHASE.introSplit[1]
                )
            );

            const introFade = ease(
                segment(
                    progress,
                    PHASE.introFade[0],
                    PHASE.introFade[1]
                )
            );

            const introOpacity =
                1 - introFade;

            first.style.transform = `
        translate3d(
          ${px(split * width * 0.95)},
          0,
          0
        )
      `;

            second.style.transform = `
        translate3d(
          ${px(-split * width * 0.95)},
          0,
          0
        )
      `;

            intro.style.opacity =
                String(introOpacity);

            intro.style.visibility =
                introOpacity < 0.001
                    ? "hidden"
                    : "visible";

            if (counter) {
                counter.style.opacity =
                    String(1 - split);
            }

            /* ====================================
               HELIX ROTATION
            ==================================== */

            const ribbonT = segment(
                progress,
                PHASE.ribbon[0],
                PHASE.ribbon[1]
            );

            const rise =
                easeSine(ribbonT) * 0.35 +
                ribbonT * 0.65;

            const phi =
                -0.85 * Math.PI +
                ribbonT * 2.1 * Math.PI;

            const span =
                pitch *
                ((ribbon.length - 1) *
                    angleStep) /
                (Math.PI * 2);

            const reach =
                height / 2 +
                span / 2 +
                cardHeight * 1.6;

            const riseY =
                reach -
                rise * 2 * reach;

            const screwY =
                -(pitch * phi) /
                (Math.PI * 2);

            const center =
                -span / 2 + screwY;

            group.style.transform = `
        translate3d(
          ${px(-width * 0.035)},
          ${px(riseY - center)},
          ${px(-radius)}
        )

        rotateZ(${HELIX.tiltZ}deg)
        rotateX(${HELIX.tiltX}deg)
      `;

            screw.style.transform = `
        rotateY(${phi * 180 / Math.PI
                }deg)

        translateY(${px(screwY)})
      `;

            const ribbonFade = ease(
                segment(
                    progress,
                    PHASE.ribbonFade[0],
                    PHASE.ribbonFade[1]
                )
            );

            group.style.opacity =
                String(1 - ribbonFade);

            group.style.visibility =
                ribbonT <= 0 || ribbonFade >= 1
                    ? "hidden"
                    : "visible";

            /* ====================================
               SIX PROJECTS LANDING
      
               Staggered arrival:
               each card flies into the grid.
      
               Animates transform and opacity only.
            ==================================== */

            const landingStart =
                PHASE.landing[0];

            const landingEnd =
                PHASE.landing[1];

            let allLanded = true;

            landingCards.forEach((card, index) => {
                const delay = index * 0.018;

                const start =
                    landingStart + delay;

                const end =
                    landingEnd + delay;

                const t = easeOut(
                    segment(
                        progress,
                        start,
                        end
                    )
                );

                const remaining = 1 - t;

                if (t < 1) {
                    allLanded = false;
                }

                const offset =
                    landingOffsets[index] || {
                        x: 0,
                        y: 0,
                    };

                const x =
                    offset.x * remaining;

                const y =
                    offset.y * remaining;

                const scale =
                    1 + remaining * 0.28;

                const tilt =
                    remaining * 18;

                card.style.transform = `
          translate3d(
            ${px(x)},
            ${px(y)},
            0
          )

          perspective(900px)
          rotateX(${tilt}deg)
          scale(${scale})
        `;

                card.style.opacity =
                    String(clamp(t * 2.5));

                card.style.filter =
                    remaining > 0.01
                        ? `blur(${(remaining * 5).toFixed(
                            2
                        )}px)`
                        : "none";
            });

            landing.style.visibility =
                progress < landingStart
                    ? "hidden"
                    : "visible";

            landing.style.opacity =
                String(
                    ease(
                        segment(
                            progress,
                            landingStart,
                            landingStart + 0.035
                        )
                    )
                );

            landing.dataset.landed =
                allLanded ? "true" : "false";

            /* ====================================
               SCROLL HINT
            ==================================== */

            if (hint) {
                hint.style.opacity = String(
                    1 -
                    ease(
                        segment(
                            progress,
                            0,
                            0.16
                        )
                    )
                );
            }
        }

        /* ========================================
           SCROLL POSITION
        ======================================== */

        function measure() {
            if (destroyed) return;

            const rect =
                root.getBoundingClientRect();

            const distance = Math.max(
                1,
                root.offsetHeight -
                stage.offsetHeight
            );

            target = clamp(
                -rect.top / distance
            );

            if (visible) {
                schedule();
            }
        }

        /* ========================================
           FRAME LOOP
        ======================================== */

        function animate(now) {
            frameRef.current = 0;

            if (destroyed || !visible) return;

            const delta = Math.min(
                64,
                previousTime
                    ? now - previousTime
                    : 16
            );

            previousTime = now;

            const smoothing =
                1 - Math.exp(-delta / 100);

            current +=
                (target - current) * smoothing;

            if (
                Math.abs(target - current) <
                0.0002
            ) {
                current = target;
            }

            render(current);

            if (
                Math.abs(target - current) >=
                0.0002
            ) {
                schedule();
            }
        }

        function schedule() {
            if (
                destroyed ||
                !visible ||
                frameRef.current
            ) {
                return;
            }

            frameRef.current =
                requestAnimationFrame(animate);
        }

        /* ========================================
           INTERSECTION OBSERVER
        ======================================== */

        const observer =
            new IntersectionObserver(
                ([entry]) => {
                    visible = entry.isIntersecting;

                    if (visible) {
                        previousTime = 0;

                        measure();
                        schedule();
                    } else {
                        cancelAnimationFrame(
                            frameRef.current
                        );

                        frameRef.current = 0;
                    }
                },
                {
                    rootMargin: "100px 0px",
                }
            );

        observer.observe(root);

        /* ========================================
           BATCHED RESIZE
        ======================================== */

        const onResize = () => {
            if (resizeFrame) {
                cancelAnimationFrame(resizeFrame);
            }

            resizeFrame =
                requestAnimationFrame(() => {
                    resizeFrame = 0;

                    layout();
                    measure();
                });
        };

        const resizeObserver =
            new ResizeObserver(onResize);

        resizeObserver.observe(stage);

        window.addEventListener(
            "scroll",
            measure,
            { passive: true }
        );

        window.addEventListener(
            "resize",
            onResize,
            { passive: true }
        );

        /* ========================================
           INITIALIZE
        ======================================== */

        layout();

        const initial =
            root.getBoundingClientRect();

        const distance = Math.max(
            1,
            root.offsetHeight -
            stage.offsetHeight
        );

        current = clamp(
            -initial.top / distance
        );

        target = current;

        render(current);

        /* ========================================
           CLEANUP
        ======================================== */

        return () => {
            destroyed = true;

            cancelAnimationFrame(
                frameRef.current
            );

            cancelAnimationFrame(
                resizeFrame
            );

            frameRef.current = 0;
            resizeFrame = 0;

            observer.disconnect();

            resizeObserver.disconnect();

            window.removeEventListener(
                "scroll",
                measure
            );

            window.removeEventListener(
                "resize",
                onResize
            );
        };
    }, [reduced, ribbon.length]);

    /* ============================================
       RENDER
    ============================================ */

    return (
        <section
            id="projects"
            className="vw-projects-section"
            aria-label="Selected Projects"
        >
            {!reduced && (
                <div
                    ref={rootRef}
                    className="vw-scroll-story"
                >
                    <div
                        ref={stageRef}
                        className="vw-stage"
                    >
                        {/* SECTION BAR */}

                        <div className="vw-section-bar">
                            <span>VARUN HOSAPET</span>

                            <span> PROJECTS </span>

                            <span>PORTFOLIO / 2026</span>
                        </div>

                        {/* INTRO */}

                        <NameIntro
                            introRef={introRef}
                            firstRef={firstRef}
                            secondRef={secondRef}
                            countRef={countRef}
                        />

                        {/* 3D RIBBON */}

                        <div
                            ref={viewRef}
                            className="vw-ribbon-view"
                            aria-hidden="true"
                        >
                            <div className="vw-ribbon-scene">
                                <div
                                    ref={groupRef}
                                    className="vw-ribbon-group"
                                    style={{
                                        visibility: "hidden",
                                    }}
                                >
                                    <div
                                        ref={screwRef}
                                        className="vw-ribbon-screw"
                                    >
                                        {ribbon.flatMap((entry) =>
                                            Array.from(
                                                {
                                                    length:
                                                        HELIX.slices * 2,
                                                },
                                                (_, j) => (
                                                    <div
                                                        key={`${entry.key}-${j}`}
                                                        className="vw-ribbon-slice"
                                                        style={{
                                                            backgroundImage:
                                                                `url(${JSON.stringify(
                                                                    entry.image
                                                                )})`,
                                                        }}
                                                    />
                                                )
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SIX CARDS LANDING */}

                        <div
                            ref={landingRef}
                            className="vw-landing"
                            aria-hidden="true"
                        >
                            <div className="vw-landing-header">
                                <span>03 / PROJECT INDEX</span>

                                <strong>
                                    SELECTED PROJECTS
                                </strong>

                                <span>06 PROJECTS</span>
                            </div>

                            <div className="vw-landing-grid">
                                {PROJECTS.map(
                                    (project, index) => (
                                        <ProjectCard
                                            key={project.id}
                                            project={project}
                                            image={
                                                projectImages[index]
                                            }
                                            index={index}
                                            preview
                                        />
                                    )
                                )}
                            </div>
                        </div>

                        {/* SCROLL HINT */}

                        <div
                            ref={hintRef}
                            className="vw-scroll-hint"
                        >
                            SCROLL TO EXPLORE
                            <span>↓</span>
                        </div>
                    </div>
                </div>
            )}

            {/* COMPLETE PROJECT SHOWCASE */}

            <div className="vw-showcase">
                <div className="vw-showcase-header">
                    <div>
                        <span className="vw-eyebrow">
                            03 / PROJECT INDEX
                        </span>

                        <h2>
                            Selected <em>Projects.</em>
                        </h2>

                        <p>
                            A closer look at the projects
                            I've built and explored.
                        </p>
                    </div>

                    <span className="vw-showcase-count">
                        06 PROJECTS
                    </span>
                </div>

                <div className="vw-project-grid">
                    {PROJECTS.map(
                        (project, index) => (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                image={
                                    projectImages[index]
                                }
                                index={index}
                            />
                        )
                    )}
                </div>

                <div className="vw-showcase-footer">
                    <span>END OF SELECTED WORK</span>

                    <span>VARUN HOSAPET</span>
                </div>
            </div>
        </section>
    );
}