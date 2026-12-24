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
    question: '¿Puedo compartir la configuración de mi casa con otra persona?',
    answer:
      'Sí. Pulsa el botón "Compartir casa" en la barra superior para generar un enlace único con todos los electrodomésticos, horas y tarifas que hayas configurado, sin guardar tus datos en ningún servidor.',
  },
];

export const ROOM_FAQS: Record<'cocina' | 'salon' | 'bano' | 'despacho' | 'lavadero', FaqItem[]> = {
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
  bano: [
    {
      question: '¿Cuánto gasta un termo eléctrico de 80 L al mes?',
      answer:
        'Según el uso de agua caliente y la tarifa, un termo eléctrico de 80 L suele suponer entre 20 € y 40 € al mes. Programarlo en hora valle y fijar la temperatura en 55 °C reduce mucho ese importe.',
    },
    {
      question: '¿Qué ahorra frente a un termo eléctrico clásico?',
      answer:
        'Un termo con aerotermia (bomba de calor ACS) consume aproximadamente un tercio de la electricidad para producir la misma agua caliente.',
    },
    {
      question: '¿Es mejor un toallero eléctrico o un calefactor de baño?',
      answer:
        'El toallero tiene menos potencia pico (500 W vs 2.000 W) y mantiene la estancia templada y las toallas secas si lo usas con temporizador.',
    },
    {
      question: '¿Afecta dejar conectado el cargador del cepillo eléctrico?',
      answer:
        'Aporta unos 2 W constantes de consumo fantasma. Desenchufarlo entre cargas semanales elimina un gasto innecesario durante todo el año.',
    },
  ],
  despacho: [
    {
      question: '¿Cuánto cuesta teletrabajar 8 horas al día en electricidad?',
      answer:
        'Con un portátil (65 W) y monitor 27" LED (35 W), el gasto informático apenas ronda los 2–4 € al mes. El verdadero salto aparece si enciendes radiador eléctrico o PC gamer todo el día.',
    },
    {
      question: '¿Cuánta diferencia hay entre un PC sobremesa gamer y un portátil?',
      answer:
        'Un PC gamer trabajando a carga media-alta puede consumir entre 5 y 8 veces más que un portátil eficiente.',
    },
    {
      question: '¿Compensa una manta eléctrica para no poner el radiador?',
      answer:
        'Sí: consume unos 110 W frente a los 1.200–2.000 W de un radiador, ahorrando más del 90 % cuando solo necesitas calor puntual.',
    },
    {
      question: '¿Conviene usar regleta con interruptor en el despacho?',
      answer:
        'Totalmente: monitor, impresora láser, cargadores y altavoces en espera suman fácil entre 10 y 20 W continuos fuera del horario laboral.',
    },
  ],
  lavadero: [
    {
      question: '¿Cuánto ahorra lavar en frío o en modo Eco en la lavadora?',
      answer:
        'Cerca del 85 % de la energía se destina a calentar el agua. Pasar de 60 °C a 30 °C Eco reduce el consumo del lavado alrededor de un 35 % o más.',
    },
    {
      question: '¿Qué secadora consume menos electricidad?',
      answer:
        'La secadora con bomba de calor clase A consume menos de la mitad que una secadora de condensación tradicional con resistencia.',
    },
    {
      question: '¿Cuánto cuesta cargar un coche eléctrico en casa con Wallbox?',
      answer:
        'Cargando en horario valle (00:00–08:00 y fines de semana), recorrer 100 km suele costar entre 1,50 € y 2,50 € frente a los 8–11 € de gasolina.',
    },
    {
      question: '¿Qué es más eficiente en el garaje: arcón congelador o vertical?',
      answer:
        'El arcón horizontal conserva mejor el aire frío al abrirse desde arriba, por lo que suele gastar algo menos electricidad a igualdad de capacidad.',
    },
  ],
};

export function generateApplianceFaqs(
  def: ApplianceDef,
  defaultResult: ApplianceCostResult
): FaqItem[] {
  const standbyMonth = (def.standbyWatts * 24 * 30) / 1000;
  return [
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
        paragraphs: ['De lunes a viernes no festivos, los tramos horarios quedan repartidos así:'],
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
          'Lavavajillas y lavadora: prográmalos para arrancar a partir de las 00:00 h o en fin de semana.',
          'Horno y cocción larga: si haces batch cooking, aprovecha tardes de fin de semana.',
          'Wallbox coche eléctrico y termo: siempre en horario valle (00:00–08:00 h).',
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
          'Sí. La 2.0TD permite contratar una potencia para punta y otra más alta para valle (útil si tienes coche eléctrico o acumulador).',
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
    relatedApplianceSlugs: ['router-decodificador', 'videoconsola', 'microondas', 'regleta-cargadores'],
    sections: [
      {
        heading: 'La suma silenciosa de los pequeños vatios',
        paragraphs: [
          'Un piloto rojo encendido o un reloj digital rara vez supera los 2 o 3 W. El problema aparece cuando hay 6 a 12 dispositivos en modo espera funcionando las 24 horas, los 365 días del año.',
          'De media en un hogar español, el consumo fantasma representa entre el 5 % y el 10 % de la parte variable de la factura eléctrica: unos 50 € a 110 € al año tirados sin aportar comodidad.',
        ],
      },
      {
        heading: 'Los sospechosos habituales en casa',
        paragraphs: ['Al usar el modo Aura Térmica y el botón Apagar standby comprobarás cuánto pesa cada uno:'],
        bullets: [
          'Videoconsola en modo reposo rápido: entre 8 y 12 W constantes.',
          'Router + decodificador de TV: 12 a 22 W las 24 horas.',
          'PC gamer, impresora láser y regleta de cargadores: 4 a 8 W cada uno.',
          'Microondas, horno y base del cepillo eléctrico: 2 a 3 W por aparato.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Cuánto ahorra una regleta con interruptor en el salón o despacho?',
        answer:
          'Desconectar TV, consola, monitor e impresora 12 horas al día suele ahorrar entre 30 € y 55 € al año.',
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
    relatedApplianceSlugs: ['horno-electrico', 'vitroceramica', 'cargador-coche-electrico-wallbox', 'termo-electrico-80l'],
    sections: [
      {
        heading: 'Por qué pagar kW de sobra encarece todas tus facturas',
        paragraphs: [
          'El término de potencia es un coste fijo diario que pagas incluso cuando estás de vacaciones. Bajar un escalón innecesario (por ejemplo de 5,75 kW a 4,6 kW) suele ahorrar entre 40 € y 55 € al año.',
        ],
      },
      {
        heading: 'Regla rápida por tipo de vivienda en España',
        paragraphs: ['Revisa tu pico en kW dentro del panel de resultados en vivo de nuestro simulador:'],
        bullets: [
          '3,45 kW: pisos pequeños de 1–2 personas con calefacción de gas.',
          '4,6 kW: la potencia más equilibrada para familias de 2–4 personas con cocina eléctrica y A/C.',
          '5,75 kW o 6,9 kW: viviendas grandes, calefacción eléctrica o carga de coche eléctrico.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Qué pasa si supero la potencia contratada un momento?',
        answer:
          'El contador inteligente admite un margen temporal breve; si el exceso se mantiene, corta la luz (ICP). Basta con apagar un aparato potente y rearmar.',
      },
    ],
  },
  {
    slug: 'trucos-bajar-factura-luz',
    title: '10 trucos reales para bajar la factura de la luz en España',
    shortTitle: 'Trucos para bajar la factura',
    description:
      'Medidas concretas ordenadas por impacto económico real para reducir tu recibo eléctrico en cocina, salón, baño, despacho y lavadero.',
    readTime: '6 min',
    updatedAt: '2026-12-23',
    relatedRoomId: 'salon',
    relatedApplianceSlugs: ['radiador-electrico', 'aire-acondicionado-split', 'lampara-pie-halogena', 'freidora-de-aire'],
    sections: [
      {
        heading: 'Empieza siempre por el mayor consumo (Regla 80/20)',
        paragraphs: [
          'En la mayoría de hogares españoles, cuatro partidas concentran el 75 % del gasto variable: climatización/calefacción, agua caliente, cocina y lavadero.',
        ],
      },
      {
        heading: 'Acciones rápidas con mayor impacto',
        paragraphs: ['Pruébalas directamente en el simulador 3D para comprobar los euros exactos al mes:'],
        bullets: [
          'Sustituye radiadores eléctricos por un split inverter con bomba de calor.',
          'Usa la freidora de aire en lugar del horno para raciones pequeñas.',
          'Activa el programa Eco en lavadora y lavavajillas y muévelos a hora valle.',
          'Programa el termo eléctrico y el Wallbox EV en franja valle (00–08 h).',
          'Cambia bombillas halógenas por LED y apaga el standby con regleta.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Cuánto se puede ahorrar al mes aplicando estos cambios?',
        answer:
          'Un hogar medio con calefacción o termo eléctrico suele poder ahorrar entre 30 € y 75 € al mes sin perder confort.',
      },
    ],
  },
  {
    slug: 'cargar-coche-electrico-casa-wallbox',
    title: 'Cuánto cuesta cargar un coche eléctrico en casa con Wallbox en España',
    shortTitle: 'Cargar coche eléctrico (Wallbox)',
    description:
      'Guía práctica de potencias (3,7 vs 7,4 kW), tarifa valle 2.0TD y ahorro real frente a gasolina al instalar un cargador Wallbox.',
    readTime: '5 min',
    updatedAt: '2026-12-24',
    relatedRoomId: 'lavadero',
    relatedApplianceSlugs: ['cargador-coche-electrico-wallbox', 'secadora-bomba-de-calor', 'lavadora'],
    sections: [
      {
        heading: 'Por qué cargar en hora valle cambia todo el presupuesto',
        paragraphs: [
          'Un coche eléctrico medio consume entre 14 y 17 kWh por cada 100 km. Cargándolo de 00:00 a 08:00 h en tarifa valle (~0,10–0,12 €/kWh impuestos incluidos), recorrer 100 km sale por unos 1,50–2,10 €.',
          'En cambio, si lo enchufas en hora punta a 0,25–0,32 €/kWh puedes llegar a pagar el doble o más por el mismo trayecto.',
        ],
      },
      {
        heading: '¿3,7 kW o 7,4 kW con doble potencia 2.0TD?',
        paragraphs: ['Con la tarifa 2.0TD puedes mantener tu potencia normal de día y subirla solo en periodo valle:'],
        bullets: [
          '3,7 kW (16 A): añade unos 20–25 km de autonomía por hora; suficiente para recorrer hasta 150 km diarios cargando 7 horas nocturnas.',
          '7,4 kW (32 A): duplica la velocidad; ideal si haces muchos kilómetros o llegas con batería muy baja.',
          'Un Wallbox con balanceo dinámico evita que salte el ICP si coincide con lavadora o lavavajillas.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Cuánto sube mi factura mensual con un coche eléctrico?',
        answer:
          'Para 1.000 km al mes en horario valle, la factura suele subir solo entre 18 € y 26 € (frente a unos 85–110 € en gasolina).',
      },
    ],
  },
  {
    slug: 'termo-electrico-vs-aerotermia-acs',
    title: 'Termo eléctrico vs Aerotermia ACS: cuándo compensa cambiar',
    shortTitle: 'Termo vs Aerotermia ACS',
    description:
      'Claves prácticas para reducir el gasto de agua caliente en casa: desde programar el termo actual en valle hasta saltar a bomba de calor ACS.',
    readTime: '5 min',
    updatedAt: '2026-12-24',
    relatedRoomId: 'bano',
    relatedApplianceSlugs: ['termo-electrico-80l', 'aerotermia-acs-bomba-calor', 'toallero-electrico'],
    sections: [
      {
        heading: 'El gasto oculto de mantener agua caliente 24 horas',
        paragraphs: [
          'En viviendas sin gas natural, el termo eléctrico suele representar entre el 20 % y el 35 % de todo el consumo eléctrico anual.',
          'Mientras un termo clásico transforma cada kWh eléctrico en 1 kWh de calor, una bomba de calor ACS extrae calor del aire y reduce el gasto entre un 60 % y un 70 %.',
        ],
      },
      {
        heading: 'Trucos gratis antes de cambiar de equipo',
        paragraphs: ['Antes de hacer inversión, aplica estas mejoras en tu termo actual:'],
        bullets: [
          'Coloca un enchufe programable para que caliente únicamente de 02:00 a 07:30 h (valle).',
          'Baja el termostato de 70 °C a 55 °C (menos pérdidas y menos cal en la resistencia).',
          'Si tienes placas solares (Fase 3), programa el calentamiento a mediodía con excedentes.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Qué capacidad de termo necesito?',
        answer:
          'Para 1–2 personas suelen bastar 50–80 L; para 3–4 personas, 100–150 L (o 150–200 L si es aerotermia ACS).',
      },
    ],
  },
  {
    slug: 'lavadora-secadora-ahorro-energia',
    title: 'Guía para ahorrar con la lavadora y la secadora todo el año',
    shortTitle: 'Ahorro lavadora y secadora',
    description:
      'Temperatura, centrifugado, horarios valle y comparativa bomba de calor vs condensación para recortar el gasto del lavadero.',
    readTime: '4 min',
    updatedAt: '2026-12-24',
    relatedRoomId: 'lavadero',
    relatedApplianceSlugs: ['lavadora', 'secadora-de-condensacion', 'secadora-bomba-de-calor', 'deshumidificador'],
    sections: [
      {
        heading: 'Tres reglas de oro en la colada',
        paragraphs: [
          'Pequeños hábitos repetidos 4 o 5 veces a la semana generan un ahorro acumulativo enorme al final del año:',
        ],
        bullets: [
          'Lava a 30 °C o en frío con programa Eco (el agua caliente se lleva el 85 % del gasto).',
          'Centrifuga a 1.200–1.400 rpm antes de pasar ropa a la secadora.',
          'Limpia el filtro de pelusas y el condensador cada pocos ciclos.',
        ],
      },
      {
        heading: '¿Secadora de condensación o bomba de calor?',
        paragraphs: [
          'Si usas secadora más de 3 veces por semana, la bomba de calor ahorra más de la mitad de la luz y se amortiza cómodamente durante su vida útil.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Gasta menos centrifugar a más revoluciones?',
        answer:
          'Sí, el motor de centrifugado consume poquísimo frente a la resistencia de la secadora o al tiempo con deshumidificador.',
      },
    ],
  },
  {
    slug: 'teletrabajo-consumo-electrico-despacho',
    title: 'Cuánto cuesta teletrabajar en casa: guía de ahorro para tu despacho',
    shortTitle: 'Consumo teletrabajo',
    description:
      'Calcula cuánto gastan tu portátil, monitor, PC sobremesa, impresora y climatización trabajando desde casa.',
    readTime: '4 min',
    updatedAt: '2026-12-24',
    relatedRoomId: 'despacho',
    relatedApplianceSlugs: ['pc-sobremesa-gamer', 'ordenador-portatil', 'monitor-27-pulgadas', 'radiador-electrico-dormitorio'],
    sections: [
      {
        heading: 'Lo informático gasta poco; la climatización lo decide todo',
        paragraphs: [
          'Trabajar con portátil y monitor externo consume apenas 100 W sumados (~2,50–4 €/mes). El sobrecoste real del teletrabajo aparece cuando climatizas una casa entera durante 8 horas en enero o agosto.',
        ],
      },
      {
        heading: 'Cómo optimizar tu zona de trabajo',
        paragraphs: ['Aplica estos ajustes rápidos en tu despacho:'],
        bullets: [
          'Cierra la puerta de la habitación para climatizar solo esos 10–14 m².',
          'Usa portátil en lugar de torre gaming para tareas de oficina.',
          'Baja el brillo del monitor al 50–60 % y apaga la regleta al finalizar la jornada.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Cuánta electricidad ahorra apagar la impresora láser?',
        answer:
          'Evitas unos 5 W de standby continuo, además de mantener el fusor frío y alargar su vida útil.',
      },
    ],
  },
  {
    slug: 'cuantas-placas-solares-necesito-espana',
    title: 'Cuántas placas solares necesito para mi casa en España (por factura y provincia)',
    shortTitle: 'Cuántas placas solares necesito',
    description:
      'Regla rápida para dimensionar tu instalación fotovoltaica en kWp según tu consumo mensual y la radiación de tu provincia española.',
    readTime: '5 min',
    updatedAt: '2026-12-24',
    relatedRoomId: 'cocina',
    relatedApplianceSlugs: ['aire-acondicionado-split', 'cargador-coche-electrico-wallbox', 'termo-electrico-80l'],
    sections: [
      {
        heading: 'No se dimensiona solo por superficie: manda tu consumo anual',
        paragraphs: [
          'En España, cada kWp instalado bien orientado al sur genera entre 1.120 kWh/año (norte peninsular) y más de 1.780 kWh/año (sur y Canarias).',
          'Con paneles modernos de 450 W, una vivienda media de 80–100 €/mes suele quedar muy equilibrada entre 6 y 10 módulos (2,7 a 4,5 kWp).',
        ],
      },
      {
        heading: 'Orientación y sombra',
        paragraphs: ['La inclinación óptima anual en España ronda los 30–35° hacia el Sur (0°):'],
        bullets: [
          'Orientación Este (-90°) u Oeste (+90°): mantiene en torno al 80–84 % del rendimiento anual, ideal para cubrir consumos de mañana o tarde.',
          'Si tienes coche eléctrico o aerotermia, suele compensar añadir 4–6 paneles adicionales.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Puedo instalar más potencia si quiero compensar con batería virtual?',
        answer:
          'Sí, aunque conviene evitar sobredimensionar en exceso para mantener un buen plazo de amortización.',
      },
    ],
  },
  {
    slug: 'bateria-fisica-vs-bateria-virtual',
    title: 'Batería física vs batería virtual en placas solares: qué compensa en España',
    shortTitle: 'Batería física vs virtual',
    description:
      'Comparamos el coste, el autoconsumo real y la amortización de añadir baterías de litio frente a usar una batería virtual con tu comercializadora.',
    readTime: '5 min',
    updatedAt: '2026-12-24',
    relatedRoomId: 'lavadero',
    relatedApplianceSlugs: ['lavadora', 'lavavajillas', 'cargador-coche-electrico-wallbox'],
    sections: [
      {
        heading: 'Diferencia clave entre ambas opciones',
        paragraphs: [
          'La batería física almacena los kWh reales en tu casa (subiendo tu autoconsumo directo del ~40 % hasta el 70–80 %) y requiere inversión inicial.',
          'La batería virtual no almacena electricidad físicamente: convierte tus excedentes en un saldo en euros que tu comercializadora descuenta de futuras facturas.',
        ],
      },
      {
        heading: 'Cuándo elegir cada una',
        paragraphs: ['Depende de tus hábitos diurnos y del precio del kWh nocturno:'],
        bullets: [
          'Batería virtual: ideal para presupuestos ajustados y hogares con consumo repartido.',
          'Batería física: útil si consumes mucho de noche, quieres mayor independencia energética o encuentras buenas ayudas.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Qué capacidad de batería física suele instalarse?',
        answer:
          'En viviendas unifamiliares españolas, lo más habitual es empezar con 5 kWh o 10 kWh.',
      },
    ],
  },
  {
    slug: 'subvenciones-ibi-irpf-placas-solares',
    title: 'Bonificación IBI y deducción IRPF por placas solares en España (guía práctica)',
    shortTitle: 'IBI e IRPF placas solares',
    description:
      'Cómo funcionan los descuentos municipales en el IBI (hasta el 50 %) y las deducciones orientativas en el IRPF para reducir el plazo de amortización.',
    readTime: '5 min',
    updatedAt: '2026-12-24',
    relatedRoomId: 'cocina',
    relatedApplianceSlugs: ['horno-electrico', 'aire-acondicionado-split'],
    sections: [
      {
        heading: 'Bonificación municipal en el IBI',
        paragraphs: [
          'Muchos ayuntamientos españoles ofrecen rebajas de entre el 30 % y el 50 % en el recibo anual del IBI durante 3 a 5 años tras legalizar el autoconsumo. Consulta siempre la ordenanza fiscal vigente de tu municipio.',
        ],
      },
      {
        heading: 'Deducción estatal en IRPF (orientativa)',
        paragraphs: [
          'Las deducciones de IRPF por obras de mejora energética (20 %, 40 % o 60 %) exigen cumplir requisitos técnicos estrictos como certificados de eficiencia energética antes y después de la instalación y estar dentro de los plazos legales prorrogados.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Son iguales las bonificaciones IBI en todas las provincias?',
        answer:
          'No. Dependen de cada ayuntamiento, por eso nuestro simulador permite editar el porcentaje y años exactos de tu localidad.',
      },
    ],
  },
  {
    slug: 'como-funciona-la-aerotermia-scop',
    title: 'Cómo funciona la aerotermia y qué significa el SCOP en tu factura',
    shortTitle: 'Aerotermia y SCOP explicados',
    description:
      'Aprende qué es el SCOP, por qué el suelo radiante rinde mejor que los radiadores y cuándo ahorra más frente a gas natural o gasoil.',
    readTime: '6 min',
    updatedAt: '2026-12-24',
    relatedRoomId: 'bano',
    relatedApplianceSlugs: ['aerotermia-acs-bomba-calor', 'termo-electrico-80l', 'radiador-electrico'],
    sections: [
      {
        heading: 'Multiplicar cada kWh eléctrico por 3 o 4',
        paragraphs: [
          'Una bomba de calor aerotérmica no genera calor por resistencia: extrae energía térmica del aire exterior (incluso en días fríos) y la transfiere a tu vivienda.',
          'El SCOP mide el rendimiento medio estacional. Un SCOP de 4,0 significa que por cada 1 kWh de electricidad pagada obtienes 4 kWh de calor útil.',
        ],
      },
      {
        heading: 'La sinergia con placas solares',
        paragraphs: [
          'Combinar fotovoltaica + aerotermia permite alimentar parte del calentamiento de agua y calefacción diurna con energía gratuita del tejado, acortando años la amortización global.',
        ],
      },
    ],
    faqs: [
      {
        question: '¿Sirve la aerotermia en provincias frías como Ávila, León o Burgos?',
        answer:
          'Sí, aunque el SCOP baja ligeramente en zona climática CTE E frente a la costa mediterránea; aun así suele ahorrar mucho frente a gasoil o radiadores eléctricos.',
      },
    ],
  },
];

export function getGuideBySlug(slug: string): GuideDef | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
