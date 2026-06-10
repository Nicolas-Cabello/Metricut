import { Suspense, useMemo, Component } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Grid, Center, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

// Error Boundary specifically to catch any GlbModel loader or WebGL context failures
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.warn("Viewer3D ErrorBoundary caught a WebGL/GLTF loading error:", error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

function PlaceholderMesh({ dimensions }) {
  const profile = dimensions?.profile_type || 'pletina'
  
  // Bulletproof float parser to avoid passing NaN or invalid numbers to three.js geometries
  const parseDim = (val, def) => {
    const num = parseFloat(val);
    return (isNaN(num) || num <= 0) ? def : num;
  };

  const l = parseDim(dimensions?.largo, 120) / 100
  const w = parseDim(dimensions?.ancho, 60) / 100
  const h = parseDim(dimensions?.alto, 40) / 100
  const dia = parseDim(dimensions?.piece_diameter, 50) / 100
  const th = parseDim(dimensions?.piece_thickness, 6) / 100
  const hex = parseDim(dimensions?.piece_hexagon_flat, 40) / 100

  return (
    <Center>
      {profile === 'pletina' && (
        <group>
          <mesh>
            <boxGeometry args={[l, h, w]} />
            <meshStandardMaterial
              color="#3a3a3c"
              transparent
              opacity={0.65}
              roughness={0.2}
              metalness={0.8}
            />
          </mesh>
          <mesh>
            <boxGeometry args={[l, h, w]} />
            <meshStandardMaterial
              color="#EFE542"
              wireframe={true}
              transparent
              opacity={0.6}
            />
          </mesh>
        </group>
      )}

      {profile === 'redondo' && (
        <group rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[dia / 2, dia / 2, l, 32]} />
            <meshStandardMaterial
              color="#3a3a3c"
              transparent
              opacity={0.65}
              roughness={0.2}
              metalness={0.8}
            />
          </mesh>
          <mesh>
            <cylinderGeometry args={[dia / 2, dia / 2, l, 32]} />
            <meshStandardMaterial
              color="#EFE542"
              wireframe={true}
              transparent
              opacity={0.6}
            />
          </mesh>
        </group>
      )}

      {profile === 'tubo' && (
        <group rotation={[0, 0, Math.PI / 2]}>
          {/* Outer Cylinder */}
          <mesh>
            <cylinderGeometry args={[dia / 2, dia / 2, l, 32]} />
            <meshStandardMaterial
              color="#3a3a3c"
              transparent
              opacity={0.5}
              roughness={0.2}
              metalness={0.8}
            />
          </mesh>
          <mesh>
            <cylinderGeometry args={[dia / 2, dia / 2, l, 32]} />
            <meshStandardMaterial
              color="#EFE542"
              wireframe={true}
              transparent
              opacity={0.5}
            />
          </mesh>
          {/* Inner Hollow Cylinder */}
          {dia - 2 * th > 0 && (
            <mesh>
              <cylinderGeometry args={[(dia / 2) - th, (dia / 2) - th, l + 0.02, 32]} />
              <meshStandardMaterial
                color="#050510"
                transparent
                opacity={0.9}
                roughness={0.9}
              />
            </mesh>
          )}
        </group>
      )}

      {profile === 'hexagono' && (
        <group rotation={[0, 0, Math.PI / 2]}>
          {/* Hexagon radius vertex-to-vertex = flat / cos(30) = flat * 1.1547 */}
          <mesh>
            <cylinderGeometry args={[(hex * 1.1547) / 2, (hex * 1.1547) / 2, l, 6]} />
            <meshStandardMaterial
              color="#3a3a3c"
              transparent
              opacity={0.65}
              roughness={0.2}
              metalness={0.8}
            />
          </mesh>
          <mesh>
            <cylinderGeometry args={[(hex * 1.1547) / 2, (hex * 1.1547) / 2, l, 6]} />
            <meshStandardMaterial
              color="#EFE542"
              wireframe={true}
              transparent
              opacity={0.6}
            />
          </mesh>
        </group>
      )}
    </Center>
  )
}

function GlbModel({ url }) {
  const { scene } = useGLTF(url)
  
  useMemo(() => {
    if (scene) {
      const box = new THREE.Box3().setFromObject(scene)
      const size = new THREE.Vector3()
      box.getSize(size)
      const maxDim = Math.max(size.x, size.y, size.z)
      const targetSize = 2.0
      const scale = maxDim > 0 ? targetSize / maxDim : 1.0
      scene.scale.set(scale, scale, scale)
    }
  }, [scene])

  return (
    <Center>
      <primitive object={scene} />
    </Center>
  )
}

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#EFE542" wireframe transparent opacity={0.4} />
    </mesh>
  )
}

function Viewer3D({ modelUrl, dimensions, uploadedFileName }) {
  const hasModel = !!modelUrl
  const isFallback = !modelUrl && !!uploadedFileName

  return (
    <div className="viewer-container animate-fadeIn">
      <div className="viewer-overlay">
        <span className="viewer-badge">🔄 Orbitar: Clic + Arrastrar</span>
        <span className="viewer-badge">🔍 Zoom: Scroll</span>
      </div>

      {isFallback && (
        <div className="viewer-fallback-notice animate-slideUp">
          <div className="viewer-fallback-title">
            <span>⚠️</span> Archivo SOLIDWORKS ({uploadedFileName}) cargado en modo estimación
          </div>
          <div className="viewer-fallback-text">
            Los archivos propietarios de SolidWorks (<strong>.sldprt / .sldasm</strong>) no se pueden renderizar directamente en el navegador. 
            Hemos estimado sus dimensiones físicas y volumen a partir del archivo para que la cotización funcione a la perfección.
          </div>
          <div className="viewer-fallback-tip">
            <strong>Sugerencia:</strong> Para activar la visualización interactiva en 3D real, exporta la pieza como <strong>STEP (.step / .stp)</strong> o <strong>IGES (.iges)</strong> en SolidWorks y súbela nuevamente.
          </div>
        </div>
      )}

      <Canvas
        dpr={[1, 2]}
        camera={{ position: [7.5, 6.0, 7.5], fov: 38 }}
        style={{ background: '#F4F3F4' }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, 5]} intensity={0.8} color="#ffffff" />
        <directionalLight position={[-3, 4, -3]} intensity={0.3} color="#ffffff" />
        <pointLight position={[0, 5, 0]} intensity={0.3} color="#EFE542" />

        <Suspense fallback={<LoadingFallback />}>
          {hasModel ? (
            <ErrorBoundary fallback={<PlaceholderMesh dimensions={dimensions} />}>
              <GlbModel url={modelUrl} />
            </ErrorBoundary>
          ) : (
            <PlaceholderMesh dimensions={dimensions} />
          )}
        </Suspense>

        <Grid
          args={[20, 20]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#cbcbcc"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#aaaaab"
          fadeDistance={15}
          fadeStrength={1}
          followCamera={false}
          infiniteGrid={true}
        />

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={0.5}
          maxDistance={120}
          autoRotate={!hasModel}
          autoRotateSpeed={1}
        />
      </Canvas>
    </div>
  )
}

export default Viewer3D
