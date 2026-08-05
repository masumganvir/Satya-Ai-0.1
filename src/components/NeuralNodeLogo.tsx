import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function NeuralNodeLogo({ size = 32 }: { size?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(size, size);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    const geometry = new THREE.IcosahedronGeometry(1.2, 1);
    const material = new THREE.MeshPhongMaterial({
      color: 0x00f2ff,
      wireframe: true,
      transparent: true,
      opacity: 0.8,
      emissive: 0x00f2ff,
      emissiveIntensity: 0.5,
    });
    const neuralNode = new THREE.Mesh(geometry, material);
    scene.add(neuralNode);

    const coreGeo = new THREE.SphereGeometry(0.35, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x00f2ff });
    const core = new THREE.Mesh(coreGeo, coreMat);
    neuralNode.add(core);

    const light = new THREE.PointLight(0x00f2ff, 2, 100);
    light.position.set(5, 5, 5);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0x404040));

    camera.position.z = 3.5;

    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      neuralNode.rotation.x += 0.005;
      neuralNode.rotation.y += 0.01;
      const time = Date.now() * 0.002;
      core.scale.setScalar(1 + Math.sin(time) * 0.2);
      material.opacity = 0.5 + Math.sin(time) * 0.3;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      geometry.dispose();
      material.dispose();
    };
  }, [size]);

  return (
    <div
      ref={containerRef}
      style={{ width: size, height: size }}
      className="shrink-0"
    />
  );
}
