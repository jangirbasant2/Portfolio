import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Html, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import ScreenPortfolio from './ScreenPortfolio'

const MODEL_PATH = '/models/asus_tuf_dash_f15_laptop.glb'

function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function LaptopModelMesh({ lidBoneRef, laptopGroupRef, modelReadyRef }) {
  const { scene } = useGLTF(MODEL_PATH)

  useEffect(() => {
    let lidBone = null
    scene.traverse((obj) => {
      if (obj.isSkinnedMesh && obj.skeleton) {
        obj.castShadow = false
        obj.receiveShadow = false
        obj.frustumCulled = false
        const found = obj.skeleton.bones.find((b) => b.name === 'Bone002_01')
        if (found) lidBone = found

        if (obj.material) {
          const mat = obj.material
          if (mat.transmission > 0) {
            mat.transmission = 0
            mat.transparent = false
            mat.alphaMode = 'OPAQUE'
            mat.depthWrite = true
            mat.opacity = 1
          }
          mat.envMapIntensity = 1.25
          mat.needsUpdate = true
        }
      }
    })

    if (!lidBone) {
      lidBone = scene.getObjectByName('Bone002_01')
    }

    if (lidBone) {
      if (!lidBone.userData.trueRestQuaternion) {
        lidBone.userData.trueRestQuaternion = lidBone.quaternion.clone()
      }
      lidBoneRef.current = lidBone
      modelReadyRef.current = true
    }
  }, [scene, lidBoneRef, modelReadyRef])

  return (
    <group ref={laptopGroupRef} position={[0, 0, 0]}>
      <group rotation={[0, -Math.PI / 2, 0]} scale={10}>
        <group position={[-0.0533, 0, 0]}>
          <primitive object={scene} />
        </group>
      </group>
    </group>
  )
}

function LaptopRigController({
  progressRef,
  screenScrollRef,
  htmlPortalRef,
  onScrollToScreenRatio,
  onScrollToWindowTop,
  onSyncInnerProgress,
}) {
  const lidBoneRef = useRef(null)
  const modelReadyRef = useRef(false)
  const laptopGroupRef = useRef(null)
  const screenAnchorRef = useRef(null)
  const screenHtmlWrapRef = useRef(null)

  const smoothedProgress = useRef(0)
  const isCameraLockedSettledRef = useRef(false)
  const lastSizeRef = useRef({ w: 0, h: 0 })

  const tempQuat = useMemo(() => new THREE.Quaternion(), [])
  const anchorPos = useMemo(() => new THREE.Vector3(), [])
  const anchorQuat = useMemo(() => new THREE.Quaternion(), [])
  const anchorScale = useMemo(() => new THREE.Vector3(), [])
  const closedDeltaQ = useMemo(
    () => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(89.5)),
    [],
  )
  const openDeltaQ = useMemo(
    () => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(-15)),
    [],
  )
  const closedQuat = useMemo(() => new THREE.Quaternion(), [])
  const openQuat = useMemo(() => new THREE.Quaternion(), [])

  const { camera, size } = useThree()
  const camTargetPos = useMemo(() => new THREE.Vector3(), [])
  const camLookAt = useMemo(() => new THREE.Vector3(), [])
  const currentLookAt = useMemo(() => new THREE.Vector3(0, -0.05, 0.05), [])

  const heroPos = useMemo(() => new THREE.Vector3(1.85, 1.45, 4.15), [])
  const heroLook = useMemo(() => new THREE.Vector3(0, -0.05, 0.05), [])
  // Calibrated perpendicular to ASUS TUF Dash F15 lid (-13.4 deg world tilt) centered on lid/bezel frame
  const lockedLook = useMemo(() => new THREE.Vector3(0.0004, 1.312, -1.448), [])
  const screenNormal = useMemo(() => new THREE.Vector3(-0.0004, 0.2355, 0.9719).normalize(), [])
  const screenTiltRad = useMemo(() => THREE.MathUtils.degToRad(0.222), [])

  useFrame((_, delta) => {
    const rawTarget = clamp01(progressRef.current)
    const sizeChanged =
      lastSizeRef.current.w !== size.width || lastSizeRef.current.h !== size.height

    if (sizeChanged) {
      lastSizeRef.current = { w: size.width, h: size.height }
      isCameraLockedSettledRef.current = false
    }

    // Update Phase 2 screen scroll ref immediately at 0 cost
    screenScrollRef.current.progress = clamp01((rawTarget - 0.2) / 0.8)

    // Skip expensive 3D matrix/lid/camera math once the laptop is open and camera is locked (>20%)
    if (
      isCameraLockedSettledRef.current &&
      rawTarget >= 0.2 &&
      modelReadyRef.current &&
      !sizeChanged
    ) {
      smoothedProgress.current = rawTarget
      screenScrollRef.current.isScreenOpen = true
      screenScrollRef.current.openT = 1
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

    const phase1 = clamp01(p / 0.2)
    const openT = easeInOutCubic(clamp01((p - 0.02) / 0.16))

    const lidBone = lidBoneRef.current
    if (lidBone && lidBone.userData.trueRestQuaternion) {
      const restQ = lidBone.userData.trueRestQuaternion
      closedQuat.copy(restQ).multiply(closedDeltaQ).normalize()
      openQuat.copy(restQ).multiply(openDeltaQ).normalize()
      tempQuat.slerpQuaternions(closedQuat, openQuat, openT)
      lidBone.quaternion.copy(tempQuat)
    }

    if (laptopGroupRef.current) {
      const alignT = 1 - easeOutCubic(clamp01(p / 0.18))
      laptopGroupRef.current.rotation.y = -0.35 * alignT
      laptopGroupRef.current.rotation.x = 0.06 * alignT
      laptopGroupRef.current.updateMatrixWorld(true)
    }

    if (lidBone && screenAnchorRef.current) {
      lidBone.matrixWorld.decompose(anchorPos, anchorQuat, anchorScale)
      screenAnchorRef.current.position.copy(anchorPos)
      screenAnchorRef.current.quaternion.copy(anchorQuat)
      screenAnchorRef.current.updateMatrixWorld(true)
    }

    screenScrollRef.current.openT = lidBone ? openT : 0
    screenScrollRef.current.isScreenOpen = Boolean(lidBone) && openT >= 0.65

    if (screenHtmlWrapRef.current) {
      const screenVis = lidBone ? easeOutCubic(clamp01((openT - 0.28) / 0.42)) : 0
      screenHtmlWrapRef.current.style.opacity = String(screenVis)
      screenHtmlWrapRef.current.style.pointerEvents = lidBone && openT > 0.6 ? 'auto' : 'none'
    }

    const aspect = size.width / Math.max(1, size.height)
    // Match 3.2372w x 2.0139h lid cleanly inside viewport across 1280px, 1440px, and portrait-narrow windows
    const halfFovTan = Math.tan(THREE.MathUtils.degToRad(19))
    const distVert = 2.014 / (0.875 * 2 * halfFovTan)
    const distHoriz = 3.2372 / (0.9 * 2 * halfFovTan * Math.max(0.55, aspect))
    const lockedDist = Math.max(distVert, distHoriz)

    const lockedPosX = lockedLook.x + screenNormal.x * lockedDist
    const lockedPosY = lockedLook.y + screenNormal.y * lockedDist
    const lockedPosZ = lockedLook.z + screenNormal.z * lockedDist

    const camT = easeInOutCubic(phase1)
    camTargetPos.set(
      THREE.MathUtils.lerp(heroPos.x, lockedPosX, camT),
      THREE.MathUtils.lerp(heroPos.y, lockedPosY, camT),
      THREE.MathUtils.lerp(heroPos.z, lockedPosZ, camT),
    )
    camLookAt.lerpVectors(heroLook, lockedLook, camT)

    const camLerp = 1 - Math.exp(-12 * delta)
    camera.position.lerp(camTargetPos, camLerp)
    currentLookAt.lerp(camLookAt, camLerp)
    camera.lookAt(currentLookAt)

    // Mark settled once past 20% and camera/lid have finished converging
    if (
      modelReadyRef.current &&
      p >= 0.2 &&
      rawTarget >= 0.2 &&
      camera.position.distanceToSquared(camTargetPos) < 0.00001 &&
      currentLookAt.distanceToSquared(camLookAt) < 0.00001
    ) {
      camera.position.copy(camTargetPos)
      camera.lookAt(camLookAt)
      if (screenHtmlWrapRef.current) {
        screenHtmlWrapRef.current.style.opacity = '1'
        screenHtmlWrapRef.current.style.pointerEvents = 'auto'
      }
      isCameraLockedSettledRef.current = true
    } else if (rawTarget < 0.2) {
      isCameraLockedSettledRef.current = false
    }
  })

  return (
    <>
      <Suspense fallback={null}>
        <LaptopModelMesh
          lidBoneRef={lidBoneRef}
          laptopGroupRef={laptopGroupRef}
          modelReadyRef={modelReadyRef}
        />
      </Suspense>

      {/* Calibrated 16:9 Screen Mount aligned flush to ASUS TUF Dash F15 inner bezel mouth */}
      <group ref={screenAnchorRef}>
        <mesh position={[0, 1.2577, -0.058]} rotation={[screenTiltRad, 0, 0]}>
          <planeGeometry args={[3.142, 1.778]} />
          <meshBasicMaterial color="#0B0B0C" toneMapped={false} />
        </mesh>

        <Html
          transform
          portal={htmlPortalRef}
          position={[0, 1.2577, -0.055]}
          rotation={[screenTiltRad, 0, 0]}
          scale={0.109}
          zIndexRange={[20, 0]}
        >
          <div
            ref={screenHtmlWrapRef}
            style={{
              opacity: 0,
              pointerEvents: 'none',
              borderRadius: '6px',
              overflow: 'hidden',
            }}
          >
            <ScreenPortfolio
              screenScrollRef={screenScrollRef}
              onScrollToScreenRatio={onScrollToScreenRatio}
              onScrollToWindowTop={onScrollToWindowTop}
              onSyncInnerProgress={onSyncInnerProgress}
            />
          </div>
        </Html>
      </group>
    </>
  )
}

export default function LaptopScene({
  progressRef,
  screenScrollRef,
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
        dpr={[1, 1.5]}
        camera={{ position: [1.85, 1.45, 4.15], fov: 38, near: 0.05, far: 60 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        className="h-full w-full"
      >
        <color attach="background" args={['#0B0B0C']} />

        <ambientLight intensity={0.34} />
        <directionalLight position={[4, 6, 5]} intensity={1.9} color="#FFFFFF" />
        <spotLight
          position={[-4.5, 4.2, -3.5]}
          intensity={20}
          angle={0.55}
          penumbra={0.9}
          color="#FFFFFF"
        />
        <spotLight
          position={[4.2, 2.4, -3.6]}
          intensity={10}
          angle={0.5}
          penumbra={1}
          color="#C6F432"
        />
        <pointLight position={[0, 1.6, 2.4]} intensity={0.95} color="#FFFFFF" />

        <Environment resolution={128}>
          <group rotation={[-Math.PI / 3, 0, 0]}>
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#FFFFFF"
              scale={[6, 2, 1]}
              position={[0, 4, -2]}
            />
            <Lightformer
              form="rect"
              intensity={1.5}
              color="#FFFFFF"
              scale={[4, 1.5, 1]}
              position={[-4, 2, 1]}
              rotation={[0, Math.PI / 2, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.0}
              color="#C6F432"
              scale={[4, 0.8, 1]}
              position={[4.5, 1.5, -2]}
              rotation={[0, -Math.PI / 2, 0]}
            />
          </group>
        </Environment>

        <LaptopRigController
          progressRef={progressRef}
          screenScrollRef={screenScrollRef}
          htmlPortalRef={htmlPortalRef}
          onScrollToScreenRatio={onScrollToScreenRatio}
          onScrollToWindowTop={onScrollToWindowTop}
          onSyncInnerProgress={onSyncInnerProgress}
        />
      </Canvas>
    </div>
  )
}

useGLTF.preload(MODEL_PATH)
