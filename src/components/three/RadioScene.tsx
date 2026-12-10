"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, RoundedBox } from "@react-three/drei";
import { Leva, folder, useControls } from "leva";
import { useCallback, useEffect, useMemo, useRef } from "react";
import type { Group } from "three";
import { PerspectiveCamera, Quaternion, Vector3 } from "three";
import { stationDirections, type StationDirection } from "@/lib/stationMapping";

type SceneSettings = {
  size: number;
  radius: number;
  detail: number;
  color: string;
  metalness: number;
  roughness: number;
  iridescence: number;
  ior: number;
  thicknessMin: number;
  thicknessMax: number;
  clearcoat: number;
  clearcoatRoughness: number;
  anisotropy: number;
  environmentIntensity: number;
  environmentRotation: number;
  lightIntensity: number;
  cameraX: number;
  cameraY: number;
  cameraZ: number;
  fov: number;
  background: string;
  floatIntensity: number;
  floatSpeed: number;
};

const defaults: SceneSettings = {
  size: 1.7,
  radius: 0,
  detail: 10,
  color: "#1d1d1d",
  metalness: 0.96,
  roughness: 0.17,
  iridescence: 0.9,
  ior: 1.45,
  thicknessMin: 120,
  thicknessMax: 520,
  clearcoat: 0.72,
  clearcoatRoughness: 0.12,
  anisotropy: 0.25,
  environmentIntensity: 1.8,
  environmentRotation: 0.2,
  lightIntensity: 2.6,
  cameraX: 0,
  cameraY: 0.08,
  cameraZ: 5.4,
  fov: 34,
  background: "#090a0d",
  floatIntensity: 0.12,
  floatSpeed: 0.7,
};

type CubeProps = {
  settings: SceneSettings;
  onPreviewChange: (station: StationDirection) => void;
  onStationChange: (station: StationDirection) => void;
  onInteraction: () => void;
  requestedStation?: StationDirection;
};

function Cube({
  settings,
  onPreviewChange,
  onStationChange,
  onInteraction,
  requestedStation,
}: CubeProps) {
  const floatGroup = useRef<Group>(null);
  const rotationGroup = useRef<Group>(null);
  const reducedMotion = useRef(false);
  const hasInteracted = useRef(false);
  const drag = useRef<{
    active: boolean;
    released: boolean;
    lastX: number;
    lastY: number;
    velocityX: number;
    velocityY: number;
    settled: boolean;
    target: Quaternion;
    targetStation: StationDirection;
  }>({
    active: false,
    released: false,
    lastX: 0,
    lastY: 0,
    velocityX: 0,
    velocityY: 0,
    settled: true,
    target: new Quaternion(),
    targetStation: stationDirections[0] as StationDirection,
  });
  const lastPreviewId = useRef<string>(stationDirections[0].id);
  const requestedStationId = useRef<string | null>(
    requestedStation?.id ?? null,
  );
  const yAxis = useMemo(() => new Vector3(0, 1, 0), []);
  const xAxis = useMemo(() => new Vector3(1, 0, 0), []);
  const delta = useMemo(() => new Quaternion(), []);
  const worldNormal = useMemo(() => new Vector3(), []);
  const cameraNormal = useMemo(() => new Vector3(0, 0, 1), []);
  const alignment = useMemo(() => new Quaternion(), []);

  const findClosestStation = () => {
    if (!rotationGroup.current) return stationDirections[0];
    let closest: StationDirection = stationDirections[0];
    let closestDot = -Infinity;

    for (const station of stationDirections) {
      worldNormal
        .copy(station.normal)
        .applyQuaternion(rotationGroup.current.quaternion)
        .normalize();
      const dot = worldNormal.dot(cameraNormal);
      if (dot > closestDot) {
        closest = station;
        closestDot = dot;
      }
    }

    return closest;
  };

  const snapToStation = useCallback(
    (station: StationDirection) => {
      if (!rotationGroup.current) return;
      worldNormal
        .copy(station.normal)
        .applyQuaternion(rotationGroup.current.quaternion)
        .normalize();
      alignment.setFromUnitVectors(worldNormal, cameraNormal);
      drag.current.target
        .copy(alignment)
        .multiply(rotationGroup.current.quaternion)
        .normalize();
      drag.current.targetStation = station;
      drag.current.released = false;
      drag.current.settled = false;
      if (lastPreviewId.current !== station.id) {
        lastPreviewId.current = station.id;
        onPreviewChange(station);
      }
    },
    [alignment, cameraNormal, onPreviewChange, worldNormal],
  );

  const beginSnap = () => {
    snapToStation(findClosestStation());
  };

  const previewStation = (station: StationDirection) => {
    if (lastPreviewId.current === station.id) return;
    lastPreviewId.current = station.id;
    onPreviewChange(station);
  };

  useEffect(() => {
    reducedMotion.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  }, []);

  useEffect(() => {
    const group = rotationGroup.current;
    if (!group) return;

    const initialStation = stationDirections[0];
    worldNormal
      .copy(initialStation.normal)
      .applyQuaternion(group.quaternion)
      .normalize();
    alignment.setFromUnitVectors(worldNormal, cameraNormal);

    const initialRotation = alignment
      .clone()
      .multiply(group.quaternion)
      .normalize();

    group.quaternion.copy(initialRotation);
    drag.current.target.copy(initialRotation);
    drag.current.targetStation = initialStation;
    drag.current.settled = true;
    lastPreviewId.current = initialStation.id;
  }, [alignment, cameraNormal, worldNormal]);

  useEffect(() => {
    if (!requestedStation || requestedStation.id === requestedStationId.current)
      return;
    requestedStationId.current = requestedStation.id;
    drag.current.active = false;
    drag.current.released = false;
    drag.current.velocityX = 0;
    drag.current.velocityY = 0;
    snapToStation(requestedStation);
  }, [requestedStation, snapToStation]);

  useFrame(({ clock }, frameDelta) => {
    if (!floatGroup.current || !rotationGroup.current) return;

    const time = clock.getElapsedTime() * settings.floatSpeed;
    if (!reducedMotion.current) {
      floatGroup.current.position.y = Math.sin(time) * settings.floatIntensity;
      floatGroup.current.rotation.x = Math.sin(time * 0.38) * 0.035;
    }

    if (
      !reducedMotion.current &&
      !hasInteracted.current &&
      !drag.current.active &&
      !requestedStation
    ) {
      delta.setFromAxisAngle(yAxis, -frameDelta * 0.18);
      rotationGroup.current.quaternion.premultiply(delta);
      return;
    }

    if (!drag.current.active && drag.current.released) {
      const inertiaX = drag.current.velocityX * 0.0007;
      const inertiaY = drag.current.velocityY * 0.0007;
      delta.setFromAxisAngle(yAxis, inertiaX);
      rotationGroup.current.quaternion.premultiply(delta);
      delta.setFromAxisAngle(xAxis, inertiaY);
      rotationGroup.current.quaternion.premultiply(delta);
      drag.current.velocityX *= 0.92;
      drag.current.velocityY *= 0.92;

      if (
        Math.abs(drag.current.velocityX) + Math.abs(drag.current.velocityY) <
        0.08
      ) {
        beginSnap();
      } else {
        previewStation(findClosestStation());
      }
    } else if (!drag.current.active && !drag.current.released) {
      const blend = 1 - Math.exp(-frameDelta * 8);
      rotationGroup.current.quaternion.slerp(drag.current.target, blend);
      previewStation(drag.current.targetStation);

      if (
        !drag.current.settled &&
        rotationGroup.current.quaternion.angleTo(drag.current.target) < 0.001
      ) {
        rotationGroup.current.quaternion.copy(drag.current.target);
        drag.current.settled = true;
        onStationChange(drag.current.targetStation);
      }
    }
  });

  const handlePointerDown = (event: {
    stopPropagation: () => void;
    pointerId: number;
    clientX: number;
    clientY: number;
  }) => {
    event.stopPropagation();
    onInteraction();
    hasInteracted.current = true;
    drag.current.active = true;
    drag.current.released = false;
    drag.current.settled = false;
    drag.current.lastX = event.clientX;
    drag.current.lastY = event.clientY;
    drag.current.velocityX = 0;
    drag.current.velocityY = 0;
    previewStation(findClosestStation());
  };

  const handlePointerMove = (event: {
    stopPropagation: () => void;
    clientX: number;
    clientY: number;
  }) => {
    if (!drag.current.active || !rotationGroup.current) return;
    event.stopPropagation();
    const dx = event.clientX - drag.current.lastX;
    const dy = event.clientY - drag.current.lastY;
    drag.current.lastX = event.clientX;
    drag.current.lastY = event.clientY;
    drag.current.velocityX = dx;
    drag.current.velocityY = dy;

    delta.setFromAxisAngle(yAxis, dx * 0.008);
    rotationGroup.current.quaternion.premultiply(delta);
    delta.setFromAxisAngle(xAxis, dy * 0.008);
    rotationGroup.current.quaternion.premultiply(delta);
    previewStation(findClosestStation());
  };

  const handlePointerUp = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    drag.current.active = false;
    drag.current.released = true;
  };

  return (
    <group ref={floatGroup}>
      <group ref={rotationGroup}>
        <RoundedBox
          args={[settings.size, settings.size, settings.size]}
          radius={settings.radius}
          smoothness={settings.detail}
          castShadow
          receiveShadow
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <meshPhysicalMaterial
            color={settings.color}
            metalness={settings.metalness}
            roughness={settings.roughness}
            iridescence={settings.iridescence}
            iridescenceIOR={settings.ior}
            iridescenceThicknessMinimum={settings.thicknessMin}
            iridescenceThicknessMaximum={settings.thicknessMax}
            clearcoat={settings.clearcoat}
            clearcoatRoughness={settings.clearcoatRoughness}
            anisotropy={settings.anisotropy}
            envMapIntensity={settings.environmentIntensity}
          />
        </RoundedBox>
      </group>
    </group>
  );
}

function Camera({ settings }: { settings: SceneSettings }) {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(settings.cameraX, settings.cameraY, settings.cameraZ);
    if (camera instanceof PerspectiveCamera) {
      // The camera is an imperative Three.js object owned by the canvas.
      // eslint-disable-next-line react-hooks/immutability
      camera.fov = settings.fov;
      camera.updateProjectionMatrix();
    }
  }, [
    camera,
    settings.cameraX,
    settings.cameraY,
    settings.cameraZ,
    settings.fov,
  ]);

  return null;
}

function SceneContents({
  settings,
  onPreviewChange,
  onStationChange,
  onInteraction,
  requestedStation,
}: {
  settings: SceneSettings;
  onPreviewChange: (station: StationDirection) => void;
  onStationChange: (station: StationDirection) => void;
  onInteraction: () => void;
  requestedStation?: StationDirection;
}) {
  return (
    <>
      <Camera settings={settings} />
      <color attach="background" args={[settings.background]} />
      <ambientLight intensity={0.28} />
      <directionalLight
        castShadow
        intensity={settings.lightIntensity}
        position={[3.5, 4, 5]}
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight
        color="#b9d5ff"
        intensity={settings.lightIntensity * 1.5}
        position={[-3, 1, 3]}
      />
      <pointLight
        color="#ffd5c1"
        intensity={settings.lightIntensity}
        position={[3, -2, -2]}
      />
      <Environment
        environmentIntensity={settings.environmentIntensity}
        environmentRotation={[0, settings.environmentRotation, 0]}
        preset="studio"
      />
      <Cube
        settings={settings}
        onPreviewChange={onPreviewChange}
        onStationChange={onStationChange}
        onInteraction={onInteraction}
        requestedStation={requestedStation}
      />
    </>
  );
}

type RadioSceneProps = {
  onPreviewChange?: (station: StationDirection) => void;
  onStationChange?: (station: StationDirection) => void;
  onInteraction?: () => void;
  requestedStation?: StationDirection;
};

export default function RadioScene({
  onPreviewChange,
  onStationChange,
  onInteraction,
  requestedStation,
}: RadioSceneProps) {
  const settings = useControls("PRISM / Material playground", {
    Geometry: folder({
      size: { value: defaults.size, min: 1.4, max: 3.8, step: 0.01 },
      radius: { value: defaults.radius, min: 0.02, max: 0.45, step: 0.01 },
      detail: { value: defaults.detail, min: 1, max: 10, step: 1 },
    }),
    Material: folder({
      color: defaults.color,
      metalness: { value: defaults.metalness, min: 0, max: 1, step: 0.01 },
      roughness: { value: defaults.roughness, min: 0, max: 1, step: 0.01 },
      iridescence: { value: defaults.iridescence, min: 0, max: 1, step: 0.01 },
      ior: { value: defaults.ior, min: 1, max: 2.33, step: 0.01 },
      thicknessMin: { value: defaults.thicknessMin, min: 0, max: 800, step: 1 },
      thicknessMax: {
        value: defaults.thicknessMax,
        min: 0,
        max: 1200,
        step: 1,
      },
      clearcoat: { value: defaults.clearcoat, min: 0, max: 1, step: 0.01 },
      clearcoatRoughness: {
        value: defaults.clearcoatRoughness,
        min: 0,
        max: 1,
        step: 0.01,
      },
      anisotropy: { value: defaults.anisotropy, min: 0, max: 1, step: 0.01 },
    }),
    Environment: folder({
      environmentIntensity: {
        value: defaults.environmentIntensity,
        min: 0,
        max: 5,
        step: 0.01,
      },
      environmentRotation: {
        value: defaults.environmentRotation,
        min: -Math.PI,
        max: Math.PI,
        step: 0.01,
      },
    }),
    Lighting: folder({
      lightIntensity: {
        value: defaults.lightIntensity,
        min: 0,
        max: 8,
        step: 0.01,
      },
      background: defaults.background,
    }),
    Camera: folder({
      cameraX: { value: defaults.cameraX, min: -3, max: 3, step: 0.01 },
      cameraY: { value: defaults.cameraY, min: -3, max: 3, step: 0.01 },
      cameraZ: { value: defaults.cameraZ, min: 3, max: 9, step: 0.01 },
      fov: { value: defaults.fov, min: 20, max: 70, step: 1 },
    }),
    Motion: folder({
      floatIntensity: {
        value: defaults.floatIntensity,
        min: 0,
        max: 0.5,
        step: 0.01,
      },
      floatSpeed: { value: defaults.floatSpeed, min: 0, max: 2, step: 0.01 },
    }),
  }) as SceneSettings;

  const isDevelopment = process.env.NODE_ENV === "development";

  return (
    <>
      <Canvas
        dpr={[1, 1.75]}
        camera={{
          position: [defaults.cameraX, defaults.cameraY, defaults.cameraZ],
          fov: defaults.fov,
        }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        shadows
        fallback={
          <div className="grid h-full place-items-center px-8 text-center text-xs uppercase tracking-[0.12em] text-muted">
            WebGL is unavailable on this device
          </div>
        }
      >
        <SceneContents
          settings={settings}
          onPreviewChange={onPreviewChange ?? (() => undefined)}
          onStationChange={onStationChange ?? (() => undefined)}
          onInteraction={onInteraction ?? (() => undefined)}
          requestedStation={requestedStation}
        />
      </Canvas>
      {isDevelopment ? (
        <Leva hidden />
      ) : null}
    </>
  );
}
