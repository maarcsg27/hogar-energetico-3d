import type { ApplianceCostResult, ApplianceDef, RoomId } from '../lib/types';
import { formatEur, formatKw, formatPercent, formatWatts } from '../lib/format';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideDef {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  readTime: string;
  updatedAt: string;
  relatedRoomId: RoomId;
  relatedApplianceSlugs: string[];
  sections: GuideSection[];
  faqs: FaqItem[];
}

export const HOME_FAQS: FaqItem[] = [
  {
    question: '¿Cómo calcula Hogar Energético 3D el coste de cada electrodoméstico?',
    answer:
      'Multiplicamos la potencia real (ajustada por la clase energética A–G, el modo Eco y el factor de trabajo real o duty cycle) por las horas diarias de uso y por el precio del kWh elegido (PVPC diario, 2.0TD o tarifa fija). Si activas los impuestos, incluimos el Impuesto Especial sobre la Electricidad (5,1127 %) y el IVA (21 %).',
  },
  {
    question: '¿De dónde salen los precios de la luz PVPC de España?',
    answer:
      'Utilizamos la curva horaria de 24 horas del PVPC publicada por Red Eléctrica de España (apidatos.ree.es), actualizada diariamente en un archivo estático para que la web cargue al instante. Si prefieres tu tarifa de mercado libre, puedes cambiar a 2.0TD o Tarifa fija y editar tus precios exactos.',
  },
  {
    question: '¿Son exactas las cifras de gasto mensual?',
    answer:
      'Son estimaciones orientativas muy realistas para ayudarte a detectar qué aparatos pesan más en tu factura y cuánto ahorras con pequeños cambios. El consumo final depende de tu modelo exacto, la temperatura ambiente, los hábitos de uso y el término fijo de potencia de tu contrato.',
  },
  {
    question: '¿Necesito registrarme o dar mis datos para usar el simulador?',
    answer:
      'No. Hogar Energético 3D funciona 100 % en tu navegador sin cuentas, correos, teléfonos ni cookies de seguimiento propias.',
  },
  {
    question: '¿Qué hago si el diorama 3D va lento o mi dispositivo no soporta WebGL?',
    answer:
      'El simulador incluye un botón "Modo 2D ligero" en la esquina superior del visor. Si el navegador detecta que WebGL no está disponible o falla, cambia automáticamente a un plano isométrico SVG interactivo con las mismas funciones.',
  },
];

export const ROOM_FAQS: Record<'cocina' | 'salon', FaqItem[]> = {
  cocina: [
    {
      question: '¿Cuál es el electrodoméstico que más consume en la cocina?',
      answer:
        'Depende de los hábitos: el frigorífico suele ser el que más kWh acumula en el año porque funciona las 24 horas, mientras que el horno, la vitrocerámica y el lavavajillas generan los mayores picos horarios y se encarecen mucho en franja punta.',
    },
    {
      question: '¿De verdad ahorra una freidora de aire frente al horno?',
      answer:
        'Sí. Para 1 a 4 raciones, una freidora de aire (1.500 W) suele necesitar la mitad de tiempo que un horno eléctrico (2.400 W) y no requiere precalentado largo, lo que supone un ahorro habitual del 45 % al 60 % por receta.',
    },
    {
      question: '¿Cuándo conviene poner el lavavajillas con tarifa 2.0TD?',
      answer:
        'En horario valle (00:00 a 08:00 de lunes a viernes y todo el fin de semana y festivos nacionales) y usando el programa Eco a carga completa, que suele ahorrar más del 30 % frente a ciclos intensivos.',
    },
    {
      question: '¿Cuánto consume cambiar de vitrocerámica a inducción?',
      answer:
        'La inducción transmite el calor directamente al recipiente y pierde mucha menos energía. En un uso diario normal suele ahorrar entre un 20 % y un 30 % de electricidad respecto a una vitrocerámica radiante.',
    },
  ],
  salon: [
    {
      question: '¿Qué gasta menos para calentar el salón: aire acondicionado o radiador eléctrico?',
      answer:
        'Un aire acondicionado split con bomba de calor inverter produce entre 3 y 4 veces más calor por cada kWh consumido que un radiador eléctrico o de aceite convencional. A igualdad de horas, la diferencia puede superar los 25–40 € al mes en invierno.',
    },
    {
      question: '¿Cuánto cuesta dejar la videoconsola y el decodificador en standby?',
      answer:
        'Una consola en reposo rápido (~10 W) más el router y decodificador encendidos 24 h pueden sumar fácilmente entre 3 € y 6 € al mes de forma invisible, dependiendo del precio de tu tarifa.',
    },
    {
      question: '¿Vale la pena cambiar una lámpara halógena por LED?',
      answer:
        'Rotundamente sí. Pasar de 120 W halógenos a ~18 W LED reduce el consumo de esa lámpara en torno al 85 % y suele amortizarse en pocos meses.',
    },
    {
      question: '¿Ayuda usar un ventilador de techo junto al aire acondicionado?',
      answer:
        'Sí. Un ventilador de techo consume unos 45 W y crea sensación térmica más fresca, permitiéndote subir la consigna del aire acondicionado 2 o 3 °C y reducir su gasto eléctrico entre un 15 % y un 20 %.',
    },
  ],
};

export function generateApplianceFaqs(
  def: ApplianceDef,
  defaultResult: ApplianceCostResult
): FaqItem[] {
  const standbyMonth = (def.standbyWatts * 24 * 30) / 1000;
  const faqs: FaqItem[] = [
    {
      question: `¿Cuánto gasta un ${def.name.toLowerCase()} al mes en España?`,
      answer: `Con un uso medio de referencia (${def.defaultHoursPerDay} h/día, ${def.defaultDaysPerWeek} días/semana) y tarifa PVPC con impuestos incluidos, el coste estimado ronda los ${formatEur(defaultResult.costMonthEur)} al mes (${formatEur(defaultResult.costDayEur)}/día y ${formatEur(defaultResult.costYearEur)}/año).`,
    },
    {
      question: `¿Cuántos vatios consume un ${def.name.toLowerCase()} encendido?`,
      answer: `Su potencia nominal media es de ${formatWatts(def.watts)} (${formatKw(def.watts / 1000)}). Con un factor de trabajo real (duty cycle) del ${formatPercent(def.dutyCycle)}, la potencia media efectiva mientras está en marcha ronda los ${formatWatts(defaultResult.effectiveWatts * def.dutyCycle)}.`,
    },
    {
      question: `¿Cómo ahorrar electricidad al usar el ${def.name.toLowerCase()}?`,
      answer: `${def.savingTip}${def.ecoLabel ? ` Activar el Modo Eco (${def.ecoLabel}) permite reducir aproximadamente un ${formatPercent(def.ecoSavingsPct)} el gasto.` : ''}`,
    },
    {
      question: `¿Consume en standby el ${def.name.toLowerCase()}?`,
      answer:
        def.standbyWatts > 0
          ? `Sí, en espera ronda los ${formatWatts(def.standbyWatts)}, lo que equivale a unos ${standbyMonth.toFixed(2).replace('.', ',')} kWh al mes si permanece enchufado en modo standby.`
          : `No tiene consumo en standby apreciable (0 W) cuando está apagado o en espera.`,
    },
  ];
  return faqs;
}

export const GUIDES: GuideDef[] = [
  {
    slug: 'tarifa-20td-como-funciona',
    title: 'Cómo entender la tarifa 2.0TD de luz en España (Punta, Llano y Valle)',
    shortTitle: 'Tarifa 2.0TD explicada',
    description:
      'Guía práctica de horarios Valle, Llano y Punta en la tarifa eléctrica 2.0TD española y cómo mover tus electrodomésticos para pagar menos cada mes.',
    readTime: '5 min',
    updatedAt: '2026-12-23',
    relatedRoomId: 'cocina',
    relatedApplianceSlugs: ['lavavajillas', 'horno-electrico', 'aire-acondicionado-split', 'radiador-electrico'],
    sections: [
      {
        heading: 'Qué es la tarifa 2.0TD y a quién afecta',
        paragraphs: [
          'La tarifa 2.0TD es el peaje de acceso estándar para todos los hogares y pequeños negocios en España con potencia contratada inferior o igual a 15 kW. Divide las 24 horas del día en tres franjas de energía (Valle, Llano y Punta) y dos tramos de potencia (Valle y Punta).',
          'Tanto si tienes la tarifa regulada PVPC como una tarifa indexada de mercado libre, tu factura aplicará estos horarios. Si tienes tarifa fija con precio único las 24 horas, tu kWh costará lo mismo a cualquier hora.',
        ],
      },
      {
        heading: 'Horarios de Valle, Llano y Punta (Península, Baleares y Canarias)',
        paragraphs: [
          'De lunes a viernes no festivos, los tramos horarios quedan repartidos así:',
        ],
        bullets: [
          'Valle (más barato): de 00:00 a 08:00 h. Además, las 24 horas de sábados, domingos y festivos nacionales no sustituibles.',
          'Llano (precio intermedio): de 08:00 a 10:00 h, de 14:00 a 18:00 h y de 22:00 a 00:00 h.',
          'Punta (más caro): de 10:00 a 14:00 h y de 18:00 a 22:00 h.',
        ],
      },
      {
        heading: 'Qué aparatos conviene mover fuera de hora punta',
        paragraphs: [
          'No merece la pena reorganizar tu vida por un router o una bombilla LED, pero sí por los electrodomésticos con resistencias o grandes consumos (>= 1.000 W).',
        ],
        bullets: [
          'Lavavajillas: prográmalo para arrancar a partir de las 00:00 h o en fin de semana.',
          'Horno y cocción larga: si haces batch cooking, aprovecha tardes de fin de semana.',
          'Radiadores eléctricos: evita encenderlos en punta y valora una bomba de calor (A/C split).',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Los fines de semana todo el día es hora valle?',
        answer:
          'Sí, en la tarifa 2.0TD las 24 horas de sábados, domingos y festivos nacionales de fecha fija se facturan en periodo valle.',
      },
      {
        question: '¿Puedo tener distinta potencia en punta y en valle?',
        answer:
          'Sí. La 2.0TD permite contratar una potencia para punta y otra más alta para valle (útil si tienes coche eléctrico o acumulador), aunque la mayoría de hogares mantienen la misma.',
      },
      {
        question: '¿El precio de hora punta es siempre el doble que el valle?',
        answer:
          'Varía según el día en PVPC (en ocasiones la diferencia es mucho mayor o menor según la generación solar y eólica). En nuestro simulador puedes ver la curva real de las 24 horas.',
      },
    ],
  },
  {
    slug: 'consumo-fantasma-standby',
    title: 'Qué es el consumo fantasma (standby) y cuánto te cuesta al año',
    shortTitle: 'Consumo fantasma (standby)',
    description:
      'Descubre qué electrodomésticos siguen gastando electricidad aunque parezcan apagados y cómo eliminar el consumo vampiro en casa.',
    readTime: '4 min',
    updatedAt: '2026-12-23',
    relatedRoomId: 'salon',
    relatedApplianceSlugs: ['router-decodificador', 'videoconsola', 'microondas', 'tv-oled-65'],
    sections: [
      {
        heading: 'La suma silenciosa de los pequeños vatios',
        paragraphs: [
          'Un piloto rojo encendido o un reloj digital en el microondas rara vez supera los 2 o 3 W. El problema aparece cuando hay 6 a 12 dispositivos en modo espera funcionando las 24 horas, los 365 días del año.',
          'De media en un hogar español, el consumo fantasma representa entre el 5 % y el 10 % de la parte variable de la factura eléctrica: unos 50 € a 110 € al año tirados sin aportar comodidad.',
        ],
      },
      {
        heading: 'Los sospechosos habituales en el salón y la cocina',
        paragraphs: [
          'Al usar el modo "Aura Térmica" y el botón "Apagar standby" de nuestro simulador podrás comprobar al instante cuánto pesa cada uno:',
        ],
        bullets: [
          'Videoconsola en modo reposo rápido: entre 8 y 12 W constantes.',
          'Router + decodificador de TV: 12 a 22 W las 24 horas.',
          'Microondas y horno con reloj digital: 2 a 3 W cada uno.',
          'Televisores, barras de sonido y cafeteras en espera: 1 a 3 W por aparato.',
        ],
      },
      {
        heading: 'Cómo eliminarlo sin complicaciones',
        paragraphs: [
          'Agrupa el televisor, consola y altavoces en una regleta con interruptor (o un enchufe inteligente con horario nocturno). Apagar un solo botón al acostarte recorta el gasto durante las 8–10 horas que duermes.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Se puede apagar el frigorífico para evitar standby?',
        answer:
          'No, el frigorífico necesita alimentación continua para conservar los alimentos. Además su standby en pausa entre ciclos de compresor es prácticamente nulo.',
      },
      {
        question: '¿Cuánto ahorra una regleta con interruptor en el salón?',
        answer:
          'Desconectar TV, consola y decodificador 12 horas al día suele ahorrar entre 25 € y 45 € al año dependiendo de la tarifa.',
      },
      {
        question: '¿Afecta apagar el router por la noche?',
        answer:
          'Si tienes teléfono fijo por VoIP o alarmas conectadas a internet no conviene apagarlo; pero el decodificador de televisión sí puedes apagarlo siempre.',
      },
    ],
  },
  {
    slug: 'como-elegir-potencia-contratada',
    title: 'Cómo elegir la potencia contratada (kW) ideal sin que salte el ICP',
    shortTitle: 'Elegir potencia contratada',
    description:
      'Aprende a calcular la potencia simultánea de tu vivienda (3,45 kW, 4,6 kW, 5,75 kW) para dejar de pagar de más en el término fijo.',
    readTime: '5 min',
    updatedAt: '2026-12-23',
    relatedRoomId: 'cocina',
    relatedApplianceSlugs: ['horno-electrico', 'vitroceramica', 'hervidor-electrico', 'radiador-electrico'],
    sections: [
      {
        heading: 'Por qué pagar kW de sobra encarece todas tus facturas',
        paragraphs: [
          'El término de potencia es un coste fijo diario que pagas incluso cuando estás de vacaciones. Bajar un escalón innecesario (por ejemplo de 5,75 kW a 4,6 kW) suele ahorrar entre 40 € y 55 € al año de forma garantizada.',
        ],
      },
      {
        heading: 'Regla rápida por tipo de vivienda en España',
        paragraphs: [
          'En nuestro simulador verás la "Potencia simultánea" en kW y un aviso ICP cuando los aparatos encendidos a la vez superen la potencia elegida.',
        ],
        bullets: [
          '3,45 kW: pisos pequeños de 1–2 personas con calefacción de gas o sin muchos equipos simultáneos.',
          '4,6 kW: la potencia más equilibrada para familias de 2–4 personas con cocina eléctrica y A/C.',
          '5,75 kW o 6,9 kW: viviendas grandes, calefacción totalmente eléctrica o carga de coche eléctrico.',
        ],
      },
      {
        heading: 'Cómo saber tu pico real del último año',
        paragraphs: [
          'Antes de bajar potencia, consulta gratis la curva de potencias máximas registradas en el área cliente de tu distribuidora (e-distribución, i-DE, UFD, etc.). Si en los últimos 12 meses no has superado los 4,2 kW, probablemente puedas bajar a 4,6 kW con total tranquilidad.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Qué pasa si supero la potencia contratada un momento?',
        answer:
          'El contador inteligente admite un margen temporal breve; si el exceso se mantiene, corta la luz (ICP). Basta con apagar un aparato potente y rearmar bajando y subiendo el interruptor general.',
      },
      {
        question: '¿Cuesta dinero bajar la potencia contratada?',
        answer:
          'Solo tiene un pequeño coste administrativo por derechos de enganche (en torno a 11 € con IVA), que se amortiza normalmente en menos de 3 meses.',
      },
      {
        question: '¿Cuándo puedo cambiar la potencia?',
        answer:
          'Puedes solicitar un ajuste una vez cada 12 meses, salvo excepciones reguladas.',
      },
    ],
  },
  {
    slug: 'trucos-bajar-factura-luz',
    title: '10 trucos reales para bajar la factura de la luz en España',
    shortTitle: 'Trucos para bajar la factura',
    description:
      'Medidas concretas ordenadas por impacto económico real para reducir tu recibo eléctrico en cocina, salón y climatización.',
    readTime: '6 min',
    updatedAt: '2026-12-23',
    relatedRoomId: 'salon',
    relatedApplianceSlugs: ['radiador-electrico', 'aire-acondicionado-split', 'lampara-pie-halogena', 'freidora-de-aire'],
    sections: [
      {
        heading: 'Empieza siempre por el mayor consumo (Regla 80/20)',
        paragraphs: [
          'En la mayoría de pisos españoles, tres partidas concentran el 70 % del gasto variable: climatización/calefacción, cocina (horno, vitro y nevera) y agua caliente. Atacar primero esas partidas genera un impacto mucho mayor que obsesionarse con las luces LED.',
        ],
      },
      {
        heading: 'Acciones rápidas de ahorro inmediato',
        paragraphs: [
          'Puedes probar casi todas directamente dentro del diorama 3D para ver los euros exactos que ahorras al mes:',
        ],
        bullets: [
          'Sustituye radiadores eléctricos por un aire acondicionado split con bomba de calor en el salón.',
          'Usa la freidora de aire en lugar del horno para raciones pequeñas.',
          'Activa el programa Eco en el lavavajillas (ahorro ~32 %) y muévelo a hora valle.',
          'Ajusta el frigorífico a 4–5 °C y el A/C a 25–26 °C en verano.',
          'Cambia las últimas bombillas halógenas por LED (ahorro ~85 % en ese punto de luz).',
          'Revisa si tu potencia contratada está sobredimensionada respecto a tu pico real.',
          'Apaga consolas y decodificadores con regleta para eliminar el standby nocturno.',
        ],
      },
      {
        heading: 'Comparativa de tarifas y revisión anual',
        paragraphs: [
          'Una vez optimizado tu consumo en kWh, revisa tu factura cada año. Si puedes concentrar lavados y cocciones en horas valle o fines de semana, la tarifa 2.0TD indexada o PVPC suele salir muy bien parada.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Cuánto se puede ahorrar al mes aplicando estos cambios?',
        answer:
          'Un hogar medio con calefacción eléctrica o electrodomésticos antiguos suele poder ahorrar entre 25 € y 65 € al mes sin perder confort.',
      },
      {
        question: '¿Es mejor el modo Eco aunque tarde más tiempo el ciclo?',
        answer:
          'Sí. El programa Eco dura más porque calienta el agua a menor temperatura durante más tiempo con menos vatios pico, consumiendo bastante menos electricidad total.',
      },
      {
        question: '¿Conviene desactivar el reloj del horno o microondas?',
        answer:
          'Aporta un pequeño ahorro continuo (~2–4 € al año por aparato). No es el cambio principal, pero sumado a otros equipos en standby sí marca diferencia.',
      },
    ],
  },
];

export function getGuideBySlug(slug: string): GuideDef | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
