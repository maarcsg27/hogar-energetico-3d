import React from 'react';
import type { RoomId } from '../../lib/types';
import type { PeriodPreview } from '../../store/houseStore';

interface RoomDioramaProps {
  roomId: RoomId;
  period: PeriodPreview;
  occupiedSlotIds: Set<string>;
  onEmptySlotClick: (slotId: string) => void;
  slots: Array<{ id: string; position: [number, number, number] }>;
}

const WINDOW_GLASS: Record<PeriodPreview, string> = {
  valle: '#1E3A5F',
  llano: '#7DD3FC',
  punta: '#38BDF8',
};

export const RoomDiorama: React.FC<RoomDioramaProps> = ({
  roomId,
  period,
  occupiedSlotIds,
  onEmptySlotClick,
  slots,
}) => {
  const windowColor = WINDOW_GLASS[period];
  const isKitchen = roomId === 'cocina';

  return (
    <group>
      {/* Base de madera exterior tipo maqueta */}
      <mesh position={[0, -0.18, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.34, 6.4]} />
        <meshStandardMaterial color="#D8CEC0" roughness={0.85} />
      </mesh>

      {/* Suelo principal */}
      {isKitchen ? (
        <group>
          {/* Damero crema / salvia de cocina */}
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
                    color={isLight ? '#F3EFE6' : '#DDE5DC'}
                    roughness={0.78}
                  />
                </mesh>
              );
            })
          )}
        </group>
      ) : (
        <group>
          {/* Tarima miel de salón */}
          <mesh position={[0, -0.005, 0]} receiveShadow>
            <boxGeometry args={[6, 0.02, 6]} />
            <meshStandardMaterial color="#C9A27A" roughness={0.76} />
          </mesh>
          {/* Líneas sutiles de lama */}
          {[-2.2, -1.4, -0.6, 0.2, 1.0, 1.8].map((z) => (
            <mesh key={`plank-${z}`} position={[0, 0.006, z]}>
              <boxGeometry args={[6, 0.003, 0.025]} />
              <meshStandardMaterial color="#B98F66" roughness={0.85} />
            </mesh>
          ))}
          {/* Alfombra cálida */}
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

      {/* Pared trasera (z = -3) */}
      <mesh position={[0, 1.6, -3.08]} receiveShadow>
        <boxGeometry args={[6.16, 3.2, 0.16]} />
        <meshStandardMaterial color={isKitchen ? '#EFEAE0' : '#F3EEE6'} roughness={0.88} />
      </mesh>
      {/* Rodapié trasero */}
      <mesh position={[0, 0.09, -2.99]}>
        <boxGeometry args={[6, 0.18, 0.04]} />
        <meshStandardMaterial color="#D6CFC4" roughness={0.75} />
      </mesh>

      {/* Pared izquierda (x = -3) */}
      <mesh position={[-3.08, 1.6, 0]} receiveShadow>
        <boxGeometry args={[0.16, 3.2, 6.16]} />
        <meshStandardMaterial color={isKitchen ? '#E9E2D7' : '#ECE6DC'} roughness={0.88} />
      </mesh>
      {/* Rodapié izquierdo */}
      <mesh position={[-2.99, 0.09, 0]}>
        <boxGeometry args={[0.04, 0.18, 6]} />
        <meshStandardMaterial color="#D6CFC4" roughness={0.75} />
      </mesh>

      {/* Contador inteligente en pared izquierda (halo coral en punta) */}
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

      {isKitchen ? (
        <group>
          {/* Muebles en L de cocina: pared trasera */}
          <mesh position={[0.45, 0.44, -2.55]}>
            <boxGeometry args={[3.9, 0.88, 0.88]} />
            <meshStandardMaterial color="#D9B382" roughness={0.76} />
          </mesh>
          {/* Encimera blanca trasera */}
          <mesh position={[0.45, 0.9, -2.55]}>
            <boxGeometry args={[3.96, 0.06, 0.92]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
          </mesh>
          {/* Salpicadero cerámico */}
          <mesh position={[0.45, 1.32, -2.97]}>
            <boxGeometry args={[4.0, 0.78, 0.03]} />
            <meshStandardMaterial color="#E6ECEA" roughness={0.6} />
          </mesh>

          {/* Mueble lateral izquierdo */}
          <mesh position={[-2.48, 0.44, -0.35]}>
            <boxGeometry args={[0.88, 0.88, 1.75]} />
            <meshStandardMaterial color="#D9B382" roughness={0.76} />
          </mesh>
          <mesh position={[-2.48, 0.9, -0.35]}>
            <boxGeometry args={[0.92, 0.06, 1.8]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
          </mesh>

          {/* Fregadero y grifo */}
          <mesh position={[1.45, 0.935, -2.42]}>
            <boxGeometry args={[0.56, 0.02, 0.4]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.35} metalness={0.5} />
          </mesh>
          <mesh position={[1.45, 1.07, -2.65]}>
            <cylinderGeometry args={[0.022, 0.022, 0.28, 12]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.65} roughness={0.25} />
          </mesh>

          {/* Ventana de cocina sobre fregadero */}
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
            {/* Cruce marco */}
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[1.14, 0.04, 0.02]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <boxGeometry args={[0.04, 0.88, 0.02]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
            </mesh>
          </group>

          {/* Armario alto decorativo */}
          <mesh position={[-2.15, 2.25, -2.72]}>
            <boxGeometry args={[0.92, 0.85, 0.42]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.65} />
          </mesh>

          {/* Estante madera con plantita */}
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
      ) : (
        <group>
          {/* Ventanal grande en pared trasera */}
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

          {/* Mueble bajo de TV */}
          <mesh position={[0.0, 0.22, -2.42]}>
            <boxGeometry args={[2.65, 0.44, 0.56]} />
            <meshStandardMaterial color="#D6B28E" roughness={0.72} />
          </mesh>
          <mesh position={[0.0, 0.45, -2.42]}>
            <boxGeometry args={[2.72, 0.04, 0.6]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
          </mesh>

          {/* Sofá modular teal (#5F8D8B) */}
          <group position={[-0.35, 0, 1.2]} rotation={[0, Math.PI, 0]}>
            {/* Base asiento */}
            <mesh position={[0, 0.24, 0]}>
              <boxGeometry args={[2.4, 0.32, 0.92]} />
              <meshStandardMaterial color="#5F8D8B" roughness={0.86} />
            </mesh>
            {/* Respaldo */}
            <mesh position={[0, 0.56, -0.34]}>
              <boxGeometry args={[2.4, 0.46, 0.24]} />
              <meshStandardMaterial color="#527B79" roughness={0.86} />
            </mesh>
            {/* Reposabrazos */}
            <mesh position={[-1.12, 0.42, 0.02]}>
              <boxGeometry args={[0.2, 0.44, 0.92]} />
              <meshStandardMaterial color="#527B79" roughness={0.86} />
            </mesh>
            <mesh position={[1.12, 0.42, 0.02]}>
              <boxGeometry args={[0.2, 0.44, 0.92]} />
              <meshStandardMaterial color="#527B79" roughness={0.86} />
            </mesh>
            {/* Cojines decorativos */}
            <mesh position={[-0.78, 0.5, -0.15]} rotation={[0.18, 0.15, 0.08]}>
              <boxGeometry args={[0.38, 0.34, 0.14]} />
              <meshStandardMaterial color="#F59E0B" roughness={0.9} />
            </mesh>
            <mesh position={[0.78, 0.5, -0.15]} rotation={[0.18, -0.15, -0.06]}>
              <boxGeometry args={[0.38, 0.34, 0.14]} />
              <meshStandardMaterial color="#FAF7F2" roughness={0.9} />
            </mesh>
          </group>

          {/* Mesa baja */}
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

          {/* Planta decorativa ficus */}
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

          {/* Cuadro minimalista en pared izquierda */}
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

      {/* Marcadores sutiles para slots vacíos clicables */}
      {slots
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
