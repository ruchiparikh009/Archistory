import { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Stars, Html, Float, Line } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import { Landmark } from '../../hooks/useArciStory';
import { X, Info, Box, Image as ImageIcon, Ruler } from 'lucide-react';
import { Button } from '../ui/button';

interface HotspotProps {
  position: [number, number, number];
  title: string;
  content: string;
}

function Hotspot({ position, title, content }: HotspotProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Html position={position} center distanceFactor={10}>
      <div className="relative group">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-4 h-4 bg-amber-500 rounded-full border-2 border-white shadow-[0_0_10px_rgba(245,158,11,0.8)] hover:scale-125 transition-transform"
        />
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 w-48 p-3 bg-stone-900 border border-amber-900/50 rounded-lg text-[10px] pointer-events-auto shadow-2xl"
            >
              <h4 className="font-serif font-bold mb-1 text-amber-500 uppercase tracking-tighter">{title}</h4>
              <p className="text-stone-300 leading-relaxed italic">{content}</p>
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-stone-950 border border-stone-800 text-stone-500"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-3 w-3" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Html>
  );
}

function MonumentBlueprint({ landmark, showModel }: { landmark: Landmark; showModel: boolean }) {
  const meshRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.002;
    }
  });

  // Unique key per landmark for distinct procedural shapes
  const shapeKey = landmark.id;

  if (!showModel) return null;

  return (
    <group ref={meshRef}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        {/* Main Base */}
        <mesh position={[0, -1, 0]}>
          <boxGeometry args={[4, 0.5, 4]} />
          <meshBasicMaterial color="#f59e0b" wireframe />
        </mesh>

        {/* Pillars/Main Body - Unique styles per ID */}
        {landmark.id === 'colosseum' && (
          <group>
            {[...Array(12)].map((_, i) => (
              <mesh key={`col-p-${i}`} position={[Math.cos(i * (Math.PI / 6)) * 1.8, 0.5, Math.sin(i * (Math.PI / 6)) * 1.8]}>
                <cylinderGeometry args={[0.2, 0.2, 3, 8]} />
                <meshBasicMaterial color="#f59e0b" wireframe />
              </mesh>
            ))}
            <mesh position={[0, 1, 0]}>
              <cylinderGeometry args={[2, 2, 3, 32, 1, true]} />
              <meshBasicMaterial color="#f59e0b" wireframe opacity={0.3} transparent />
            </mesh>
          </group>
        )}

        {landmark.id === 'taj-mahal' && (
          <group>
             <mesh position={[0, 1, 0]}>
                 <boxGeometry args={[3, 2, 3]} />
                 <meshBasicMaterial color="#f59e0b" wireframe />
             </mesh>
             <mesh position={[0, 2.5, 0]}>
                 <sphereGeometry args={[1.5, 16, 16]} />
                 <meshBasicMaterial color="#f59e0b" wireframe />
             </mesh>
             {[...Array(4)].map((_, i) => (
               <mesh key={`taj-p-${i}`} position={[i < 2 ? 1.6 : -1.6, 0.5, i % 2 === 0 ? 1.6 : -1.6]}>
                 <cylinderGeometry args={[0.1, 0.1, 3, 8]} />
                 <meshBasicMaterial color="#f59e0b" wireframe />
               </mesh>
             ))}
          </group>
        )}

        {landmark.id === 'parthenon' && (
          <group>
            {[...Array(16)].map((_, i) => (
              <mesh key={`par-p-${i}`} position={[
                (i % 5 - 2) * 0.8, 
                0.5, 
                (Math.floor(i / 5) - 1.5) * 1.2
              ]}>
                <cylinderGeometry args={[0.15, 0.15, 3, 8]} />
                <meshBasicMaterial color="#f59e0b" wireframe />
              </mesh>
            ))}
            <mesh position={[0, 2.2, 0]}>
              <boxGeometry args={[4, 0.5, 3]} />
              <meshBasicMaterial color="#f59e0b" wireframe />
            </mesh>
          </group>
        )}

        {landmark.id === 'pyramids' && (
          <mesh position={[0, 1, 0]}>
            <coneGeometry args={[3, 4.5, 4]} />
            <meshBasicMaterial color="#f59e0b" wireframe />
          </mesh>
        )}

        {landmark.id === 'machu-picchu' && (
          <group>
            {[...Array(5)].map((_, i) => (
              <mesh key={`mp-b-${i}`} position={[(i - 2) * 1.2, i * 0.4 - 0.5, (i % 2) * 1.2]}>
                <boxGeometry args={[1.5, 0.8, 1.5]} />
                <meshBasicMaterial color="#f59e0b" wireframe opacity={0.6} transparent />
              </mesh>
            ))}
          </group>
        )}

        {landmark.id === 'great-wall' && (
          <group>
            <mesh position={[0, 0, 0]} rotation={[0, 0.5, 0]}>
              <boxGeometry args={[6, 1, 1.5]} />
              <meshBasicMaterial color="#f59e0b" wireframe />
            </mesh>
            <mesh position={[2, 1, 0]} rotation={[0, 0.5, 0]}>
              <boxGeometry args={[1.5, 2, 1.8]} />
              <meshBasicMaterial color="#f59e0b" wireframe />
            </mesh>
          </group>
        )}

        {landmark.id === 'statue-liberty' && (
          <group>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[2, 2, 2]} />
              <meshBasicMaterial color="#f59e0b" wireframe />
            </mesh>
            <mesh position={[0, 2.5, 0]}>
              <cylinderGeometry args={[0.5, 0.8, 3, 12]} />
              <meshBasicMaterial color="#f59e0b" wireframe />
            </mesh>
            <mesh position={[0, 4.2, 0.5]} rotation={[0.5, 0, 0]}>
              <boxGeometry args={[0.3, 1, 0.3]} />
              <meshBasicMaterial color="#f59e0b" wireframe />
            </mesh>
          </group>
        )}

        {/* Hotspots */}
        <Hotspot 
          position={[0, 2, 0]} 
          title="Keystone Logistics" 
          content="The central stone at the summit of an arch, which locks all the other stones into position." 
        />
        <Hotspot 
          position={[1.5, 0, 0]} 
          title="Foundation Stability" 
          content="Constructed on layers of packed volcanic earth to withstand seismic shifts." 
        />
        <Hotspot 
          position={[-1.5, 1, 1]} 
          title="Material Science" 
          content="Hand-carved travertine limestone reinforced with iron clamps." 
        />
      </Float>
    </group>
  );
}

export default function BlueprintViewer({ landmark, onBack }: { landmark: Landmark, onBack: () => void }) {
  const [viewMode, setViewMode] = useState<'blueprint' | 'photo'>('blueprint');

  return (
    <div className="relative w-full h-[600px] bg-[#050505] rounded-3xl overflow-hidden border border-stone-800 group shadow-2xl">
      <AnimatePresence mode="wait">
        {viewMode === 'photo' ? (
          <motion.div
            key="photo-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-0"
          >
            <img 
              src={landmark.imageUrl} 
              className="w-full h-full object-cover transition-all duration-700"
              alt={landmark.name}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                if (!target.src.includes('picsum')) {
                   target.src = `https://picsum.photos/seed/${landmark.id}/1200/800`;
                }
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent" />
          </motion.div>
        ) : (
          <motion.div
            key="canvas-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-0"
          >
            <Canvas shadows>
              <PerspectiveCamera makeDefault position={[0, 2, 8]} />
              <OrbitControls enablePan={false} maxDistance={12} minDistance={4} />
              <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} intensity={1} />
              
              <gridHelper args={[20, 20, 0xf59e0b, 0x1c1917]} position={[0, -1.3, 0]} />
              
              <MonumentBlueprint landmark={landmark} showModel={true} />
            </Canvas>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute top-6 left-6 z-10 pointer-events-none">
        <motion.div
           initial={{ opacity: 0, x: -20 }}
           animate={{ opacity: 1, x: 0 }}
           className="p-6 rounded-2xl bg-stone-900/80 backdrop-blur-xl border border-stone-800 shadow-2xl"
        >
          <h2 className="font-serif text-3xl text-amber-500 mb-1 italic">{landmark.name}</h2>
          <div className="flex items-center gap-2 text-[8px] text-stone-500 tracking-widest uppercase mb-3 font-bold">
            <Box className="w-3 h-3 text-amber-600" />
            <span>Interactive {viewMode === 'blueprint' ? 'Scientific Blueprint' : 'Photogrammetry View'}</span>
          </div>
          <p className="text-stone-400 text-[10px] max-w-[250px] leading-relaxed italic">
            {landmark.description}
          </p>
        </motion.div>
      </div>

      <div className="absolute top-6 right-6 z-10 flex flex-col gap-3">
        <Button 
          variant="outline" 
          onClick={onBack}
          className="bg-stone-900/60 backdrop-blur-md border-stone-700 text-stone-300 hover:bg-stone-800/80 hover:text-white uppercase text-[10px] tracking-widest h-10 px-6 font-bold"
        >
          <X className="mr-2 h-4 w-4 text-amber-600" /> Exit View
        </Button>

        <div className="bg-stone-900/80 backdrop-blur-xl border border-stone-800 rounded-xl p-1 flex flex-col gap-1">
          <button
            onClick={() => setViewMode('blueprint')}
            className={`p-3 rounded-lg flex items-center justify-between gap-4 transition-all ${viewMode === 'blueprint' ? 'bg-amber-600 text-black shadow-lg' : 'text-stone-500 hover:text-stone-300 hover:bg-stone-800'}`}
          >
            <div className="flex items-center gap-2">
              <Ruler className="w-4 h-4" />
              <span className="text-[10px] uppercase tracking-widest font-bold">Blueprint</span>
            </div>
            {viewMode === 'blueprint' && <div className="w-1.5 h-1.5 bg-black rounded-full animate-pulse" />}
          </button>
          <button
            onClick={() => setViewMode('photo')}
            className={`p-3 rounded-lg flex items-center justify-between gap-4 transition-all ${viewMode === 'photo' ? 'bg-amber-600 text-black shadow-lg' : 'text-stone-500 hover:text-stone-300 hover:bg-stone-800'}`}
          >
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              <span className="text-[10px] uppercase tracking-widest font-bold">Real Photo</span>
            </div>
            {viewMode === 'photo' && <div className="w-1.5 h-1.5 bg-black rounded-full animate-pulse" />}
          </button>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex gap-4 pointer-events-none">
         <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.5 }}
           className="px-6 py-2 rounded-full bg-stone-900/90 border border-stone-800 backdrop-blur-xl text-stone-500 text-[10px] font-bold tracking-[0.2em] uppercase"
         >
           {viewMode === 'blueprint' ? 'Rotate to explore structural facets' : 'Historic appearance capture active'}
         </motion.div>
      </div>
    </div>
  );
}
