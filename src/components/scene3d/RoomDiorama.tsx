import React from 'react';
import type { RoomId } from '../../lib/types';
import type { PeriodPreview } from '../../store/houseStore';

interface RoomDioramaProps {
  roomId: RoomId;
  period: PeriodPreview;
  occupiedSlotIds: Set<string>;
  onEmptySlotClick: (slotId: string) => void;
  slots: Array<{ id: string; position: [number, number, number] }>;
  hideEmptySlotMarkers?: boolean;
  highlighted?: boolean;
  sceneScope?: 'overview' | 'room';
}

const WINDOW_GLASS: Record<PeriodPreview, string> = {
  valle: '#1E3A5F',
  llano: '#7DD3FC',
  punta: '#38BDF8',
};

const OVERVIEW_WALL_COLORS: Partial<Record<RoomId, [string, string, string]>> = {
  cocina: ['#D2E7D8', '#C1DEC9', '#A8CEB4'],
  salon: ['#F3DAC2', '#E8C8AB', '#D7B18E'],
  bano: ['#C5E5F2', '#B0DAEC', '#95CAE0'],
  despacho: ['#DDD8F4', '#CCC6EC', '#B6AFE0'],
  lavadero: ['#CBD5E1', '#B8C5D6', '#9FB0C4'],
};

const ZOOMED_WALL_COLORS: [string, string, string] = ['#EFF1F4', '#E6E9EE', '#D8DDE5'];

export const RoomDiorama: React.FC<RoomDioramaProps> = ({
  roomId,
  period,
  occupiedSlotIds,
  onEmptySlotClick,
  slots,
  hideEmptySlotMarkers = false,
  highlighted = false,
  sceneScope = 'room',
}) => {
  const windowColor = WINDOW_GLASS[period];
  const isOverview = sceneScope === 'overview';
  const [backWallColor, leftWallColor, baseboardColor] = isOverview
    ? (OVERVIEW_WALL_COLORS[roomId] ?? ZOOMED_WALL_COLORS)
    : ZOOMED_WALL_COLORS;

  return (
    <group>
      {/* Base de madera exterior tipo maqueta */}
      <mesh position={[0, -0.18, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.34, 6.4]} />
        <meshStandardMaterial
          color={highlighted ? '#10B981' : roomId === 'lavadero' ? '#CBD5E1' : '#D8CEC0'}
          emissive={highlighted ? '#10B981' : '#000000'}
          emissiveIntensity={highlighted ? 0.25 : 0}
          roughness={0.85}
        />
      </mesh>

      {/* SUELO POR ESTANCIA */}
      {roomId === 'cocina' && (
        <group>
          {Array.from({ length: 6 }).map((_, ix) =>
            Array.from({ length: 6 }).map((__, iz) => {
              const isLight = (ix + iz) % 2 === 0;
              return (
                <mesh
                  key={`tile-${ix}-${iz}`}
                  position={[-2.5 + ix, -0.005, -2.5 + iz]}
                  receiveShadow
                >
                  <boxGeometry args={[1, 0.02, 1]} />
                  <meshStandardMaterial
                    color={
                      isOverview
                        ? isLight
                          ? '#F9F6EE'
                          : '#BFD8C7'
                        : isLight
                        ? '#F4F2EC'
                        : '#E3E8E4'
                    }
                    roughness={0.78}
                  />
                </mesh>
              );
            })
          )}
        </group>
      )}

      {roomId === 'salon' && (
        <group>
          <mesh position={[0, -0.005, 0]} receiveShadow>
            <boxGeometry args={[6, 0.02, 6]} />
            <meshStandardMaterial color={isOverview ? '#BE8859' : '#CCA57F'} roughness={0.76} />
          </mesh>
          {[-2.2, -1.4, -0.6, 0.2, 1.0, 1.8].map((z) => (
            <mesh key={`plank-${z}`} position={[0, 0.006, z]}>
              <boxGeometry args={[6, 0.003, 0.025]} />
              <meshStandardMaterial color={isOverview ? '#A26F43' : '#BA9068'} roughness={0.85} />
            </mesh>
          ))}
          <mesh position={[-0.2, 0.015, 0.5]} receiveShadow>
            <boxGeometry args={[3.4, 0.025, 2.3]} />
            <meshStandardMaterial color="#E8E1D5" roughness={0.95} />
          </mesh>
          <mesh position={[-0.2, 0.022, 0.5]}>
            <boxGeometry args={[3.05, 0.016, 1.95]} />
            <meshStandardMaterial color="#DFD6C7" roughness={0.95} />
          </mesh>
        </group>
      )}

      {roomId === 'bano' && (
        <group>
          {Array.from({ length: 6 }).map((_, ix) =>
            Array.from({ length: 6 }).map((__, iz) => {
              const isLight = (ix + iz) % 2 === 0;
              return (
                <mesh
                  key={`btile-${ix}-${iz}`}
                  position={[-2.5 + ix, -0.005, -2.5 + iz]}
                  receiveShadow
                >
                  <boxGeometry args={[1, 0.02, 1]} />
                  <meshStandardMaterial
                    color={
                      isOverview
                        ? isLight
                          ? '#D9F1F7'
                          : '#B4DFEC'
                        : isLight
                        ? '#E7F1F4'
                        : '#DCE9ED'
                    }
                    roughness={0.58}
                  />
                </mesh>
              );
            })
          )}
          {/* Alfombrilla de baño */}
          <mesh position={[0, 0.018, -1.35]}>
            <boxGeometry args={[1.4, 0.025, 0.72]} />
            <meshStandardMaterial color="#FAF7F2" roughness={0.95} />
          </mesh>
        </group>
      )}

      {roomId === 'despacho' && (
        <group>
          <mesh position={[0, -0.005, 0]} receiveShadow>
            <boxGeometry args={[6, 0.02, 6]} />
            <meshStandardMaterial color={isOverview ? '#C7A07B' : '#D6B899'} roughness={0.78} />
          </mesh>
          {[-2.2, -1.4, -0.6, 0.2, 1.0, 1.8].map((z) => (
            <mesh key={`dplank-${z}`} position={[0, 0.006, z]}>
              <boxGeometry args={[6, 0.003, 0.025]} />
              <meshStandardMaterial color={isOverview ? '#AE8661' : '#C4A280'} roughness={0.85} />
            </mesh>
          ))}
          <mesh position={[0.1, 0.015, -0.95]}>
            <boxGeometry args={[2.9, 0.022, 1.65]} />
            <meshStandardMaterial color="#E7E1D8" roughness={0.95} />
          </mesh>
        </group>
      )}

      {roomId === 'lavadero' && (
        <group>
          <mesh position={[0, -0.005, 0]} receiveShadow>
            <boxGeometry args={[6, 0.02, 6]} />
            <meshStandardMaterial color={isOverview ? '#BCC6D3' : '#E2E6EC'} roughness={0.72} />
          </mesh>
          {/* Plaza delimitada para carga EV */}
          <mesh position={[-1.4, 0.008, 1.25]}>
            <boxGeometry args={[2.5, 0.004, 0.08]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.7} />
          </mesh>
          <mesh position={[-1.4, 0.008, -0.1]}>
            <boxGeometry args={[2.5, 0.004, 0.08]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.7} />
          </mesh>
          <mesh position={[-0.15, 0.008, 0.58]}>
            <boxGeometry args={[0.08, 0.004, 1.4]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.7} />
          </mesh>
        </group>
      )}

      {/* Pared trasera (z = -3) */}
      <mesh position={[0, 1.6, -3.08]} receiveShadow>
        <boxGeometry args={[6.16, 3.2, 0.16]} />
        <meshStandardMaterial color={backWallColor} roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.09, -2.99]}>
        <boxGeometry args={[6, 0.18, 0.04]} />
        <meshStandardMaterial color={baseboardColor} roughness={0.75} />
      </mesh>

      {/* Pared izquierda (x = -3) */}
      <mesh position={[-3.08, 1.6, 0]} receiveShadow>
        <boxGeometry args={[0.16, 3.2, 6.16]} />
        <meshStandardMaterial color={leftWallColor} roughness={0.88} />
      </mesh>
      <mesh position={[-2.99, 0.09, 0]}>
        <boxGeometry args={[0.04, 0.18, 6]} />
        <meshStandardMaterial color={baseboardColor} roughness={0.75} />
      </mesh>

      {/* Remates arquitectónicos oscuros en coronación de muros (estilo Sims/Habbo) */}
      <mesh position={[0, 3.22, -3.08]}>
        <boxGeometry args={[6.24, 0.08, 0.22]} />
        <meshStandardMaterial color={highlighted ? '#059669' : '#374151'} roughness={0.6} />
      </mesh>
      <mesh position={[-3.08, 3.22, 0]}>
        <boxGeometry args={[0.22, 0.08, 6.24]} />
        <meshStandardMaterial color={highlighted ? '#059669' : '#374151'} roughness={0.6} />
      </mesh>

      {/* Contador inteligente en pared izquierda */}
      <group position={[-2.98, 1.65, 2.0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.38, 0.48, 0.08]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.05, 0.045]}>
          <boxGeometry args={[0.26, 0.16, 0.01]} />
          <meshStandardMaterial
            color={period === 'punta' ? '#F43F5E' : period === 'llano' ? '#F59E0B' : '#38BDF8'}
            emissive={period === 'punta' ? '#F43F5E' : period === 'llano' ? '#F59E0B' : '#38BDF8'}
            emissiveIntensity={period === 'punta' ? 1.1 : 0.45}
          />
        </mesh>
        <mesh position={[-0.08, -0.1, 0.045]}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshStandardMaterial
            color={period === 'punta' ? '#F43F5E' : '#10B981'}
            emissive={period === 'punta' ? '#F43F5E' : '#10B981'}
            emissiveIntensity={0.9}
          />
        </mesh>
      </group>

      {/* MOBILIARIO POR ESTANCIA */}
      {roomId === 'cocina' && (
        <group>
          <mesh position={[0.45, 0.44, -2.55]}>
            <boxGeometry args={[3.9, 0.88, 0.88]} />
            <meshStandardMaterial color="#D9B382" roughness={0.76} />
          </mesh>
          <mesh position={[0.45, 0.9, -2.55]}>
            <boxGeometry args={[3.96, 0.06, 0.92]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
          </mesh>
          <mesh position={[0.45, 1.32, -2.97]}>
            <boxGeometry args={[4.0, 0.78, 0.03]} />
            <meshStandardMaterial color="#E6ECEA" roughness={0.6} />
          </mesh>
          <mesh position={[-2.48, 0.44, -0.35]}>
            <boxGeometry args={[0.88, 0.88, 1.75]} />
            <meshStandardMaterial color="#D9B382" roughness={0.76} />
          </mesh>
          <mesh position={[-2.48, 0.9, -0.35]}>
            <boxGeometry args={[0.92, 0.06, 1.8]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
          </mesh>
          <mesh position={[1.45, 0.935, -2.42]}>
            <boxGeometry args={[0.56, 0.02, 0.4]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.35} metalness={0.5} />
          </mesh>
          <mesh position={[1.45, 1.07, -2.65]}>
            <cylinderGeometry args={[0.022, 0.022, 0.28, 12]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.65} roughness={0.25} />
          </mesh>
          <group position={[1.45, 1.85, -2.98]}>
            <mesh>
              <boxGeometry args={[1.3, 1.05, 0.06]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[1.12, 0.86]} />
              <meshStandardMaterial
                color={windowColor}
                emissive={windowColor}
                emissiveIntensity={period === 'valle' ? 0.35 : 0.65}
              />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[1.14, 0.04, 0.02]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[0.04, 0.88, 0.02]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
            </mesh>
          </group>
          <mesh position={[-2.15, 2.25, -2.72]}>
            <boxGeometry args={[0.92, 0.85, 0.42]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.65} />
          </mesh>
          <mesh position={[0.28, 1.85, -2.84]}>
            <boxGeometry args={[0.9, 0.05, 0.24]} />
            <meshStandardMaterial color="#C89F72" roughness={0.75} />
          </mesh>
          <group position={[0.35, 1.98, -2.82]}>
            <mesh>
              <cylinderGeometry args={[0.08, 0.06, 0.14, 12]} />
              <meshStandardMaterial color="#E07A5F" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <sphereGeometry args={[0.11, 10, 10]} />
              <meshStandardMaterial color="#10B981" roughness={0.8} />
            </mesh>
          </group>
        </group>
      )}

      {roomId === 'salon' && (
        <group>
          <group position={[-0.2, 1.75, -2.98]}>
            <mesh>
              <boxGeometry args={[3.2, 1.7, 0.06]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[2.96, 1.48]} />
              <meshStandardMaterial
                color={windowColor}
                emissive={windowColor}
                emissiveIntensity={period === 'valle' ? 0.35 : 0.7}
              />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[0.06, 1.5, 0.025]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
            </mesh>
          </group>
          <mesh position={[0.0, 0.22, -2.42]}>
            <boxGeometry args={[2.65, 0.44, 0.56]} />
            <meshStandardMaterial color="#D6B28E" roughness={0.72} />
          </mesh>
          <mesh position={[0.0, 0.45, -2.42]}>
            <boxGeometry args={[2.72, 0.04, 0.6]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
          </mesh>
          <group position={[-0.35, 0, 1.2]} rotation={[0, Math.PI, 0]}>
            <mesh position={[0, 0.24, 0]}>
              <boxGeometry args={[2.4, 0.32, 0.92]} />
              <meshStandardMaterial color="#5F8D8B" roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.56, -0.34]}>
              <boxGeometry args={[2.4, 0.46, 0.24]} />
              <meshStandardMaterial color="#527B79" roughness={0.86} />
            </mesh>
            <mesh position={[-1.12, 0.42, 0.02]}>
              <boxGeometry args={[0.2, 0.44, 0.92]} />
              <meshStandardMaterial color="#527B79" roughness={0.86} />
            </mesh>
            <mesh position={[1.12, 0.42, 0.02]}>
              <boxGeometry args={[0.2, 0.44, 0.92]} />
              <meshStandardMaterial color="#527B79" roughness={0.86} />
            </mesh>
            <mesh position={[-0.78, 0.5, -0.15]} rotation={[0.18, 0.15, 0.08]}>
              <boxGeometry args={[0.38, 0.34, 0.14]} />
              <meshStandardMaterial color="#F59E0B" roughness={0.9} />
            </mesh>
            <mesh position={[0.78, 0.5, -0.15]} rotation={[0.18, -0.15, -0.06]}>
              <boxGeometry args={[0.38, 0.34, 0.14]} />
              <meshStandardMaterial color="#FAF7F2" roughness={0.9} />
            </mesh>
          </group>
          <group position={[-0.3, 0, -0.05]}>
            <mesh position={[0, 0.28, 0]}>
              <boxGeometry args={[1.25, 0.06, 0.65]} />
              <meshStandardMaterial color="#E6C9A8" roughness={0.68} />
            </mesh>
            {[
              [-0.5, -0.22],
              [0.5, -0.22],
              [-0.5, 0.22],
              [0.5, 0.22],
            ].map(([lx, lz], i) => (
              <mesh key={`leg-${i}`} position={[lx, 0.13, lz]}>
                <cylinderGeometry args={[0.03, 0.025, 0.26, 8]} />
                <meshStandardMaterial color="#9C7A5B" roughness={0.8} />
              </mesh>
            ))}
          </group>
          <group position={[-2.45, 0, -2.35]}>
            <mesh position={[0, 0.24, 0]}>
              <cylinderGeometry args={[0.24, 0.18, 0.48, 14]} />
              <meshStandardMaterial color="#D97757" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.72, 0]}>
              <cylinderGeometry args={[0.04, 0.05, 0.65, 8]} />
              <meshStandardMaterial color="#7C5A3C" roughness={0.9} />
            </mesh>
            <mesh position={[0, 1.16, 0]}>
              <sphereGeometry args={[0.36, 12, 12]} />
              <meshStandardMaterial color="#10B981" roughness={0.82} />
            </mesh>
            <mesh position={[0.18, 0.96, 0.14]}>
              <sphereGeometry args={[0.24, 10, 10]} />
              <meshStandardMaterial color="#34D399" roughness={0.82} />
            </mesh>
          </group>
          <group position={[-2.98, 1.85, -1.2]} rotation={[0, Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[0.92, 0.68, 0.04]} />
              <meshStandardMaterial color="#8B6F52" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0, 0.025]}>
              <planeGeometry args={[0.78, 0.54]} />
              <meshStandardMaterial color="#FEF3C7" roughness={0.8} />
            </mesh>
            <mesh position={[0.12, 0.06, 0.03]}>
              <circleGeometry args={[0.12, 16]} />
              <meshStandardMaterial color="#F59E0B" />
            </mesh>
          </group>
        </group>
      )}

      {roomId === 'bano' && (
        <group>
          {/* Mueble lavabo */}
          <mesh position={[0.0, 0.43, -2.42]}>
            <boxGeometry args={[1.65, 0.86, 0.72]} />
            <meshStandardMaterial color="#D9B382" roughness={0.75} />
          </mesh>
          <mesh position={[0.0, 0.89, -2.42]}>
            <boxGeometry args={[1.72, 0.06, 0.78]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
          </mesh>
          {/* Lavabo y grifo */}
          <mesh position={[0.0, 0.95, -2.38]}>
            <boxGeometry args={[0.62, 0.08, 0.44]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.25} />
          </mesh>
          <mesh position={[0.0, 1.08, -2.62]}>
            <cylinderGeometry args={[0.022, 0.022, 0.24, 10]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.2} />
          </mesh>

          {/* Plato de ducha y mampara de cristal */}
          <group position={[2.0, 0, -2.15]}>
            <mesh position={[0, 0.05, 0]}>
              <boxGeometry args={[1.65, 0.1, 1.5]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
            </mesh>
            {/* Desagüe */}
            <mesh position={[0.2, 0.105, 0.1]}>
              <cylinderGeometry args={[0.08, 0.08, 0.01, 12]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.6} roughness={0.3} />
            </mesh>
            {/* Mampara frontal translúcida */}
            <mesh position={[-0.78, 1.15, 0.15]}>
              <boxGeometry args={[0.04, 2.2, 1.15]} />
              <meshStandardMaterial color="#BAE6FD" transparent opacity={0.35} roughness={0.15} />
            </mesh>
            {/* Columna ducha */}
            <mesh position={[0.45, 1.15, -0.68]}>
              <cylinderGeometry args={[0.025, 0.025, 2.0, 10]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.65} roughness={0.25} />
            </mesh>
            <mesh position={[0.45, 2.1, -0.45]}>
              <boxGeometry args={[0.28, 0.04, 0.28]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.6} roughness={0.25} />
            </mesh>
          </group>

          {/* Ventana esmerilada pared izquierda */}
          <group position={[-2.98, 2.05, -0.8]} rotation={[0, Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[1.05, 0.8, 0.06]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[0.9, 0.64]} />
              <meshStandardMaterial
                color={windowColor}
                emissive={windowColor}
                emissiveIntensity={period === 'valle' ? 0.3 : 0.6}
              />
            </mesh>
          </group>

          {/* Decoración cesto toallas */}
          <group position={[-2.35, 0, 1.45]}>
            <mesh position={[0, 0.28, 0]}>
              <cylinderGeometry args={[0.24, 0.2, 0.56, 14]} />
              <meshStandardMaterial color="#D6B28E" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.58, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.1, 14]} />
              <meshStandardMaterial color="#FAF7F2" roughness={0.95} />
            </mesh>
          </group>
        </group>
      )}

      {roomId === 'despacho' && (
        <group>
          {/* Escritorio de teletrabajo */}
          <mesh position={[0.2, 0.74, -2.35]}>
            <boxGeometry args={[2.35, 0.06, 0.86]} />
            <meshStandardMaterial color="#C89F72" roughness={0.68} />
          </mesh>
          {[
            [-0.85, -2.65],
            [1.25, -2.65],
            [-0.85, -2.05],
            [1.25, -2.05],
          ].map(([lx, lz], i) => (
            <mesh key={`dleg-${i}`} position={[lx, 0.36, lz]}>
              <boxGeometry args={[0.07, 0.72, 0.07]} />
              <meshStandardMaterial color="#334155" roughness={0.6} />
            </mesh>
          ))}

          {/* Silla ergonómica */}
          <group position={[0.2, 0, -1.35]}>
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[0.52, 0.08, 0.48]} />
              <meshStandardMaterial color="#374151" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.78, 0.22]}>
              <boxGeometry args={[0.48, 0.65, 0.08]} />
              <meshStandardMaterial color="#1F2937" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.38, 8]} />
              <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.28, 0.28, 0.05, 10]} />
              <meshStandardMaterial color="#1E293B" roughness={0.7} />
            </mesh>
          </group>

          {/* Ventana grande trasera */}
          <group position={[0.2, 1.82, -2.98]}>
            <mesh>
              <boxGeometry args={[2.3, 1.35, 0.06]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[2.1, 1.16]} />
              <meshStandardMaterial
                color={windowColor}
                emissive={windowColor}
                emissiveIntensity={period === 'valle' ? 0.35 : 0.65}
              />
            </mesh>
          </group>

          {/* Cama acogedora a la izquierda */}
          <group position={[-1.65, 0, 1.35]}>
            <mesh position={[0, 0.2, 0]}>
              <boxGeometry args={[1.65, 0.32, 2.05]} />
              <meshStandardMaterial color="#8B6F52" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.4, 0]}>
              <boxGeometry args={[1.55, 0.2, 1.95]} />
              <meshStandardMaterial color="#FAF7F2" roughness={0.92} />
            </mesh>
            <mesh position={[0, 0.43, 0.35]}>
              <boxGeometry args={[1.58, 0.18, 1.25]} />
              <meshStandardMaterial color="#5F8D8B" roughness={0.92} />
            </mesh>
            <mesh position={[-0.36, 0.56, -0.7]}>
              <boxGeometry args={[0.58, 0.14, 0.38]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
            </mesh>
            <mesh position={[0.36, 0.56, -0.7]}>
              <boxGeometry args={[0.58, 0.14, 0.38]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
            </mesh>
          </group>

          {/* Estantería */}
          <group position={[-2.48, 0, -2.05]}>
            <mesh position={[0, 1.0, 0]}>
              <boxGeometry args={[0.72, 2.0, 0.36]} />
              <meshStandardMaterial color="#D6B28E" roughness={0.75} />
            </mesh>
            {[0.45, 0.9, 1.35, 1.75].map((y, idx) => (
              <mesh key={idx} position={[0, y, 0.12]}>
                <boxGeometry args={[0.54, 0.2, 0.16]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? '#10B981' : '#F59E0B'}
                  roughness={0.8}
                />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {roomId === 'lavadero' && (
        <group>
          {/* Encimera de planchado y almacenaje */}
          <mesh position={[1.85, 0.41, -2.35]}>
            <boxGeometry args={[1.4, 0.82, 0.72]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.62} />
          </mesh>
          <mesh position={[1.85, 0.83, -2.35]}>
            <boxGeometry args={[1.46, 0.05, 0.78]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
          </mesh>

          {/* Estantería metálica superior */}
          <mesh position={[-1.4, 1.85, -2.72]}>
            <boxGeometry args={[2.3, 0.06, 0.38]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.4} roughness={0.45} />
          </mesh>
          <mesh position={[-1.85, 2.06, -2.72]}>
            <boxGeometry args={[0.38, 0.34, 0.28]} />
            <meshStandardMaterial color="#38BDF8" roughness={0.6} />
          </mesh>
          <mesh position={[-1.1, 2.02, -2.72]}>
            <boxGeometry args={[0.45, 0.26, 0.3]} />
            <meshStandardMaterial color="#10B981" roughness={0.6} />
          </mesh>

          {/* Puerta de garaje seccional en pared izquierda */}
          <group position={[-2.98, 1.25, -0.95]} rotation={[0, Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[2.25, 2.4, 0.06]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.55} />
            </mesh>
            {[-0.8, -0.4, 0, 0.4, 0.8].map((y, idx) => (
              <mesh key={idx} position={[0, y, 0.036]}>
                <boxGeometry args={[2.16, 0.03, 0.015]} />
                <meshStandardMaterial color="#94A3B8" />
              </mesh>
            ))}
          </group>

          {/* Ventana técnica alta pared trasera */}
          <group position={[0.45, 2.35, -2.98]}>
            <mesh>
              <boxGeometry args={[1.65, 0.65, 0.06]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[1.5, 0.5]} />
              <meshStandardMaterial
                color={windowColor}
                emissive={windowColor}
                emissiveIntensity={period === 'valle' ? 0.3 : 0.6}
              />
            </mesh>
          </group>
        </group>
      )}

      {/* Marcadores sutiles para slots vacíos clicables */}
      {!hideEmptySlotMarkers && slots
        .filter((slot) => !occupiedSlotIds.has(slot.id))
        .map((slot) => (
          <group
            key={slot.id}
            position={[slot.position[0], Math.max(0.02, slot.position[1] + 0.02), slot.position[2]]}
            onClick={(e) => {
              e.stopPropagation();
              onEmptySlotClick(slot.id);
            }}
          >
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.24, 0.34, 24]} />
              <meshStandardMaterial color="#10B981" transparent opacity={0.45} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.22, 24]} />
              <meshStandardMaterial color="#10B981" transparent opacity={0.14} />
            </mesh>
          </group>
        ))}
    </group>
  );
};
