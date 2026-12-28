export const SITE_CONFIG = {
  brandName: 'Mi Hogar Energético',
  tagline: 'Simulador interactivo de consumo eléctrico en España',
  description:
    'Calcula cuánto consumen tus electrodomésticos en €/día, €/mes y €/año en un diorama 3D interactivo con precios reales PVPC y tarifa 2.0TD de España.',
  siteUrl: (import.meta.env.PUBLIC_SITE_URL || 'https://hogar-energetico-3d.vercel.app').replace(/\/$/, ''),
  locale: 'es-ES',
  lang: 'es',
  contactEmail: 'contacto@mihogarenergetico.example',
  adsenseEnabled: import.meta.env.PUBLIC_ADSENSE_ENABLED === 'true',
  adsenseClient: import.meta.env.PUBLIC_ADSENSE_CLIENT || '',
  ownerName: 'Mi Hogar Energético (Proyecto educativo e informativo)',
} as const;
