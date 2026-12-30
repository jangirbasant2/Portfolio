import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Html, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import PhoneScreenPortfolio from './PhoneScreenPortfolio'

const PHONE_W = 1.52
const PHONE_H = 3.16
const PHONE_DEPTH = 0.1
const BEVEL = 0.024
const HALF_THICK = PHONE_DEPTH / 2 + BEVEL

function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function createRoundedRectShape(width, height, radius) {
  const s = new THREE.Shape()
  const hw = width / 2
  const hh = height / 2
  const r = Math.min(radius, hw, hh)

  s.moveTo(-hw + r, -hh)
  s.lineTo(hw - r, -hh)
  s.quadraticCurveTo(hw, -hh, hw, -hh + r)
  s.lineTo(hw, hh - r)
  s.quadraticCurveTo(hw, hh, hw - r, hh)
  s.lineTo(-hw + r, hh)
  s.quadraticCurveTo(-hw, hh, -hw, hh - r)
  s.lineTo(-hw, -hh + r)
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh)
  return s
}

function createExtrudedRoundedMesh(width, height, depth, radius, bevelSize) {
  const shape = createRoundedRectShape(width, height, radius)
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevelSize > 0,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 3,
    curveSegments: 12,
  })
  geo.center()
  return geo
}

function SmartphoneMesh({
  phoneGroupRef,
  phoneHtmlWrapRef,
  htmlPortalRef,
  phoneScrollRef,
  onScrollToScreenRatio,
  onScrollToWindowTop,
  onSyncInnerProgress,
}) {
  const geometries = useMemo(() => {
    const chassis = createExtrudedRoundedMesh(PHONE_W, PHONE_H, PHONE_DEPTH, 0.16, BEVEL)
    const backGlass = new THREE.ShapeGeometry(createRoundedRectShape(1.48, 3.12, 0.14), 12)
    const cameraIsland = createExtrudedRoundedMesh(0.52, 0.62, 0.032, 0.085, 0.008)
    const frontGlass = new THREE.ShapeGeometry(createRoundedRectShape(1.49, 3.13, 0.145), 12)
    const oledScreen = new THREE.ShapeGeometry(createRoundedRectShape(1.425, 3.04, 0.115), 12)
    const dynamicPill = new THREE.ShapeGeometry(createRoundedRectShape(0.22, 0.024, 0.012), 8)
    return { chassis, backGlass, cameraIsland, frontGlass, oledScreen, dynamicPill }
  }, [])

  return (
    <group ref={phoneGroupRef} rotation={[0, Math.PI + 0.28, 0]}>
      {/* Matte Titanium Unibody Frame */}
      <mesh geometry={geometries.chassis}>
        <meshStandardMaterial color="#2A2A32" roughness={0.32} metalness={0.62} envMapIntensity={1.4} />
      </mesh>

      {/* Side Hardware Buttons */}
      <mesh position={[0.79, 0.34, 0]}>
        <boxGeometry args={[0.025, 0.26, 0.035]} />
        <meshStandardMaterial color="#34343E" roughness={0.28} metalness={0.68} />
      </mesh>
      <mesh position={[0.792, 0.34, 0]}>
        <boxGeometry args={[0.026, 0.045, 0.014]} />
        <meshBasicMaterial color="#C6F432" toneMapped={false} />
      </mesh>
      <mesh position={[-0.79, 0.44, 0]}>
        <boxGeometry args={[0.025, 0.22, 0.032]} />
        <meshStandardMaterial color="#34343E" roughness={0.28} metalness={0.68} />
      </mesh>
      <mesh position={[-0.79, 0.14, 0]}>
        <boxGeometry args={[0.025, 0.22, 0.032]} />
        <meshStandardMaterial color="#34343E" roughness={0.28} metalness={0.68} />
      </mesh>

      {/* BACK PANEL (Facing camera at 0% scroll when rotY = Math.PI) */}
      <group rotation={[0, Math.PI, 0]} position={[0, 0, -HALF_THICK - 0.001]}>
        <mesh geometry={geometries.backGlass}>
          <meshStandardMaterial color="#18181E" roughness={0.38} metalness={0.32} envMapIntensity={1.2} />
        </mesh>

        {/* Camera Module Island (appears top-left from rear hero view) */}
        <group position={[-0.36, 1.04, 0.02]}>
          <mesh geometry={geometries.cameraIsland}>
            <meshStandardMaterial color="#23232C" roughness={0.28} metalness={0.58} envMapIntensity={1.3} />
          </mesh>

          {/* Primary Camera Lens + Lime Ring Accent */}
          <group position={[-0.09, 0.13, 0.022]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.105, 0.105, 0.022, 28]} />
              <meshStandardMaterial color="#2A2A32" roughness={0.24} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.0122]}>
              <ringGeometry args={[0.088, 0.1, 32]} />
              <meshBasicMaterial color="#C6F432" toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, 0.0116]}>
              <circleGeometry args={[0.082, 28]} />
              <meshStandardMaterial color="#050508" roughness={0.08} metalness={0.85} />
            </mesh>
          </group>

          {/* Secondary Camera Lens */}
          <group position={[-0.09, -0.14, 0.022]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.02, 28]} />
              <meshStandardMaterial color="#2A2A32" roughness={0.24} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.011]}>
              <circleGeometry args={[0.076, 28]} />
              <meshStandardMaterial color="#050508" roughness={0.08} metalness={0.85} />
            </mesh>
          </group>

          {/* LED Flash & Status Sensor (offset +0.003 proud of cameraIsland face at z=0.024) */}
          <mesh position={[0.12, 0.13, 0.027]}>
            <circleGeometry args={[0.036, 20]} />
            <meshBasicMaterial color="#F2F2EE" toneMapped={false} />
          </mesh>
          <mesh position={[0.12, -0.14, 0.027]}>
            <circleGeometry args={[0.024, 16]} />
            <meshBasicMaterial color="#1F1F26" />
          </mesh>
        </group>

        {/* Minimal Back Editorial Spine Detail */}
        <mesh position={[0, -0.25, 0.002]}>
          <planeGeometry args={[0.012, 0.65]} />
          <meshBasicMaterial color="#1F1F22" />
        </mesh>
        <mesh position={[0, -0.7, 0.002]}>
          <planeGeometry args={[0.024, 0.12]} />
          <meshBasicMaterial color="#C6F432" toneMapped={false} />
        </mesh>
      </group>

      {/* FRONT BEZEL & SCREEN (Revealed after 180deg flip) */}
      <group position={[0, 0, HALF_THICK + 0.001]}>
        <mesh geometry={geometries.frontGlass}>
          <meshStandardMaterial color="#060607" roughness={0.14} metalness={0.2} />
        </mesh>

        <mesh geometry={geometries.oledScreen} position={[0, 0, 0.001]}>
          <meshBasicMaterial color="#0B0B0C" toneMapped={false} />
        </mesh>

        {/* Top Bezel Earpiece Pill & Selfie Lens (aligned inside upper bezel glass above 3.04 display) */}
        <mesh geometry={geometries.dynamicPill} position={[0, 1.542, 0.004]}>
          <meshBasicMaterial color="#121216" />
        </mesh>
        <mesh position={[0.06, 1.542, 0.005]}>
          <circleGeometry args={[0.009, 16]} />
          <meshBasicMaterial color="#1E1E26" />
        </mesh>

        <Html
          transform
          portal={htmlPortalRef}
          position={[0, 0, 0.005]}
          scale={0.152}
          zIndexRange={[20, 0]}
        >
          <div
            ref={phoneHtmlWrapRef}
            style={{
              opacity: 0,
              visibility: 'hidden',
              pointerEvents: 'none',
              borderRadius: '30px',
              overflow: 'hidden',
            }}
          >
            <PhoneScreenPortfolio
              phoneScrollRef={phoneScrollRef}
              onScrollToScreenRatio={onScrollToScreenRatio}
              onScrollToWindowTop={onScrollToWindowTop}
              onSyncInnerProgress={onSyncInnerProgress}
            />
          </div>
        </Html>
      </group>
    </group>
  )
}

function PhoneRigController({
  progressRef,
  phoneScrollRef,
  htmlPortalRef,
  onScrollToScreenRatio,
  onScrollToWindowTop,
  onSyncInnerProgress,
}) {
  const phoneGroupRef = useRef(null)
  const phoneHtmlWrapRef = useRef(null)
  const smoothedProgress = useRef(0)
  const isPhoneSettledRef = useRef(false)
  const lastSizeRef = useRef({ w: 0, h: 0 })

  const { camera, size } = useThree()
  const lookTarget = useMemo(() => new THREE.Vector3(0, 0, 0), [])

  useFrame((_, delta) => {
    const rawTarget = clamp01(progressRef.current)
    const sizeChanged =
      lastSizeRef.current.w !== size.width || lastSizeRef.current.h !== size.height

    if (sizeChanged) {
      lastSizeRef.current = { w: size.width, h: size.height }
      isPhoneSettledRef.current = false
    }

    // Phase 2 scroll progress inside the front screen (24% -> 100%)
    phoneScrollRef.current.progress = clamp01((rawTarget - 0.24) / 0.76)

    // Skip idle transform/camera math once phone flip settles >= 24%
    if (isPhoneSettledRef.current && rawTarget >= 0.24 && !sizeChanged) {
      smoothedProgress.current = rawTarget
      return
    }

    smoothedProgress.current = THREE.MathUtils.lerp(
      smoothedProgress.current,
      rawTarget,
      1 - Math.exp(-10 * delta),
    )
    if (Math.abs(smoothedProgress.current - rawTarget) < 0.0005) {
      smoothedProgress.current = rawTarget
    }
    const p = smoothedProgress.current

    const flipT = easeInOutCubic(clamp01((p - 0.01) / 0.21))
    const rotY = THREE.MathUtils.lerp(Math.PI + 0.28, 0, flipT)
    const rotX = THREE.MathUtils.lerp(-0.07, 0, flipT)
    const rotZ = THREE.MathUtils.lerp(0.05, 0, flipT)

    if (phoneGroupRef.current) {
      phoneGroupRef.current.rotation.set(rotX, rotY, rotZ)
    }

    // Keep front HTML strictly hidden until front face turns toward camera
    if (phoneHtmlWrapRef.current) {
      const frontThreshold = Math.PI * 0.48
      if (rotY > frontThreshold) {
        phoneHtmlWrapRef.current.style.opacity = '0'
        phoneHtmlWrapRef.current.style.visibility = 'hidden'
        phoneHtmlWrapRef.current.style.pointerEvents = 'none'
      } else {
        const reveal = easeOutCubic(clamp01((frontThreshold - rotY) / (Math.PI * 0.26)))
        phoneHtmlWrapRef.current.style.visibility = 'visible'
        phoneHtmlWrapRef.current.style.opacity = String(reveal)
        phoneHtmlWrapRef.current.style.pointerEvents = flipT >= 0.85 ? 'auto' : 'none'
      }
    }

    const aspect = size.width / Math.max(1, size.height)
    const lockedDist = Math.max(5.05, 2.52 / Math.max(0.38, aspect))
    const heroDist = lockedDist * 1.18

    const camZ = THREE.MathUtils.lerp(heroDist, lockedDist, flipT)
    const camY = THREE.MathUtils.lerp(0.02, 0, flipT)

    const camLerp = 1 - Math.exp(-12 * delta)
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, camLerp)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camY, camLerp)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, camLerp)
    camera.lookAt(lookTarget)

    if (
      p >= 0.24 &&
      rawTarget >= 0.24 &&
      Math.abs(flipT - 1) < 0.0005 &&
      Math.abs(camera.position.z - lockedDist) < 0.002 &&
      Math.abs(camera.position.y - camY) < 0.002
    ) {
      camera.position.set(0, 0, lockedDist)
      camera.lookAt(lookTarget)
      if (phoneGroupRef.current) {
        phoneGroupRef.current.rotation.set(0, 0, 0)
      }
      if (phoneHtmlWrapRef.current) {
        phoneHtmlWrapRef.current.style.visibility = 'visible'
        phoneHtmlWrapRef.current.style.opacity = '1'
        phoneHtmlWrapRef.current.style.pointerEvents = 'auto'
      }
      isPhoneSettledRef.current = true
    } else if (rawTarget < 0.24) {
      isPhoneSettledRef.current = false
    }
  })

  return (
    <SmartphoneMesh
      phoneGroupRef={phoneGroupRef}
      phoneHtmlWrapRef={phoneHtmlWrapRef}
      htmlPortalRef={htmlPortalRef}
      phoneScrollRef={phoneScrollRef}
      onScrollToScreenRatio={onScrollToScreenRatio}
      onScrollToWindowTop={onScrollToWindowTop}
      onSyncInnerProgress={onSyncInnerProgress}
    />
  )
}

export default function PhoneScene({
  progressRef,
  phoneScrollRef,
  onScrollToScreenRatio,
  onScrollToWindowTop,
  onSyncInnerProgress,
}) {
  const htmlPortalRef = useRef(null)

  return (
    <div className="relative h-full w-full">
      <div
        ref={htmlPortalRef}
        className="pointer-events-none absolute inset-0 z-10 overflow-clip"
      />
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.02, 6.3], fov: 38, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        className="h-full w-full touch-pan-y"
      >
        <color attach="background" args={['#0B0B0C']} />

        {/* Lightweight Mobile Studio Lighting + Environment Rim (zero shadow maps) */}
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 5, 6]} intensity={2.1} color="#FFFFFF" />
        <directionalLight position={[-4, 2, 4]} intensity={1.3} color="#FFFFFF" />
        <directionalLight position={[0, -3, 5]} intensity={0.9} color="#FFFFFF" />
        <pointLight position={[3.2, -1.5, 3.5]} intensity={5.5} color="#C6F432" distance={14} decay={2} />

        <Environment resolution={64}>
          <group rotation={[-Math.PI / 4, 0, 0]}>
            <Lightformer
              form="rect"
              intensity={2.6}
              color="#FFFFFF"
              scale={[5, 2, 1]}
              position={[0, 3.5, 2]}
            />
            <Lightformer
              form="rect"
              intensity={1.8}
              color="#FFFFFF"
              scale={[2.5, 5, 1]}
              position={[-3.5, 0.5, 2]}
              rotation={[0, Math.PI / 2, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.4}
              color="#C6F432"
              scale={[2.5, 4, 1]}
              position={[3.8, -0.5, 1.5]}
              rotation={[0, -Math.PI / 2, 0]}
            />
          </group>
        </Environment>

        <PhoneRigController
          progressRef={progressRef}
          phoneScrollRef={phoneScrollRef}
          htmlPortalRef={htmlPortalRef}
          onScrollToScreenRatio={onScrollToScreenRatio}
          onScrollToWindowTop={onScrollToWindowTop}
          onSyncInnerProgress={onSyncInnerProgress}
        />
      </Canvas>
    </div>
  )
}
