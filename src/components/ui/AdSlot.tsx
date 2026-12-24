import React, { useEffect } from 'react';
import { SITE_CONFIG } from '../../config/site';

interface AdSlotProps {
  format?: 'horizontal' | 'rectangle';
  slotId?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export const AdSlot: React.FC<AdSlotProps> = ({
  format = 'horizontal',
  slotId = '',
}) => {
  const minHeightClass = format === 'rectangle' ? 'min-h-[250px]' : 'min-h-[90px]';

  useEffect(() => {
    if (!SITE_CONFIG.adsenseEnabled || !SITE_CONFIG.adsenseClient) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Silenciar errores si bloqueador de anuncios está activo
    }
  }, []);

  if (!SITE_CONFIG.adsenseEnabled) {
    return (
      <div
        className={`my-6 w-full ${minHeightClass} rounded-xl border border-dashed border-[#E7E1D8] bg-[#FAF7F2]/60 flex items-center justify-center text-[11px] text-[#9CA3AF] no-print`}
        aria-hidden="true"
      >
        Espacio reservado para publicidad (desactivado en entorno de prueba)
      </div>
    );
  }

  return (
    <div className={`my-6 w-full ${minHeightClass} flex items-center justify-center no-print`}>
      <ins
        className="adsbygoogle block w-full"
        data-ad-client={SITE_CONFIG.adsenseClient}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
};
