import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Bracelet3DConfig } from '../../types';
import { buildBraceletGroup, disposeObject3D } from './braceletBuilder';

interface Bracelet3DCanvasProps {
  config: Bracelet3DConfig;
  className?: string;
  autoRotate?: boolean;
  enableZoom?: boolean;
  cameraDistance?: number;
  backgroundHex?: string | null;
}

export const Bracelet3DCanvas: React.FC<Bracelet3DCanvasProps> = ({
  config,
  className = 'w-full h-full',
  autoRotate = true,
  enableZoom = false,
  cameraDistance = 4.3,
  backgroundHex = null,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const braceletHolderRef = useRef<THREE.Group | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;

    const scene = new THREE.Scene();
    if (backgroundHex) {
      scene.background = new THREE.Color(backgroundHex);
    }

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 1.35, cameraDistance);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: !backgroundHex,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio IBL environment for glossy metal & pearl reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    // Soft studio lighting rig
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff6ed, 1.8);
    keyLight.position.set(3.2, 4.8, 3.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 512;
    keyLight.shadow.mapSize.height = 512;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf6d5db, 1.1);
    rimLight.position.set(-3.5, 2.2, -2.5);
    scene.add(rimLight);

    // Soft floor contact plane
    const shadowFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 8),
      new THREE.ShadowMaterial({ opacity: 0.12 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -1.15;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    const holder = new THREE.Group();
    braceletHolderRef.current = holder;
    scene.add(holder);

    const bracelet = buildBraceletGroup(config);
    holder.add(bracelet);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = enableZoom;
    controls.minDistance = 2.8;
    controls.maxDistance = 6.5;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.8;
    controlsRef.current = controls;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (braceletHolderRef.current) {
        braceletHolderRef.current.position.y = Math.sin(t * 1.4) * 0.055;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      disposeObject3D(holder);
      shadowFloor.geometry.dispose();
      shadowFloor.material.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      braceletHolderRef.current = null;
      controlsRef.current = null;
    };
  }, [backgroundHex, cameraDistance, enableZoom]);

  // Swap bracelet geometry dynamically without recreating WebGL context
  useEffect(() => {
    const holder = braceletHolderRef.current;
    if (!holder) return;
    while (holder.children.length > 0) {
      const old = holder.children[0];
      holder.remove(old);
      disposeObject3D(old);
    }
    holder.add(buildBraceletGroup(config));
  }, [config.style, config.metal, config.stone, config.charm]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  return (
    <div
      ref={containerRef}
      className={`${className} cursor-grab active:cursor-grabbing select-none`}
      aria-label="Preview 3D Gelang Interaktif"
    />
  );
};
