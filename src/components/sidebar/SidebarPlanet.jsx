import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import './SidebarPlanet.css';

const MOON_URL =
    'https://cdn.21st.dev/assets/mirror/fc/fcb0f1f5548e6e18d40063dd55c6aacd3daedf2407b181dab85b61e22bf9fe57.jpg';

const MOON_RADIUS = 1.25;
const PARTICLE_COUNT = 18000;
const ROCK_COUNT = 55;

export default function SidebarPlanet() {
    const mountRef = useRef(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const container = mountRef.current;
        if (!container) return;

        let renderer;
        let controls;
        let frame = 0;

        let disposed = false;
        let visible = true;

        const resources = new Set();

        const track = resource => {
            resources.add(resource);
            return resource;
        };

        /* SCENE */

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            42,
            1,
            0.1,
            100
        );

        camera.position.set(0, 1.2, 5.8);

        /* RENDERER */

        try {
            renderer = new THREE.WebGLRenderer({
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance'
            });

            renderer.setPixelRatio(
                Math.min(window.devicePixelRatio || 1, 1.8)
            );

            renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.setClearColor(0x000000, 0);

            container.appendChild(renderer.domElement);
        } catch {
            setError('3D graphics are unavailable.');
            return;
        }

        const canvas = renderer.domElement;

        /* INTERACTIVE CONTROLS */

        controls = new OrbitControls(camera, canvas);

        controls.enableDamping = true;
        controls.dampingFactor = 0.055;

        controls.enableZoom = false;
        controls.enablePan = false;

        controls.rotateSpeed = 0.55;

        controls.minPolarAngle = Math.PI * 0.2;
        controls.maxPolarAngle = Math.PI * 0.8;

        controls.target.set(0, 0, 0);
        controls.update();

        /* WORLD */

        const world = new THREE.Group();

        world.rotation.x = Math.PI / 8;

        scene.add(world);

        /* LIGHTING */

        scene.add(
            new THREE.AmbientLight(0xffffff, 0.45)
        );

        const keyLight = new THREE.DirectionalLight(
            0xffffff,
            2.3
        );

        keyLight.position.set(5, 4, 6);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(
            0x739cdb,
            1.2
        );

        rimLight.position.set(-5, -3, -4);
        scene.add(rimLight);

        /* REALISTIC MOON */

        const moonGeometry = track(
            new THREE.SphereGeometry(
                MOON_RADIUS,
                96,
                96
            )
        );

        const moonMaterial = track(
            new THREE.MeshStandardMaterial({
                color: 0xc7c9cd,
                roughness: 0.88,
                metalness: 0.04
            })
        );

        const moon = new THREE.Mesh(
            moonGeometry,
            moonMaterial
        );

        world.add(moon);

        /* MOON TEXTURE */

        const textureLoader = new THREE.TextureLoader();

        const moonTexture = track(
            textureLoader.load(
                MOON_URL,

                texture => {
                    if (disposed) return;

                    texture.colorSpace = THREE.SRGBColorSpace;

                    moonMaterial.map = texture;
                    moonMaterial.bumpMap = texture;
                    moonMaterial.bumpScale = 0.025;
                    moonMaterial.needsUpdate = true;
                },

                undefined,

                () => {
                    // Keep the shaded moon if texture loading fails.
                }
            )
        );

        /* FINE PARTICLE RING */

        const positions = new Float32Array(
            PARTICLE_COUNT * 3
        );

        const colors = new Float32Array(
            PARTICLE_COUNT * 3
        );

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const angle = Math.random() * Math.PI * 2;

            const radial = Math.pow(
                Math.random(),
                1.5
            );

            const radius =
                1.48 + radial * 1.65;

            const thickness =
                0.12 + (1 - radial) * 0.12;

            const ySpread =
                (
                    Math.random() +
                    Math.random() +
                    Math.random() -
                    1.5
                ) * thickness;

            const index = i * 3;

            positions[index] =
                Math.cos(angle) * radius;

            positions[index + 1] = ySpread;

            positions[index + 2] =
                Math.sin(angle) * radius;

            const brightness =
                0.4 + Math.random() * 0.6;

            const palette = Math.random();

            if (palette < 0.8) {
                colors[index] = 0.25 * brightness;
                colors[index + 1] = 0.4 * brightness;
                colors[index + 2] = 0.57 * brightness;
            } else if (palette < 0.94) {
                colors[index] = 0.1 * brightness;
                colors[index + 1] = 0.6 * brightness;
                colors[index + 2] = 0.85 * brightness;
            } else {
                colors[index] = 0.56 * brightness;
                colors[index + 1] = 0.34 * brightness;
                colors[index + 2] = 0.75 * brightness;
            }
        }

        const particleGeometry = track(
            new THREE.BufferGeometry()
        );

        particleGeometry.setAttribute(
            'position',
            new THREE.BufferAttribute(positions, 3)
        );

        particleGeometry.setAttribute(
            'color',
            new THREE.BufferAttribute(colors, 3)
        );

        const particleMaterial = track(
            new THREE.PointsMaterial({
                size: 0.009,
                vertexColors: true,
                transparent: true,
                opacity: 0.82,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            })
        );

        const particles = new THREE.Points(
            particleGeometry,
            particleMaterial
        );

        particles.rotation.x = -Math.PI / 2.8;

        world.add(particles);

        /* SMALL POLYGONAL ROCKS */

        const rockGeometry = track(
            new THREE.DodecahedronGeometry(1, 0)
        );

        const rockMaterial = track(
            new THREE.MeshStandardMaterial({
                color: 0xa9abb0,
                roughness: 0.82,
                metalness: 0.08,
                flatShading: true
            })
        );

        const rockGroup = new THREE.Group();

        world.add(rockGroup);

        const rocks = [];

        for (let i = 0; i < ROCK_COUNT; i++) {
            const rock = new THREE.Mesh(
                rockGeometry,
                rockMaterial
            );

            const size =
                0.025 +
                Math.pow(Math.random(), 3) * 0.12;

            const angle =
                Math.random() * Math.PI * 2;

            const radius =
                1.85 + Math.random() * 1.6;

            const speed =
                (0.035 + Math.random() * 0.06) *
                (Math.random() > 0.5 ? 1 : -1);

            rock.scale.setScalar(size);

            rockGroup.add(rock);

            rocks.push({
                mesh: rock,
                angle,
                radius,
                speed,
                phase: Math.random() * Math.PI * 2,
                tilt: (Math.random() - 0.5) * 0.5
            });
        }

        /* ROCK ANIMATION */

        const updateRocks = (delta, elapsed) => {
            rocks.forEach(rock => {
                rock.angle += rock.speed * delta;

                rock.mesh.position.set(
                    Math.cos(rock.angle) * rock.radius,

                    Math.sin(
                        elapsed * 0.3 + rock.phase
                    ) * rock.tilt,

                    Math.sin(rock.angle) * rock.radius
                );

                rock.mesh.rotation.x += delta * 0.18;
                rock.mesh.rotation.y += delta * 0.22;
            });
        };

        /* RESPONSIVE CANVAS */

        const resize = () => {
            if (disposed) return;

            const width = container.clientWidth;
            const height = container.clientHeight;

            if (!width || !height) return;

            camera.aspect = width / height;
            camera.updateProjectionMatrix();

            renderer.setSize(width, height, false);
        };

        const resizeObserver = new ResizeObserver(resize);

        resizeObserver.observe(container);

        resize();

        /* VISIBILITY */

        const visibilityObserver =
            new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting;
            });

        visibilityObserver.observe(container);

        const motionQuery = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        );

        /* ANIMATION */

        const clock = new THREE.Clock();

        let elapsed = 0;

        const animate = () => {
            if (disposed) return;

            frame = requestAnimationFrame(animate);

            const delta = Math.min(
                clock.getDelta(),
                0.05
            );

            if (!visible || document.hidden) return;

            if (!motionQuery.matches) {
                elapsed += delta;

                moon.rotation.y += delta * 0.05;
                particles.rotation.y += delta * 0.02;

                updateRocks(delta, elapsed);
            }

            controls.update();

            renderer.render(scene, camera);
        };

        frame = requestAnimationFrame(animate);

        /* CLEANUP */

        return () => {
            disposed = true;

            cancelAnimationFrame(frame);

            resizeObserver.disconnect();
            visibilityObserver.disconnect();

            controls.dispose();

            resources.forEach(resource => {
                resource.dispose?.();
            });

            renderer.dispose();
            renderer.forceContextLoss();

            if (container.contains(canvas)) {
                container.removeChild(canvas);
            }
        };
    }, []);

    return (
        <div className="sidebar-planet-shell">
            <div
                ref={mountRef}
                className="sidebar-planet"
                role="img"
                aria-label="Interactive realistic moon with fine lunar particles and small orbiting polygonal rocks"
            />

            {error && (
                <p className="planet-error" role="status">
                    {error}
                </p>
            )}
        </div>
    );
}