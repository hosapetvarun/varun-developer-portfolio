
import React, {
    useEffect,
    useRef,
    useState,
} from "react";

import "./Intro.css";
import "./IntroSignature.css";

import { SIGNATURE } from "../../utils/SignaturePaths.js";
import varunImage from "../../assets/images/varun.png";

/* ============================================
   CONFIGURATION
============================================ */

const CONFIG = {
    name: "Varun Hosapet",
    portrait: varunImage,
};

/* ============================================
   PEN SIGNATURE
============================================ */

const PEN = {
    delay: 1.1,
    duration: 3.4,
    replayDelay: 0.25,
    widthBoost: 1.15,

    curve: [
        [0, 0], [0.05, 0.021], [0.1, 0.035], [0.15, 0.052],
        [0.2, 0.072], [0.25, 0.097], [0.3, 0.128], [0.35, 0.159],
        [0.4, 0.172], [0.45, 0.22], [0.5, 0.259], [0.55, 0.335],
        [0.6, 0.426], [0.65, 0.523], [0.7, 0.616], [0.75, 0.707],
        [0.8, 0.783], [0.85, 0.863], [0.9, 0.912], [0.95, 0.961],
        [1, 1],
    ],
};

const clamp = (value, min, max) =>
    Math.max(min, Math.min(max, value));

function progressAt(u) {
    const c = PEN.curve;

    if (u <= 0) return 0;
    if (u >= 1) return 1;

    for (let i = 1; i < c.length; i += 1) {
        if (u <= c[i][0]) {
            const [u0, p0] = c[i - 1];
            const [u1, p1] = c[i];

            return p0 + ((u - u0) / (u1 - u0)) * (p1 - p0);
        }
    }

    return 1;
}

function PenSignature({ replayKey }) {
    const svgRef = useRef(null);

    useEffect(() => {
        const svg = svgRef.current;

        if (!svg) return undefined;

        const paths = Array.from(svg.querySelectorAll("path"));
        const lengths = paths.map((path) => path.getTotalLength());
        const total = lengths.reduce((sum, len) => sum + len, 0);

        const draw = (distance) => {
            let used = 0;

            paths.forEach((path, i) => {
                const length = lengths[i];
                const shown = clamp(distance - used, 0, length);

                path.style.setProperty(
                    "stroke-dasharray",
                    String(length) + " " + String(length + 1)
                );
                path.style.strokeDashoffset = String(length - shown);
                path.style.opacity = shown > 0.01 ? "1" : "0";

                used += length;
            });
        };

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (reducedMotion) {
            draw(total);
            return undefined;
        }

        draw(0);

        const delay = replayKey > 0 ? PEN.replayDelay : PEN.delay;

        let frame = 0;
        let start = 0;

        const tick = (now) => {
            if (!start) start = now;

            const u = clamp(
                ((now - start) / 1000 - delay) / PEN.duration,
                0,
                1
            );

            draw(progressAt(u) * total);

            if (u < 1) {
                frame = requestAnimationFrame(tick);
            }
        };

        frame = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(frame);
    }, [replayKey]);

    return (
        <svg
            ref={svgRef}
            className="intro-pen-svg"
            viewBox={SIGNATURE.viewBox}
            strokeWidth={SIGNATURE.strokeWidth * PEN.widthBoost}
            aria-hidden="true"
            focusable="false"
        >
            {SIGNATURE.paths.map((d, index) => (
                <path key={index} d={d} />
            ))}
        </svg>
    );
}

/* ============================================
   INTRODUCTION
============================================ */

export default function Intro({ introRef }) {
    const localRef = useRef(null);

    const [signatureKey, setSignatureKey] = useState(0);
    const [imageFailed, setImageFailed] = useState(false);

    /* ==========================================
       MOUSE FOLLOWING SPOTLIGHT
    ========================================== */

    useEffect(() => {
        const intro = localRef.current;

        if (!intro) return undefined;

        const finePointer = window.matchMedia(
            "(hover: hover) and (pointer: fine)"
        );

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        if (!finePointer.matches || reducedMotion.matches) {
            return undefined;
        }

        let frame = 0;
        let mouseX = 0;
        let mouseY = 0;

        const updateSpotlight = () => {
            frame = 0;

            const rect = intro.getBoundingClientRect();

            intro.style.setProperty(
                "--intro-mouse-x",
                String(mouseX - rect.left) + "px"
            );

            intro.style.setProperty(
                "--intro-mouse-y",
                String(mouseY - rect.top) + "px"
            );
        };

        const handlePointerMove = (event) => {
            if (
                event.pointerType &&
                event.pointerType !== "mouse"
            ) {
                return;
            }

            mouseX = event.clientX;
            mouseY = event.clientY;

            intro.classList.add("intro-spotlight-active");

            if (!frame) {
                frame = requestAnimationFrame(updateSpotlight);
            }
        };

        const handlePointerLeave = () => {
            intro.classList.remove("intro-spotlight-active");
        };

        intro.addEventListener(
            "pointermove",
            handlePointerMove,
            { passive: true }
        );

        intro.addEventListener(
            "pointerleave",
            handlePointerLeave
        );

        window.addEventListener("blur", handlePointerLeave);

        return () => {
            if (frame) {
                cancelAnimationFrame(frame);
            }

            intro.removeEventListener(
                "pointermove",
                handlePointerMove
            );

            intro.removeEventListener(
                "pointerleave",
                handlePointerLeave
            );

            window.removeEventListener("blur", handlePointerLeave);
        };
    }, []);

    /* ==========================================
       REPLAY SIGNATURE
    ========================================== */

    const replaySignature = () => {
        setSignatureKey((value) => value + 1);
    };

    /* ==========================================
       RENDER
    ========================================== */

    return (
        <section
            ref={(node) => {
                localRef.current = node;

                if (typeof introRef === "function") {
                    introRef(node);
                } else if (introRef) {
                    introRef.current = node;
                }
            }}
            id="intro"
            className="intro-screen"
            aria-label="Varun Hosapet introduction"
        >
            <div className="intro-content">

                {/* PROFILE PHOTOGRAPH */}

                <div className="intro-avatar">
                    {!imageFailed && (
                        <img
                            src={CONFIG.portrait}
                            alt="Portrait of Varun Hosapet"
                            draggable={false}
                            onError={() => setImageFailed(true)}
                        />
                    )}
                </div>

                {/* PEN-DRAWN SIGNATURE */}

                <h1 className="intro-signature">
                    <span className="intro-sr-only">
                        {CONFIG.name}
                    </span>

                    <button
                        type="button"
                        className="intro-pen-button"
                        onClick={replaySignature}
                        title="Click to replay"
                        aria-label="Replay Varun Hosapet signature animation"
                    >
                        <PenSignature replayKey={signatureKey} />
                    </button>
                </h1>

                {/* TAGLINE */}

                <p className="intro-tagline">
                    I am <span>what I am</span>
                </p>

            </div>

            {/* SCROLL HINT */}

            <a
                href="#about"
                className="intro-scroll-hint"
            >
                <span>SCROLL TO EXPLORE</span>

                <span
                    className="intro-scroll-arrow"
                    aria-hidden="true"
                >
                    ↓
                </span>
            </a>
        </section>
    );
}