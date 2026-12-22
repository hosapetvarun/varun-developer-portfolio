import { useEffect, useRef } from "react";
import "./LightModeSpotlight.css";

export default function LightModeSpotlight({ enabled }) {
    const spotlightRef = useRef(null);

    useEffect(() => {
        if (!enabled) return undefined;

        const spotlight = spotlightRef.current;

        if (!spotlight) return undefined;

        const pointerMedia = window.matchMedia(
            "(hover: hover) and (pointer: fine)"
        );

        const motionMedia = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        if (!pointerMedia.matches || motionMedia.matches) {
            return undefined;
        }

        let frame = 0;
        let mouseX = 0;
        let mouseY = 0;

        const update = () => {
            frame = 0;

            spotlight.style.setProperty(
                "--lm-spot-x",
                `${mouseX}px`
            );

            spotlight.style.setProperty(
                "--lm-spot-y",
                `${mouseY}px`
            );
        };

        const hide = () => {
            spotlight.classList.remove("lm-spotlight-visible");
        };

        const onMove = (event) => {
            if (
                event.pointerType &&
                event.pointerType !== "mouse"
            ) {
                return;
            }

            // Only illuminate the existing portfolio,
            // not the separate black introduction.
            const insidePortfolio =
                event.target instanceof Element &&
                Boolean(event.target.closest(".portfolio-stage"));

            if (!insidePortfolio) {
                hide();
                return;
            }

            mouseX = event.clientX;
            mouseY = event.clientY;

            spotlight.classList.add("lm-spotlight-visible");

            if (!frame) {
                frame = requestAnimationFrame(update);
            }
        };

        window.addEventListener("pointermove", onMove, {
            passive: true,
        });

        window.addEventListener("blur", hide);
        document.addEventListener("pointerleave", hide);

        return () => {
            if (frame) cancelAnimationFrame(frame);

            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("blur", hide);
            document.removeEventListener("pointerleave", hide);
        };
    }, [enabled]);

    if (!enabled) return null;

    return (
        <div
            ref={spotlightRef}
            className="lm-cursor-spotlight"
            aria-hidden="true"
        />
    );
}