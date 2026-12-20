import { useEffect, useRef } from 'react';

import './HeroOrbit.css';

const CDN =
  'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/';

const TECH = [
  ['HTML5', 'html5/html5-original.svg'],
  ['CSS3', 'css3/css3-original.svg'],
  ['JavaScript', 'javascript/javascript-original.svg'],
  ['React', 'react/react-original.svg'],
  ['Java', 'java/java-original.svg'],
  ['Node.js', 'nodejs/nodejs-original.svg'],
  ['MySQL', 'mysql/mysql-original.svg'],
  ['PostgreSQL', 'postgresql/postgresql-original.svg'],
  ['Python', 'python/python-original.svg'],
  ['Git', 'git/git-original.svg'],
  ['MongoDB', 'mongodb/mongodb-original.svg'],
  ['Tailwind CSS', 'tailwindcss/tailwindcss-original.svg'],
  ['Bootstrap', 'bootstrap/bootstrap-original.svg'],
  ['Figma', 'figma/figma-original.svg'],
  ['VS Code', 'vscode/vscode-original.svg']
];

const RINGS = [
  {
    count: 8,
    radius: 0.34,
    speed: 0.00018,
    direction: 1,
    offset: 0.15
  },
  {
    count: 11,
    radius: 0.64,
    speed: 0.00013,
    direction: -1,
    offset: 0.4
  },
  {
    count: 15,
    radius: 0.96,
    speed: 0.00009,
    direction: 1,
    offset: 0.2
  }
];

const COUNT = RINGS.reduce(
  (total, ring) => total + ring.count,
  0
);

function Tile({ index }) {
  const [name, file] = TECH[index % TECH.length];

  return (
    <div
      className="orbit-tile"
      data-orbit-tile=""
      title={name}
      aria-hidden="true"
    >
      <img
        src={CDN + file}
        alt=""
        draggable="false"
        loading="lazy"
        onError={event => {
          event.currentTarget.hidden = true;

          const fallback =
            event.currentTarget.nextElementSibling;

          if (fallback) {
            fallback.hidden = false;
          }
        }}
      />

      <span hidden>
        {name.slice(0, 2)}
      </span>
    </div>
  );
}

export default function HeroOrbit() {
  const stageRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;

    if (!stage) return;

    const tiles = [
      ...stage.querySelectorAll('[data-orbit-tile]')
    ];

    const motionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    let reduced = motionQuery.matches;
    let visible = true;

    let frame = 0;
    let width = 0;
    let height = 0;

    let centerX = 0;
    let centerY = 0;

    let baseRadius = 0;
    let tileSize = 40;

    let elapsed = 0;
    let previous = performance.now();

    let wheelVelocity = 0;

    const started = performance.now();

    let headingBounds = null;

    const draw = now => {
      if (!width || !height) return;

      let tileIndex = 0;

      RINGS.forEach((ring, ringIndex) => {
        for (let i = 0; i < ring.count; i++) {
          const tile = tiles[tileIndex];

          if (!tile) {
            tileIndex++;
            continue;
          }

          const initialAngle =
            (i / ring.count) * Math.PI * 2 +
            ring.offset;

          const rotation =
            elapsed *
            ring.speed *
            ring.direction;

          const angle =
            initialAngle + rotation;

          const variation =
            1 +
            0.035 *
            Math.sin(
              angle * 2 + ringIndex * 1.7
            );

          const radius =
            baseRadius *
            ring.radius *
            variation;

          const x =
            centerX +
            Math.cos(angle) * radius;

          const y =
            centerY +
            Math.sin(angle) * radius * 0.94;

          tile.style.transform =
            `translate3d(` +
            `${(x - tileSize / 2).toFixed(2)}px,` +
            `${(y - tileSize / 2).toFixed(2)}px,` +
            `0)`;

          const entrance = reduced
            ? 1
            : Math.max(
              0,
              Math.min(
                1,
                (
                  now -
                  started -
                  tileIndex * 22
                ) / 750
              )
            );

          let protection = 1;

          if (headingBounds) {
            const horizontalDistance =
              x - headingBounds.right;

            const verticalOverlap =
              y > headingBounds.top - tileSize &&
              y < headingBounds.bottom + tileSize;

            if (verticalOverlap) {
              protection = Math.max(
                0.08,
                Math.min(
                  1,
                  (
                    horizontalDistance + tileSize
                  ) / (tileSize * 3)
                )
              );
            }
          }

          const depthOpacity =
            ringIndex === 0
              ? 0.88
              : ringIndex === 1
                ? 0.9
                : 0.95;

          tile.style.opacity = (
            entrance *
            protection *
            depthOpacity
          ).toFixed(3);

          tileIndex++;
        }
      });
    };

    const layout = () => {
      const rect = stage.getBoundingClientRect();

      width = rect.width;
      height = rect.height;

      if (!width || !height) return;

      const mobile = width < 580;
      const tablet = width < 800;

      centerX =
        width *
        (
          mobile
            ? 0.8
            : tablet
              ? 0.77
              : 0.79
        );

      centerY = height * 0.48;

      baseRadius = Math.min(
        width *
        (
          mobile
            ? 0.38
            : tablet
              ? 0.37
              : 0.4
        ),
        height * 0.44
      );

      tileSize = Math.max(
        26,
        Math.min(
          mobile
            ? 32
            : tablet
              ? 41
              : 48,
          width * 0.05
        )
      );

      stage.style.setProperty(
        '--orbit-size',
        `${tileSize}px`
      );

      const heroCopy =
        stage.parentElement?.querySelector(
          '.hero-copy'
        );

      if (heroCopy) {
        const bounds =
          heroCopy.getBoundingClientRect();

        headingBounds = {
          left: bounds.left - rect.left,
          right: bounds.right - rect.left,
          top: bounds.top - rect.top,
          bottom: bounds.bottom - rect.top
        };
      } else {
        headingBounds = null;
      }

      draw(performance.now());
    };

    const tick = now => {
      const dt = Math.min(
        40,
        Math.max(0, now - previous)
      );

      previous = now;

      if (
        visible &&
        !document.hidden &&
        !reduced
      ) {
        elapsed += dt * (1 + wheelVelocity);

        wheelVelocity *= Math.exp(-dt / 450);

        if (Math.abs(wheelVelocity) < 0.001)
          wheelVelocity = 0;

        draw(now);
      }

      frame = requestAnimationFrame(tick);
    };

    const onWheel = event => {
      if (reduced) return;

      const delta = Math.min(
        200,
        Math.abs(event.deltaY)
      );

      wheelVelocity = Math.min(
        3,
        wheelVelocity + delta * 0.008
      );
    };

    const resizeObserver =
      new ResizeObserver(layout);

    resizeObserver.observe(stage);

    const visibilityObserver =
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        previous = performance.now();
      });

    visibilityObserver.observe(stage);

    const onMotionChange = () => {
      reduced = motionQuery.matches;

      if (reduced) {
        elapsed = 0;
        wheelVelocity = 0;
      }

      draw(performance.now());
    };

    const hero = stage.parentElement;

    hero?.addEventListener(
      'wheel',
      onWheel,
      { passive: true }
    );

    window.addEventListener(
      'resize',
      layout
    );

    motionQuery.addEventListener(
      'change',
      onMotionChange
    );

    layout();

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);

      resizeObserver.disconnect();
      visibilityObserver.disconnect();

      hero?.removeEventListener(
        'wheel',
        onWheel
      );

      window.removeEventListener(
        'resize',
        layout
      );

      motionQuery.removeEventListener(
        'change',
        onMotionChange
      );
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="hero-orbit"
      aria-hidden="true"
    >
      {Array.from(
        { length: COUNT },
        (_, index) => (
          <Tile
            key={index}
            index={index}
          />
        )
      )}
    </div>
  );
}