
import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function PlanetBackground() {
    const containerRef = useRef(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            45,
            1,
            0.1,
            100
        );

        camera.position.set(0, 0, 5.5);

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 2)
        );

        renderer.setClearColor(0x000000, 0);
        container.appendChild(renderer.domElement);

        /* LIGHTING */

        scene.add(new THREE.AmbientLight(0xffffff, 1.1));

        const keyLight = new THREE.DirectionalLight(
            0xffffff,
            2
        );

        keyLight.position.set(5, 4, 5);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(
            0x729acb,
            1.2
        );

        rimLight.position.set(-5, -3, -5);
        scene.add(rimLight);

        /* PLANET */

        const textureLoader = new THREE.TextureLoader();

        const moonTexture = textureLoader.load(
            "https://cdn.21st.dev/assets/mirror/fc/fcb0f1f5548e6e18d40063dd55c6aacd3daedf2407b181dab85b61e22bf9fe57.jpg"
        );

        const planet = new THREE.Mesh(
            new THREE.SphereGeometry(1, 64, 64),
            new THREE.MeshStandardMaterial({
                map: moonTexture,
                bumpMap: moonTexture,
                bumpScale: 0.025,
                roughness: 0.85,
                metalness: 0.1
            })
        );

        const world = new THREE.Group();
        world.add(planet);
        scene.add(world);

        /* PARTICLE RING */

        const particleCount = 12000;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const radius = 1.35 + Math.random() * 0.8;

            positions[i * 3] = Math.cos(angle) * radius;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 0.16;
            positions[i * 3 + 2] = Math.sin(angle) * radius;

            const shade = 0.5 + Math.random() * 0.5;

            colors[i * 3] = shade * 0.65;
            colors[i * 3 + 1] = shade * 0.72;
            colors[i * 3 + 2] = shade;
        }

        const ringGeometry = new THREE.BufferGeometry();

        ringGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(positions, 3)
        );

        ringGeometry.setAttribute(
            "color",
            new THREE.BufferAttribute(colors, 3)
        );

        const ringMaterial = new THREE.PointsMaterial({
            size: 0.018,
            vertexColors: true,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const ring = new THREE.Points(
            ringGeometry,
            ringMaterial
        );

        ring.rotation.x = Math.PI / 2.8;
        world.add(ring);

        /* ASTEROIDS */

        const asteroidCount = 65;

        const asteroidGeometry = new THREE.DodecahedronGeometry(
            1,
            0
        );

        const asteroidMaterial = new THREE.MeshStandardMaterial({
            color: 0xb6a99a,
            roughness: 0.9,
            metalness: 0.15
        });

        const asteroids = new THREE.InstancedMesh(
            asteroidGeometry,
            asteroidMaterial,
            asteroidCount
        );

        const dummy = new THREE.Object3D();
        const asteroidData = [];

        for (let i = 0; i < asteroidCount; i++) {
            asteroidData.push({
                angle: Math.random() * Math.PI * 2,
                radius: 1.65 + Math.random() * 0.85,
                speed: (0.04 + Math.random() * 0.08) *
                    (Math.random() > 0.5 ? 1 : -1),
                size: 0.015 + Math.random() * 0.045,
                y: (Math.random() - 0.5) * 0.3,
                rotation: Math.random() * Math.PI
            });
        }

        world.add(asteroids);

        /* RESIZE */

        const resize = () => {
            const width = container.clientWidth;
            const height = container.clientHeight;

            if (!width || !height) return;

            renderer.setSize(width, height);

            camera.aspect = width / height;
            camera.updateProjectionMatrix();
        };

        const observer = new ResizeObserver(resize);
        observer.observe(container);
        resize();

        /* ANIMATION */

        const clock = new THREE.Clock();
        let animationId;

        const animate = () => {
            animationId = requestAnimationFrame(animate);

            const delta = clock.getDelta();

            planet.rotation.y += delta * 0.055;
            ring.rotation.y += delta * 0.025;

            asteroidData.forEach((a, i) => {
                a.angle += a.speed * delta;

                const x = Math.cos(a.angle) * a.radius;
                const z = Math.sin(a.angle) * a.radius;

                dummy.position.set(x, a.y, z);

                dummy.rotation.set(
                    a.rotation,
                    a.angle,
                    a.rotation * 0.5
                );

                dummy.scale.setScalar(a.size);
                dummy.updateMatrix();

                asteroids.setMatrixAt(i, dummy.matrix);
            });

            asteroids.instanceMatrix.needsUpdate = true;

            world.rotation.x = Math.PI / 7;
            world.rotation.y += delta * 0.012;

            renderer.render(scene, camera);
        };

        animate();

        /* CLEANUP */

        return () => {
            cancelAnimationFrame(animationId);
            observer.disconnect();

            ringGeometry.dispose();
            ringMaterial.dispose();
            asteroidGeometry.dispose();
            asteroidMaterial.dispose();
            planet.geometry.dispose();
            planet.material.dispose();
            moonTexture.dispose();

            renderer.dispose();

            if (renderer.domElement.parentNode === container) {
                container.removeChild(renderer.domElement);
            }
        };
    }, []);

    return <div className="planet-background" ref={containerRef} />;
}
