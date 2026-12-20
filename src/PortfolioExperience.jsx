import { useEffect } from "react";
import "./PortfolioExperience.css";

/* ============================================
   CONFIGURATION
============================================ */

const CONFIG = {
    tiltX: 22,
    tiltY: 10,
    tiltShift: 4,
    hoverScale: 0.86,
    ease: 0.12,
    followEase: 0.3,
};

/* ============================================
   PROJECT SELECTORS
============================================ */

const GRID = ".vw-project-grid, .projects-list";

const CARD = ".vw-project-card, .project";

const VISUAL = ".vw-project-image, .project-visual";

const clamp = (value, min, max) =>
    Math.max(min, Math.min(max, value));

const KEYS = ["rx", "ry", "s", "sx", "tx"];

const restState = () => ({
    rx: 0,
    ry: 0,
    s: 1,
    sx: 0,
    tx: 0,
});

/* ============================================
   ORIGINAL PAGE POSITION
============================================ */

function pageBox(element) {
    let x = 0;
    let y = 0;
    let node = element;

    while (node) {
        x += node.offsetLeft;
        y += node.offsetTop;

        const parent = node.offsetParent;

        if (parent) {
            x += parent.clientLeft;
            y += parent.clientTop;
        }

        node = parent;
    }

    return {
        x,
        y,
        w: element.offsetWidth,
        h: element.offsetHeight,
    };
}

/* ============================================
   PROJECT URL
============================================ */

function labelFor(card) {
    if (card.dataset.peUrl) {
        return card.dataset.peUrl;
    }

    const link =
        card.querySelector(".vw-project-links a[href]") ||
        card.querySelector(".project-footer a[href]") ||
        card.querySelector("a[href]");

    if (!link) return "PROJECT PREVIEW";

    try {
        const url = new URL(
            link.href,
            window.location.href
        );

        return url.origin === window.location.origin
            ? url.pathname
            : url.origin;
    } catch {
        return "VIEW PROJECT";
    }
}

/* ============================================
   GLOBAL MOUSE SPOTLIGHT

   Independent of project hover effects.
============================================ */

function useGlobalSpotlight() {
    useEffect(() => {
        const portfolio = document.querySelector(
            ".portfolio-stage"
        );

        if (!portfolio) return undefined;

        const pointerMedia = window.matchMedia(
            "(hover: hover) and (pointer: fine)"
        );

        const motionMedia = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        if (
            !pointerMedia.matches ||
            motionMedia.matches
        ) {
            return undefined;
        }

        let frame = 0;
        let pointerX = 0;
        let pointerY = 0;

        const update = () => {
            frame = 0;

            portfolio.style.setProperty(
                "--spotlight-x",
                `${pointerX}px`
            );

            portfolio.style.setProperty(
                "--spotlight-y",
                `${pointerY}px`
            );
        };

        const onMove = (event) => {
            if (
                event.pointerType &&
                event.pointerType !== "mouse"
            ) {
                return;
            }

            pointerX = event.clientX;
            pointerY = event.clientY;

            portfolio.classList.add(
                "pe-spotlight-active"
            );

            if (!frame) {
                frame = requestAnimationFrame(update);
            }
        };

        const onLeave = () => {
            portfolio.classList.remove(
                "pe-spotlight-active"
            );
        };

        portfolio.addEventListener(
            "pointermove",
            onMove,
            { passive: true }
        );

        portfolio.addEventListener(
            "pointerleave",
            onLeave
        );

        window.addEventListener(
            "blur",
            onLeave
        );

        return () => {
            if (frame) cancelAnimationFrame(frame);

            portfolio.removeEventListener(
                "pointermove",
                onMove
            );

            portfolio.removeEventListener(
                "pointerleave",
                onLeave
            );

            window.removeEventListener(
                "blur",
                onLeave
            );

            portfolio.classList.remove(
                "pe-spotlight-active"
            );
        };
    }, []);
}

/* ============================================
   ORIGINAL PROJECT HOVER ENGINE
============================================ */

function useProjectHoverEffects() {
    useEffect(() => {
        const fine = window.matchMedia(
            "(hover: hover) and (pointer: fine)"
        );

        const reduce = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        if (!fine.matches || reduce.matches) {
            return undefined;
        }

        const items = new Map();

        let active = null;
        let raf = 0;
        let syncRaf = 0;
        let dirty = true;
        let last = null;
        let dead = false;

        /* ========================================
           CREATE EFFECT ELEMENTS
        ======================================== */

        const makeFx = (className) => {
            const element = document.createElement("span");

            element.className = className;

            element.setAttribute(
                "aria-hidden",
                "true"
            );

            element.setAttribute(
                "data-pe",
                "1"
            );

            return element;
        };

        const ensureRelative = (element) => {
            if (
                getComputedStyle(element).position ===
                "static"
            ) {
                element.style.position = "relative";
            }
        };

        const resolveHost = (card) => {
            const visual = card.querySelector(VISUAL);

            if (!visual) return null;

            return visual.matches(
                "img, video, canvas, picture"
            )
                ? visual.parentElement
                : visual;
        };

        /* ========================================
           DECORATE CARDS
        ======================================== */

        const decorate = (card) => {
            if (items.has(card)) return;

            const host = resolveHost(card);

            if (!host) return;

            ensureRelative(card);
            ensureRelative(host);

            const scan = makeFx("pe-scan");
            const glow = makeFx("pe-card-glow");
            const tip = makeFx("pe-url-tip");

            tip.textContent = labelFor(card);

            host.appendChild(scan);
            card.appendChild(glow);
            card.appendChild(tip);

            items.set(card, {
                card,
                host,
                scan,
                glow,
                tip,

                box: null,
                vbox: null,

                cur: restState(),
                tgt: restState(),

                settled: true,
                snap: false,
            });
        };

        /* ========================================
           SYNC DYNAMIC PROJECT CARDS
        ======================================== */

        const sync = () => {
            syncRaf = 0;

            if (dead) return;

            items.forEach((item, card) => {
                if (!card.isConnected) {
                    item.scan.remove();
                    item.glow.remove();
                    item.tip.remove();

                    items.delete(card);

                    if (active === item) {
                        active = null;
                    }
                }
            });

            document
                .querySelectorAll(GRID)
                .forEach((grid) => {
                    grid.querySelectorAll(CARD).forEach((card) => {
                        const item = items.get(card);

                        if (!item) {
                            decorate(card);
                            return;
                        }

                        if (
                            !item.host.isConnected ||
                            !item.host.contains(item.scan)
                        ) {
                            const host = resolveHost(card);

                            if (host) {
                                item.host = host;

                                ensureRelative(host);

                                host.appendChild(item.scan);
                            }
                        }

                        if (!card.contains(item.glow)) {
                            card.appendChild(item.glow);
                        }

                        if (!card.contains(item.tip)) {
                            card.appendChild(item.tip);
                        }

                        item.tip.textContent = labelFor(card);
                    });
                });

            dirty = true;
        };

        const queueSync = () => {
            if (!syncRaf && !dead) {
                syncRaf = requestAnimationFrame(sync);
            }
        };

        /* ========================================
           ANIMATION LOOP
        ======================================== */

        const tick = () => {
            raf = 0;

            if (dead) return;

            let moving = false;

            items.forEach((item) => {
                if (item.settled) return;

                const { cur, tgt } = item;

                let still = true;

                KEYS.forEach((key) => {
                    const ease =
                        key === "sx" || key === "tx"
                            ? CONFIG.followEase
                            : CONFIG.ease;

                    const difference =
                        tgt[key] - cur[key];

                    if (Math.abs(difference) > 0.001) {
                        cur[key] += difference * ease;
                        still = false;
                    } else {
                        cur[key] = tgt[key];
                    }
                });

                item.card.style.transform = `
          perspective(1100px)
          rotateX(${cur.rx.toFixed(3)}deg)
          rotateY(${cur.ry.toFixed(3)}deg)
          scale(${cur.s.toFixed(4)})
        `;

                item.scan.style.left =
                    `${cur.sx.toFixed(2)}px`;

                item.tip.style.left =
                    `${cur.tx.toFixed(2)}px`;

                if (still) {
                    item.settled = true;

                    if (
                        item !== active &&
                        cur.s === 1 &&
                        cur.rx === 0 &&
                        cur.ry === 0
                    ) {
                        item.card.style.transform = "";
                        item.card.style.willChange = "";
                    }
                } else {
                    moving = true;
                }
            });

            if (moving) {
                raf = requestAnimationFrame(tick);
            }
        };

        const schedule = () => {
            if (!raf && !dead) {
                raf = requestAnimationFrame(tick);
            }
        };

        /* ========================================
           CARD POSITION
        ======================================== */

        const measure = (item) => {
            item.box = pageBox(item.card);
            item.vbox = pageBox(item.host);
        };

        /* ========================================
           ACTIVATE CARD
        ======================================== */

        const activate = (item) => {
            measure(item);

            item.card.classList.add(
                "pe-card-active"
            );

            item.card.style.willChange =
                "transform";

            item.snap = true;
        };

        /* ========================================
           DEACTIVATE CARD
        ======================================== */

        const deactivate = (item) => {
            item.card.classList.remove(
                "pe-card-active"
            );

            Object.assign(item.tgt, {
                rx: 0,
                ry: 0,
                s: 1,
            });

            item.settled = false;

            schedule();
        };

        /* ========================================
           POINTER FOLLOW
        ======================================== */

        const aim = (item, px, py) => {
            const {
                box,
                vbox,
                cur,
                tgt,
            } = item;

            const nx = clamp(
                (px - box.x) /
                Math.max(box.w, 1) -
                0.5,
                -0.5,
                0.5
            );

            const ny = clamp(
                (py - box.y) /
                Math.max(box.h, 1) -
                0.5,
                -0.5,
                0.5
            );

            tgt.rx =
                CONFIG.tiltX -
                ny * CONFIG.tiltShift;

            tgt.ry =
                nx * CONFIG.tiltY;

            tgt.s = CONFIG.hoverScale;

            const scale = cur.s || 1;

            const localX =
                (px - box.x - box.w / 2) /
                scale +
                box.w / 2;

            tgt.tx = clamp(
                localX,
                Math.min(70, box.w / 2),
                Math.max(
                    box.w / 2,
                    box.w - 70
                )
            );

            tgt.sx = clamp(
                localX - (vbox.x - box.x),
                0,
                vbox.w
            );

            if (item.snap) {
                cur.sx = tgt.sx;
                cur.tx = tgt.tx;

                item.snap = false;
            }

            item.settled = false;

            schedule();
        };

        /* ========================================
           HIT TESTING
        ======================================== */

        const update = (clientX, clientY) => {
            last = {
                x: clientX,
                y: clientY,
            };

            if (dirty) {
                items.forEach(measure);
                dirty = false;
            }

            const px = clientX + window.scrollX;
            const py = clientY + window.scrollY;

            let hit = null;

            const under = document.elementFromPoint(
                clientX,
                clientY
            );

            if (!under || under.closest(GRID)) {
                for (const item of items.values()) {
                    const box = item.box;

                    if (
                        box &&
                        px >= box.x &&
                        px <= box.x + box.w &&
                        py >= box.y &&
                        py <= box.y + box.h
                    ) {
                        hit = item;
                        break;
                    }
                }
            }

            if (hit !== active) {
                if (active) deactivate(active);

                if (hit) activate(hit);

                active = hit;
            }

            if (hit) {
                aim(hit, px, py);
            }
        };

        /* ========================================
           CLEAR ACTIVE CARD
        ======================================== */

        const clearActive = () => {
            last = null;

            if (active) {
                deactivate(active);
                active = null;
            }
        };

        /* ========================================
           EVENTS
        ======================================== */

        const onMove = (event) => {
            if (
                event.pointerType &&
                event.pointerType !== "mouse"
            ) {
                return;
            }

            update(event.clientX, event.clientY);
        };

        const onScroll = () => {
            dirty = true;

            if (last) {
                update(last.x, last.y);
            }
        };

        const markDirty = () => {
            dirty = true;
        };

        window.addEventListener(
            "pointermove",
            onMove,
            { passive: true }
        );

        window.addEventListener(
            "scroll",
            onScroll,
            { passive: true }
        );

        window.addEventListener(
            "resize",
            markDirty
        );

        window.addEventListener(
            "load",
            markDirty
        );

        window.addEventListener(
            "blur",
            clearActive
        );

        document.documentElement.addEventListener(
            "mouseleave",
            clearActive
        );

        /* ========================================
           DYNAMIC CONTENT
        ======================================== */

        const mutation = new MutationObserver(
            (records) => {
                const relevant = records.some((record) =>
                    [
                        ...record.addedNodes,
                        ...record.removedNodes,
                    ].some(
                        (node) =>
                            node.nodeType === 1 &&
                            !node.hasAttribute("data-pe")
                    )
                );

                if (relevant) {
                    queueSync();
                }
            }
        );

        mutation.observe(document.body, {
            childList: true,
            subtree: true,
        });

        let resizeObserver = null;

        if (typeof ResizeObserver !== "undefined") {
            resizeObserver = new ResizeObserver(
                markDirty
            );

            resizeObserver.observe(document.body);
        }

        sync();

        /* ========================================
           CLEANUP
        ======================================== */

        return () => {
            dead = true;

            if (raf) cancelAnimationFrame(raf);

            if (syncRaf) cancelAnimationFrame(syncRaf);

            window.removeEventListener(
                "pointermove",
                onMove
            );

            window.removeEventListener(
                "scroll",
                onScroll
            );

            window.removeEventListener(
                "resize",
                markDirty
            );

            window.removeEventListener(
                "load",
                markDirty
            );

            window.removeEventListener(
                "blur",
                clearActive
            );

            document.documentElement.removeEventListener(
                "mouseleave",
                clearActive
            );

            mutation.disconnect();

            if (resizeObserver) {
                resizeObserver.disconnect();
            }

            items.forEach((item) => {
                item.card.classList.remove(
                    "pe-card-active"
                );

                item.card.style.transform = "";
                item.card.style.willChange = "";

                item.scan.remove();
                item.glow.remove();
                item.tip.remove();
            });

            items.clear();
        };
    }, []);
}

/* ============================================
   MAIN COMPONENT

   BOTH EFFECTS RUN TOGETHER
============================================ */

export default function PortfolioExperience() {
    useGlobalSpotlight();
    useProjectHoverEffects();

    return null;
}