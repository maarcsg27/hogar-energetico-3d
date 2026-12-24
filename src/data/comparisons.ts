import type { EnergyClass, RoomId, TariffPeriod } from '../lib/types';

export interface ComparisonOverride {
  label?: string;
  hoursPerDay?: number;
  daysPerWeek?: number;
  energyClass?: EnergyClass;
  period?: TariffPeriod;
  ecoMode?: boolean;
}

export interface ComparisonDef {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  roomId: RoomId;
  applianceAId: string;
  applianceBId: string;
  overrideA?: ComparisonOverride;
  overrideB?: ComparisonOverride;
  upgradeCostEur: number;
  verdict: string;
  keyTakeaways: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export const COMPARISONS: ComparisonDef[] = [
  {
    slug: 'freidora-de-aire-vs-horno',
    title: 'Freidora de aire vs Horno eléctrico: ¿cuál consume menos?',
    shortTitle: 'Freidora de aire vs Horno',
    description:
      'Comparativa real de kWh y €/mes entre una freidora de aire y un horno eléctrico en España, con calculadora interactiva y plazo de amortización.',
    roomId: 'cocina',
    applianceAId: 'horno-elec',
    applianceBId: 'freidora-aire',
    overrideA: { hoursPerDay: 0.75, daysPerWeek: 5 },
    overrideB: { hoursPerDay: 0.45, daysPerWeek: 5 },
    upgradeCostEur: 85,
    verdict:
      'Para raciones de 1 a 4 personas, la freidora de aire suele ahorrar entre un 45 % y un 60 % de electricidad frente al horno eléctrico porque no necesita precalentado largo y calienta una cámara mucho más pequeña.',
    keyTakeaways: [
      'La freidora de aire (1.500 W) cocina en torno a un 35–40 % más rápido.',
      'El horno sigue compensando si cocinas bandejas grandes para toda la familia a la vez.',
      'La inversión (~85 €) suele recuperarse en pocos años si horneas varias veces por semana.',
    ],
    faqs: [
      {
        question: '¿Cuánto ahorra una freidora de aire frente al horno al año?',
        answer:
          'Con 5 usos semanales sustituyendo el horno por freidora de aire, el ahorro suele rondar entre 25 € y 45 € al año según tu tarifa PVPC o 2.0TD.',
      },
      {
        question: '¿La freidora de aire gasta más potencia instantánea que el horno?',
        answer:
          'No: suele rondar 1.300–1.700 W frente a los 2.200–2.800 W de un horno convencional.',
      },
    ],
  },
  {
    slug: 'radiador-electrico-vs-bomba-de-calor',
    title: 'Radiador eléctrico vs Aire acondicionado (bomba de calor)',
    shortTitle: 'Radiador vs A/C Split',
    description:
      'Descubre cuánto puedes ahorrar cada invierno sustituyendo un radiador eléctrico (efecto Joule 1:1) por un split inverter con bomba de calor.',
    roomId: 'salon',
    applianceAId: 'radiador-elec',
    applianceBId: 'ac-split',
    overrideA: { hoursPerDay: 5, daysPerWeek: 7, period: 'punta' },
    overrideB: { hoursPerDay: 5, daysPerWeek: 7, period: 'punta' },
    upgradeCostEur: 850,
    verdict:
      'El aire acondicionado con bomba de calor inverter gana por goleada: produce entre 3 y 4 veces más calor por cada kWh consumido que un radiador eléctrico convencional.',
    keyTakeaways: [
      'El radiador eléctrico tiene eficiencia 1:1 (1 kWh eléctrico = 1 kWh de calor).',
      'Un split A++/A+++ alcanza un SCOP de 3,5 a 4,5 en la mayoría de provincias españolas.',
      'El ahorro en un solo invierno suele pagar una parte importante del equipo.',
    ],
    faqs: [
      {
        question: '¿Calienta igual un aire acondicionado que un radiador?',
        answer:
          'Calienta el salón mucho más rápido, aunque mueve aire. Si mantienes una consigna de 20–21 °C y limpias los filtros, el confort es muy bueno y el ahorro enorme.',
      },
      {
        question: '¿Funciona la bomba de calor cuando hace frío fuera?',
        answer:
          'Los splits inverter modernos trabajan con alta eficiencia incluso con temperaturas exteriores de 0 a 5 °C.',
      },
    ],
  },
  {
    slug: 'induccion-vs-vitroceramica',
    title: 'Placa de inducción vs Vitrocerámica: comparativa de consumo',
    shortTitle: 'Inducción vs Vitro',
    description:
      'Calcula la diferencia mensual y anual entre cocinar con vitrocerámica radiante y pasar a una placa de inducción eficiente.',
    roomId: 'cocina',
    applianceAId: 'vitro',
    applianceBId: 'induccion',
    overrideA: { hoursPerDay: 1.0, daysPerWeek: 7 },
    overrideB: { hoursPerDay: 0.8, daysPerWeek: 7 },
    upgradeCostEur: 320,
    verdict:
      'La inducción transmite el calor directamente al recipiente ferromagnético, tardando menos tiempo y perdiendo menos energía al ambiente.',
    keyTakeaways: [
      'Ahorro medio real de entre el 20 % y el 35 % frente a vitrocerámica.',
      'Menor calor residual en la cocina durante el verano.',
      'Requiere menaje compatible (hierro, acero inoxidable ferromagnético).',
    ],
    faqs: [
      {
        question: '¿Se nota mucho el cambio en la factura mensual?',
        answer:
          'En familias que cocinan a diario, pasar de vitrocerámica a inducción suele ahorrar entre 4 € y 8 € al mes en función del precio del kWh.',
      },
      {
        question: '¿Qué es más rápido hirviendo agua?',
        answer:
          'La inducción suele tardar la mitad de tiempo que una resistencia radiante de vitrocerámica.',
      },
    ],
  },
  {
    slug: 'secadora-bomba-de-calor-vs-condensacion',
    title: 'Secadora bomba de calor vs Condensación: ahorro real en €/año',
    shortTitle: 'Secadora BC vs Condensación',
    description:
      'Comparativa directa entre una secadora de condensación tradicional y una con bomba de calor clase A en el lavadero.',
    roomId: 'lavadero',
    applianceAId: 'secadora-condensacion',
    applianceBId: 'secadora-bomba-calor',
    overrideA: { hoursPerDay: 1.5, daysPerWeek: 4 },
    overrideB: { hoursPerDay: 1.5, daysPerWeek: 4 },
    upgradeCostEur: 580,
    verdict:
      'La secadora con bomba de calor recicla el aire caliente en circuito cerrado y consume menos de la mitad que una de condensación por resistencia.',
    keyTakeaways: [
      'Ahorro superior al 55 % en cada colada.',
      'Seca a menor temperatura, protegiendo las prendas delicadas.',
      'Cuantas más secadoras semanales pongas, antes amortizas la diferencia de precio.',
    ],
    faqs: [
      {
        question: '¿Merece la pena cambiar a bomba de calor si uso la secadora 4 veces por semana?',
        answer:
          'Sí: el ahorro eléctrico anual suele superar los 80–120 €, amortizando el equipo en pocos años.',
      },
      {
        question: '¿Tarda más el ciclo de una secadora con bomba de calor?',
        answer:
          'Sí, suele durar algo más porque seca a menor temperatura, pero gastando mucha menos energía total.',
      },
    ],
  },
  {
    slug: 'termo-electrico-vs-aerotermia-acs',
    title: 'Termo eléctrico 80 L vs Aerotermia ACS (bomba de calor)',
    shortTitle: 'Termo vs Aerotermia ACS',
    description:
      'Compara el gasto anual en agua caliente entre un termo eléctrico convencional y un equipo de aerotermia para ACS.',
    roomId: 'bano',
    applianceAId: 'termo-electrico',
    applianceBId: 'aerotermia-acs',
    overrideA: { hoursPerDay: 3.5, daysPerWeek: 7, period: 'llano' },
    overrideB: { hoursPerDay: 3.5, daysPerWeek: 7, period: 'valle' },
    upgradeCostEur: 1650,
    verdict:
      'La aerotermia para agua caliente reduce el consumo entre un 60 % y un 70 % respecto a un termo eléctrico clásico, convirtiéndose en la mejor mejora para viviendas sin gas.',
    keyTakeaways: [
      'El termo eléctrico trabaja con eficiencia 1:1; la aerotermia ACS multiplica por ~3.',
      'Combinada con horario valle o placas solares, el coste de ducharse cae drásticamente.',
      'Requiere espacio ventilado y desagüe de condensados.',
    ],
    faqs: [
      {
        question: '¿Se amortiza un termo con aerotermia en un piso de 3–4 personas?',
        answer:
          'Sí: cuanto mayor es el gasto de agua caliente familiar, más rápido se recupera la inversión frente a un termo eléctrico tradicional.',
      },
      {
        question: '¿Hace ruido un equipo de aerotermia ACS?',
        answer:
          'Emite un murmullo similar al de un frigorífico moderno, por lo que conviene ubicarlo en lavadero, galería o baño secundario.',
      },
    ],
  },
  {
    slug: 'pc-gamer-vs-portatil',
    title: 'PC sobremesa gamer vs Portátil: cuánto gastan teletrabajando',
    shortTitle: 'PC Gamer vs Portátil',
    description:
      'Compara el coste eléctrico de trabajar o estudiar 8 horas diarias con una torre gaming frente a un ordenador portátil eficiente.',
    roomId: 'despacho',
    applianceAId: 'pc-gamer',
    applianceBId: 'portatil',
    overrideA: { hoursPerDay: 8, daysPerWeek: 5 },
    overrideB: { hoursPerDay: 8, daysPerWeek: 5 },
    upgradeCostEur: 690,
    verdict:
      'Para ofimática, navegación y videollamadas, el portátil consume una fracción mínima de lo que gasta una torre sobremesa gamer.',
    keyTakeaways: [
      'El portátil ronda apenas 1,50–3 €/mes en jornada completa de lunes a viernes.',
      'Una torre gamer en uso mixto multiplica fácilmente por 6–8 ese coste.',
      'También genera menos calor en el despacho durante el verano.',
    ],
    faqs: [
      {
        question: '¿Gasta menos un portátil aunque esté siempre enchufado?',
        answer:
          'Sí: sus procesadores y fuente están optimizados para bajo consumo (15–65 W reales frente a 250–500 W de un sobremesa potente).',
      },
    ],
  },
  {
    slug: 'tv-oled-vs-tv-led',
    title: 'TV OLED 65" vs TV LED 55": diferencia de consumo en €/mes',
    shortTitle: 'TV OLED 65" vs LED 55"',
    description:
      'Analiza cuánto incrementa la factura de la luz un televisor OLED de 65 pulgadas frente a un LED eficiente de 55 pulgadas.',
    roomId: 'salon',
    applianceAId: 'tv-oled-65',
    applianceBId: 'tv-led-55',
    overrideA: { hoursPerDay: 4, daysPerWeek: 7 },
    overrideB: { hoursPerDay: 4, daysPerWeek: 7 },
    upgradeCostEur: 490,
    verdict:
      'El OLED de gran diagonal gasta algo más en escenas HDR brillantes, pero rara vez es el mayor culpable de la factura salvo que esté encendido 8–10 horas diarias.',
    keyTakeaways: [
      'La diferencia suele ser de unos pocos euros al mes.',
      'Activar el sensor de brillo automático recorta cerca de un 18–20 %.',
      'No sustituyas un televisor moderno solo por ahorro eléctrico; prioriza calefacción y cocina.',
    ],
    faqs: [
      {
        question: '¿Consume más una TV OLED con pantallas blancas?',
        answer:
          'Sí, al encender cada píxel de forma independiente, los fondos muy blancos y el modo HDR aumentan los vatios frente a escenas oscuras.',
      },
    ],
  },
  {
    slug: 'radiador-de-aceite-vs-aire-acondicionado',
    title: 'Radiador de aceite vs Aire acondicionado Split en invierno',
    shortTitle: 'Radiador aceite vs A/C',
    description:
      '¿Ahorra realmente el radiador de aceite frente a la bomba de calor? Comparamos euros al mes con datos transparentes.',
    roomId: 'salon',
    applianceAId: 'radiador-aceite',
    applianceBId: 'ac-split',
    overrideA: { hoursPerDay: 5, daysPerWeek: 7, period: 'punta' },
    overrideB: { hoursPerDay: 5, daysPerWeek: 7, period: 'punta' },
    upgradeCostEur: 850,
    verdict:
      'Aunque el radiador de aceite conserva inercia térmica agradable, su consumo sigue siendo efecto Joule (1:1). El split inverter resulta mucho más barato para calentar un salón.',
    keyTakeaways: [
      'La inercia del aceite no crea energía extra: simplemente libera más despacio la electricidad consumida.',
      'El split inverter divide el gasto entre 2 y 3 veces.',
    ],
    faqs: [
      {
        question: '¿Cuándo conviene un radiador de aceite?',
        answer:
          'Para apoyos puntuales muy silenciosos en una habitación pequeña sin instalación de climatización.',
      },
    ],
  },
  {
    slug: 'ventilador-de-techo-vs-aire-acondicionado',
    title: 'Ventilador de techo vs Aire acondicionado: cuánto ahorras en verano',
    shortTitle: 'Ventilador vs A/C Split',
    description:
      'Compara el gasto de refrescar el salón con un ventilador de techo (45 W) frente al aire acondicionado split (1.200 W).',
    roomId: 'salon',
    applianceAId: 'ac-split',
    applianceBId: 'ventilador-techo',
    overrideA: { hoursPerDay: 6, daysPerWeek: 7 },
    overrideB: { hoursPerDay: 6, daysPerWeek: 7 },
    upgradeCostEur: 140,
    verdict:
      'El ventilador de techo consume unas 15 veces menos que un aire acondicionado. Usarlos combinados te permite subir la consigna del A/C 2–3 °C.',
    keyTakeaways: [
      'El ventilador de techo apenas cuesta unos céntimos por jornada.',
      'No enfría el aire, pero crea sensación de frescor inmediata sobre la piel.',
    ],
    faqs: [
      {
        question: '¿Es útil el modo invierno del ventilador de techo?',
        answer:
          'Sí, al girar en sentido inverso a velocidad lenta empuja hacia abajo el aire caliente acumulado en el techo.',
      },
    ],
  },
  {
    slug: 'lampara-halogena-vs-led',
    title: 'Lámpara halógena vs LED: cálculo de ahorro y amortización',
    shortTitle: 'Halógena vs LED',
    description:
      'Descubre lo rápido que se amortiza cambiar una lámpara de pie halógena de 120 W por una bombilla LED equivalente de 18 W.',
    roomId: 'salon',
    applianceAId: 'lampara-halogena',
    applianceBId: 'lampara-pie-led',
    overrideA: { hoursPerDay: 4, daysPerWeek: 7 },
    overrideB: { hoursPerDay: 4, daysPerWeek: 7 },
    upgradeCostEur: 10,
    verdict:
      'El cambio de iluminación halógena a LED es la inversión de ahorro energético más rentable del hogar: ~85 % menos consumo y amortización en muy pocos meses.',
    keyTakeaways: [
      'Una bombilla LED de calidad apenas se calienta y dura muchos años.',
      'Ahorro típico de 2 a 4 € al mes por cada punto halógeno de uso diario.',
    ],
    faqs: [
      {
        question: '¿Cuántos lúmenes necesito para sustituir un halógeno de 120 W?',
        answer:
          'Alrededor de 1.500–1.800 lúmenes, que en LED equivalen normalmente a 15–18 W.',
      },
    ],
  },
  {
    slug: 'hervidor-electrico-vs-microondas',
    title: 'Hervidor eléctrico vs Microondas: ¿qué gasta menos para calentar agua?',
    shortTitle: 'Hervidor vs Microondas',
    description:
      'Comparamos dos de los pequeños electrodomésticos más usados para preparar infusiones o café.',
    roomId: 'cocina',
    applianceAId: 'hervidor',
    applianceBId: 'microondas',
    overrideA: { hoursPerDay: 0.1, daysPerWeek: 7 },
    overrideB: { hoursPerDay: 0.18, daysPerWeek: 7 },
    upgradeCostEur: 35,
    verdict:
      'Para varias tazas de agua, el hervidor eléctrico con la cantidad exacta es ligeramente más rápido y eficiente; además no tiene reloj digital en standby.',
    keyTakeaways: [
      'Ambos tienen un impacto mensual muy bajo.',
      'Llenar el hervidor solo con el agua que necesitas evita malgastar energía.',
    ],
    faqs: [
      {
        question: '¿Consume mucho el hervidor porque es de 2.200 W?',
        answer:
          'No, porque solo está encendido 2 o 3 minutos cada vez.',
      },
    ],
  },
  {
    slug: 'calefactor-bano-vs-toallero-electrico',
    title: 'Calefactor de baño vs Toallero eléctrico: cuál gasta menos',
    shortTitle: 'Calefactor vs Toallero',
    description:
      'Comparativa de gasto mensual en el cuarto de baño entre un calefactor de aire de 2.000 W y un toallero eléctrico de 500 W.',
    roomId: 'bano',
    applianceAId: 'calefactor-bano',
    applianceBId: 'toallero-electrico',
    overrideA: { hoursPerDay: 1.0, daysPerWeek: 7 },
    overrideB: { hoursPerDay: 2.0, daysPerWeek: 7 },
    upgradeCostEur: 160,
    verdict:
      'El toallero eléctrico con temporizador seca toallas y mantiene el baño templado usando una cuarta parte de potencia pico.',
    keyTakeaways: [
      'El calefactor solo compensa en usos muy cortos (10–15 min).',
      'Evita encender calefactor de baño + termo + secador a la vez para no hacer saltar el ICP.',
    ],
    faqs: [
      {
        question: '¿Puedo dejar encendido el toallero todo el día?',
        answer:
          'No es recomendable: programa 1–2 horas tras la ducha para ahorrar sin renunciar a toallas secas.',
      },
    ],
  },
  {
    slug: 'frigorifico-americano-vs-combi',
    title: 'Frigorífico americano vs Combi estándar: coste anual de luz',
    shortTitle: 'Frigo americano vs Combi',
    description:
      'Diferencia en kWh/año y euros entre una nevera americana de doble puerta y un frigorífico combi eficiente.',
    roomId: 'cocina',
    applianceAId: 'frigo-americano',
    applianceBId: 'frigo-combi',
    overrideA: { hoursPerDay: 24, daysPerWeek: 7 },
    overrideB: { hoursPerDay: 24, daysPerWeek: 7 },
    upgradeCostEur: 620,
    verdict:
      'El frigorífico americano consume sensiblemente más electricidad las 24 horas. Si no necesitas su volumen extra ni dispensador de hielo, un combi clase A–C es bastante más barato de mantener.',
    keyTakeaways: [
      'Es un aparato funcionando 8.760 horas al año: cada vatio de diferencia se nota.',
      'Mantener la temperatura a 5 °C / -18 °C reduce el consumo sin perder conservación.',
    ],
    faqs: [
      {
        question: '¿Gasta más el dispensador de hielo?',
        answer:
          'Sí, la fabricación automática de hielo y la apertura de ese compartimento incrementan el trabajo del compresor.',
      },
    ],
  },
  {
    slug: 'wallbox-valle-vs-punta',
    title: 'Cargar coche eléctrico (Wallbox): hora Valle vs hora Punta',
    shortTitle: 'Wallbox Valle vs Punta',
    description:
      'Calcula el enorme ahorro mensual de programar tu cargador Wallbox 7,4 kW en franja Valle (00–08 h) frente a cargar en Punta.',
    roomId: 'lavadero',
    applianceAId: 'wallbox-ev',
    applianceBId: 'wallbox-ev',
    overrideA: { label: 'Wallbox en Punta', hoursPerDay: 2.5, daysPerWeek: 3, period: 'punta' },
    overrideB: { label: 'Wallbox en Valle', hoursPerDay: 2.5, daysPerWeek: 3, period: 'valle' },
    upgradeCostEur: 50,
    verdict:
      'Programar la carga en horario valle (00:00–08:00 y fines de semana) suele recortar a menos de la mitad el coste por cada 100 km eléctricos sin gastar un euro en hardware extra.',
    keyTakeaways: [
      'Es el mayor ahorro horario posible en una vivienda con coche eléctrico.',
      'Además evita superar tu potencia contratada punta.',
    ],
    faqs: [
      {
        question: '¿Puedo tener una potencia más alta en valle solo para el coche?',
        answer:
          'Sí, la tarifa 2.0TD permite contratar una potencia distinta para valle y punta.',
      },
    ],
  },
  {
    slug: 'robot-de-cocina-vs-vitroceramica',
    title: 'Robot de cocina vs Vitrocerámica: ¿cuál ahorra más electricidad?',
    shortTitle: 'Robot cocina vs Vitro',
    description:
      'Comparativa de gasto energético entre cocinar un guiso con un robot de cocina cerrado y hacerlo en vitrocerámica.',
    roomId: 'cocina',
    applianceAId: 'vitro',
    applianceBId: 'robot-cocina',
    overrideA: { hoursPerDay: 1.0, daysPerWeek: 5 },
    overrideB: { hoursPerDay: 0.9, daysPerWeek: 5 },
    upgradeCostEur: 350,
    verdict:
      'El vaso cerrado y aislado del robot de cocina concentra el calor y suele ahorrar energía frente a una vitrocerámica radiante tradicional.',
    keyTakeaways: [
      'La cocción multinivel al vapor permite preparar varios platos a la vez.',
      'No sustituye por completo a una placa si cocinas raciones muy grandes.',
    ],
    faqs: [
      {
        question: '¿Ahorra más un robot de cocina o una placa de inducción?',
        answer:
          'Para guisos largos y cremas están muy igualados, aunque el robot destaca al aprovechar el vapor vertical.',
      },
    ],
  },
  {
    slug: 'plancha-vapor-vs-centro-planchado',
    title: 'Plancha de vapor vs Centro de planchado: consumo mensual',
    shortTitle: 'Plancha vs Centro planchado',
    description:
      'Comparamos el consumo eléctrico entre una plancha doméstica convencional y un centro de planchado con caldera.',
    roomId: 'lavadero',
    applianceAId: 'centro-planchado',
    applianceBId: 'plancha-vapor',
    overrideA: { hoursPerDay: 0.45, daysPerWeek: 3 },
    overrideB: { hoursPerDay: 0.65, daysPerWeek: 3 },
    upgradeCostEur: 65,
    verdict:
      'El consumo total suele quedar muy parejo porque el centro de planchado tiene mayor potencia pico pero reduce el tiempo necesario para planchar la misma ropa.',
    keyTakeaways: [
      'El verdadero truco está en tender bien la ropa y planchar por tandas seguidas.',
      'Ten en cuenta la potencia pico si tienes 3,45 kW contratados.',
    ],
    faqs: [
      {
        question: '¿Hace saltar el ICP un centro de planchado?',
        answer:
          'Tiene picos de 2.400–2.800 W: evita usarlo simultáneamente con el horno o la secadora.',
      },
    ],
  },
  {
    slug: 'estufa-pellets-vs-radiador-electrico',
    title: 'Estufa de pellets (consumo eléctrico) vs Radiador eléctrico',
    shortTitle: 'Pellets vs Radiador',
    description:
      'Compara el gasto eléctrico en tu recibo de luz de una estufa de pellets frente a un radiador eléctrico (recuerda sumar los sacos de pellets aparte).',
    roomId: 'salon',
    applianceAId: 'radiador-elec',
    applianceBId: 'estufa-pellets',
    overrideA: { hoursPerDay: 6, daysPerWeek: 7, period: 'punta' },
    overrideB: { hoursPerDay: 6, daysPerWeek: 7, period: 'auto' },
    upgradeCostEur: 1450,
    verdict:
      'En el recibo de electricidad la estufa de pellets gasta apenas un 5–10 % de un radiador eléctrico porque solo alimenta ventiladores y tornillo. Recuerda añadir aparte el coste de la biomasa.',
    keyTakeaways: [
      'Excelente opción para no saturar la potencia contratada (ICP).',
      'Combina bien con viviendas rurales o con espacio para almacenar sacos.',
    ],
    faqs: [
      {
        question: '¿Funciona una estufa de pellets si se va la luz?',
        answer:
          'No, necesita alimentación eléctrica (~100 W) para la electrónica, el sinfín y el ventilador.',
      },
    ],
  },
  {
    slug: 'lavadora-eco-vs-normal',
    title: 'Lavadora en modo Eco 30 °C vs Lavado normal 60 °C',
    shortTitle: 'Lavadora Eco vs Normal',
    description:
      'Comprueba cuánto ahorras al mes simplemente activando el botón Eco en tu lavadora actual sin invertir un euro.',
    roomId: 'lavadero',
    applianceAId: 'lavadora',
    applianceBId: 'lavadora',
    overrideA: { label: 'Lavadora normal (60 °C)', ecoMode: false, period: 'punta' },
    overrideB: { label: 'Lavadora Eco (30 °C, valle)', ecoMode: true, period: 'valle' },
    upgradeCostEur: 1,
    verdict:
      'Activar el modo Eco y lavar en franja valle puede recortar más del 50 % del coste por lavado sin comprar ningún electrodoméstico nuevo.',
    keyTakeaways: [
      'Calentar agua supone alrededor del 85 % de la energía del ciclo.',
      'Los detergentes actuales limpian igual de bien a 30 °C en ropa diaria.',
    ],
    faqs: [
      {
        question: '¿Por qué tarda más tiempo el programa Eco?',
        answer:
          'Usa menos temperatura durante más tiempo de remojo y agitación para compensar con un menor gasto energético.',
      },
    ],
  },
  {
    slug: 'lavavajillas-eco-vs-normal',
    title: 'Lavavajillas en programa Eco vs Intensivo: ahorro anual',
    shortTitle: 'Lavavajillas Eco vs Normal',
    description:
      'Calcula la diferencia real entre poner el lavavajillas en hora punta sin Eco y programarlo en Eco durante la franja valle.',
    roomId: 'cocina',
    applianceAId: 'lavavajillas',
    applianceBId: 'lavavajillas',
    overrideA: { label: 'Lavavajillas intensivo (punta)', ecoMode: false, period: 'punta' },
    overrideB: { label: 'Lavavajillas Eco (valle)', ecoMode: true, period: 'valle' },
    upgradeCostEur: 1,
    verdict:
      'Un gesto gratis con impacto directo: poner el lavavajillas en Eco y a las 00:00 h ahorra decenas de euros al año.',
    keyTakeaways: [
      'Solo el modo Eco ya reduce cerca de un 32 % el consumo del ciclo.',
      'Evita prelavar a mano con agua caliente antes de cargarlo.',
    ],
    faqs: [
      {
        question: '¿Seca peor el modo Eco?',
        answer:
          'Abrir un poco la puerta al terminar el ciclo deja salir el vapor y seca la vajilla perfectamente sin energía extra.',
      },
    ],
  },
  {
    slug: 'cafetera-capsulas-vs-superautomatica',
    title: 'Cafetera de cápsulas vs Superautomática: consumo eléctrico',
    shortTitle: 'Cápsulas vs Superautomática',
    description:
      'Comparamos el consumo en electricidad de ambos tipos de cafetera en un hogar cafetero diario.',
    roomId: 'cocina',
    applianceAId: 'cafetera-superautomatica',
    applianceBId: 'cafetera-capsulas',
    overrideA: { hoursPerDay: 0.25, daysPerWeek: 7 },
    overrideB: { hoursPerDay: 0.2, daysPerWeek: 7 },
    upgradeCostEur: 90,
    verdict:
      'En factura de luz ambas consumen prácticamente lo mismo (pocos céntimos al mes). La diferencia económica real está en el precio del café en grano frente a las cápsulas.',
    keyTakeaways: [
      'Configura el autoapagado rápido en ambas.',
      'Ahorro principal: coste por taza de café en grano y menos envases.',
    ],
    faqs: [
      {
        question: '¿Ahorra electricidad desenchufar la cafetera?',
        answer:
          'Elimina sus ~2 W de standby, unos pocos euros al año.',
      },
    ],
  },
  {
    slug: 'deshumidificador-vs-aire-acondicionado',
    title: 'Deshumidificador vs Aire acondicionado en modo Dry',
    shortTitle: 'Deshumidificador vs A/C',
    description:
      'Analizamos el consumo de mantener a raya la humedad en el lavadero o salón con un deshumidificador frente al split.',
    roomId: 'lavadero',
    applianceAId: 'ac-split',
    applianceBId: 'deshumidificador',
    overrideA: { hoursPerDay: 4, daysPerWeek: 6 },
    overrideB: { hoursPerDay: 4, daysPerWeek: 6 },
    upgradeCostEur: 220,
    verdict:
      'Para quitar humedad o secar colada en interior, el deshumidificador con higrostato suele consumir bastante menos que el aire acondicionado.',
    keyTakeaways: [
      'Ajústalo al 50–55 % para que se pare solo cuando alcance el objetivo.',
      'Cierra puertas y ventanas de la estancia mientras trabaja.',
    ],
    faqs: [
      {
        question: '¿Ayuda un deshumidificador a secar ropa en invierno?',
        answer:
          'Sí, y suele ser más barato que usar una secadora de condensación antigua.',
      },
    ],
  },
  {
    slug: 'proyector-vs-tv-oled',
    title: 'Proyector Home Cinema vs TV OLED 65": cuál gasta menos',
    shortTitle: 'Proyector vs TV OLED',
    description:
      'Compara el gasto de ver películas cada noche con un proyector doméstico de lámpara frente a un televisor OLED de 65".',
    roomId: 'salon',
    applianceAId: 'proyector-led',
    applianceBId: 'tv-oled-65',
    overrideA: { hoursPerDay: 3, daysPerWeek: 6 },
    overrideB: { hoursPerDay: 3, daysPerWeek: 6 },
    upgradeCostEur: 900,
    verdict:
      'El televisor OLED de 65" suele gastar menos electricidad que un proyector de lámpara tradicional, especialmente si activas el modo brillo Eco.',
    keyTakeaways: [
      'El proyector en modo Eco reduce cerca de un 28 % su consumo.',
      'Para cine ocasional de fin de semana la diferencia en euros es mínima.',
    ],
    faqs: [
      {
        question: '¿Los proyectores láser consumen menos que los de lámpara?',
        answer:
          'Sí, suelen ser más eficientes y no sufren la misma degradación de bombilla.',
      },
    ],
  },
  {
    slug: 'horno-vs-microondas',
    title: 'Horno eléctrico vs Microondas: cuánto ahorras al recalentar',
    shortTitle: 'Horno vs Microondas',
    description:
      'Comparativa directa del consumo energético por uso entre recalentar comida en el horno o en el microondas.',
    roomId: 'cocina',
    applianceAId: 'horno-elec',
    applianceBId: 'microondas',
    overrideA: { hoursPerDay: 0.4, daysPerWeek: 7 },
    overrideB: { hoursPerDay: 0.2, daysPerWeek: 7 },
    upgradeCostEur: 120,
    verdict:
      'Para calentar platos o descongelar, el microondas consume una fracción del gasto del horno al no necesitar calentar el aire de toda la cavidad.',
    keyTakeaways: [
      'Reserva el horno para asados o cocciones múltiples en una sola bandeja.',
      'Recuerda el pequeño standby del reloj del microondas.',
    ],
    faqs: [
      {
        question: '¿Se nota realmente no usar el horno para gratinar o calentar?',
        answer:
          'Sí: cada 20 minutos de horno equivalen fácilmente a varios días de uso normal del microondas.',
      },
    ],
  },
  {
    slug: 'congelador-vertical-vs-arcon',
    title: 'Congelador vertical vs Arcón congelador: cuál es más eficiente',
    shortTitle: 'Congel. vertical vs Arcón',
    description:
      'Descubre la diferencia de consumo 24/7 entre un congelador vertical de cajones y un arcón horizontal en el garaje.',
    roomId: 'lavadero',
    applianceAId: 'congelador-vertical',
    applianceBId: 'arcon-congelador',
    overrideA: { hoursPerDay: 24, daysPerWeek: 7 },
    overrideB: { hoursPerDay: 24, daysPerWeek: 7 },
    upgradeCostEur: 310,
    verdict:
      'El arcón congelador pierde menos aire frío al abrir la tapa superior y suele ofrecer mejor eficiencia a igualdad de litros.',
    keyTakeaways: [
      'Ideal para trasteros, lavaderos o garajes frescos.',
      'Evita la escarcha superior a 3 mm en ambos tipos.',
    ],
    faqs: [
      {
        question: '¿Por qué el arcón consume menos?',
        answer:
          'El aire frío es más denso y permanece abajo cuando abres la tapa horizontal; en uno vertical se escapa hacia el suelo.',
      },
    ],
  },
  {
    slug: 'consola-vs-pc-gamer',
    title: 'Videoconsola vs PC Gamer: cuánto cuesta jugar al mes',
    shortTitle: 'Consola vs PC Gamer',
    description:
      'Calcula cuánto cuesta jugar 3 horas al día con una videoconsola de última generación frente a una torre gaming.',
    roomId: 'salon',
    applianceAId: 'pc-gamer',
    applianceBId: 'consola',
    overrideA: { hoursPerDay: 3, daysPerWeek: 6 },
    overrideB: { hoursPerDay: 3, daysPerWeek: 6 },
    upgradeCostEur: 450,
    verdict:
      'La videoconsola está optimizada con un techo energético mucho más bajo (~180 W frente a 350–550 W reales en una torre gamer), ahorrando dinero cada mes.',
    keyTakeaways: [
      'Desactiva el reposo rápido de la consola para evitar los 10 W de standby 24/7.',
      'En PC, limitar los fotogramas por segundo (FPS) reduce mucho los vatios.',
    ],
    faqs: [
      {
        question: '¿Cuánto gasta una consola en modo reposo al mes?',
        answer:
          'Alrededor de 10 W constantes equivalen a unos 7,2 kWh/mes (entre 1,20 y 2,20 € según tarifa).',
      },
    ],
  },
  {
    slug: 'manta-electrica-vs-radiador-dormitorio',
    title: 'Manta eléctrica vs Radiador en dormitorio: ahorro en invierno',
    shortTitle: 'Manta eléctrica vs Radiador',
    description:
      'Comparativa de coste para dormir calentito en invierno: manta eléctrica (110 W) frente a radiador eléctrico de dormitorio (1.200 W).',
    roomId: 'despacho',
    applianceAId: 'radiador-dormitorio',
    applianceBId: 'manta-electrica',
    overrideA: { hoursPerDay: 4, daysPerWeek: 7, period: 'valle' },
    overrideB: { hoursPerDay: 2, daysPerWeek: 7, period: 'valle' },
    upgradeCostEur: 45,
    verdict:
      'Precalentar la cama con una manta eléctrica ahorra más del 90 % respecto a tener encendido un radiador eléctrico durante varias horas.',
    keyTakeaways: [
      'Calentar a la persona siempre es muchísimo más barato que calentar todo el aire de la habitación.',
      'La inversión (~45 €) suele amortizarse en una sola semana fría.',
    ],
    faqs: [
      {
        question: '¿Es seguro dejar la manta eléctrica encendida al dormir?',
        answer:
          'Lo más recomendable y económico es usar modelos con temporizador automático o apagarla antes de dormirse.',
      },
    ],
  },
  {
    slug: 'frigorifico-clase-a-vs-g',
    title: 'Frigorífico combi clase A vs clase G: cuánto ahorras en 10 años',
    shortTitle: 'Frigorífico clase A vs G',
    description:
      'Calcula el ahorro real al sustituir una nevera antigua de etiqueta G por un frigorífico combi moderno clase A funcionando las 24 horas.',
    roomId: 'cocina',
    applianceAId: 'frigo-combi',
    applianceBId: 'frigo-combi',
    overrideA: { label: 'Frigo antiguo (Clase G)', energyClass: 'G', hoursPerDay: 24, daysPerWeek: 7 },
    overrideB: { label: 'Frigo nuevo (Clase A)', energyClass: 'A', hoursPerDay: 24, daysPerWeek: 7 },
    upgradeCostEur: 620,
    verdict:
      'Al trabajar 8.760 horas al año, pasar de un frigorífico antiguo clase G a un clase A reduce casi a la mitad su gasto eléctrico y ahorra cientos de euros en su vida útil.',
    keyTakeaways: [
      'Factor eficiencia: clase A (0,72) frente a clase G (1,40).',
      'Mantén el congelador sin escarcha para conservar el ahorro.',
    ],
    faqs: [
      {
        question: '¿Compensa jubilar una nevera que aún funciona?',
        answer:
          'Si tiene más de 12–15 años y las gomas no cierran bien, el ahorro anual suele justificar el cambio.',
      },
    ],
  },
  {
    slug: 'aire-acondicionado-dormitorio-vs-radiador-dormitorio',
    title: 'A/C Split dormitorio vs Radiador eléctrico dormitorio',
    shortTitle: 'A/C dormit. vs Radiador',
    description:
      'Compara cuánto cuesta climatizar una habitación de 12 m² con un split inverter frente a un radiador eléctrico portátil.',
    roomId: 'despacho',
    applianceAId: 'radiador-dormitorio',
    applianceBId: 'ac-dormitorio',
    overrideA: { hoursPerDay: 5, daysPerWeek: 7, period: 'punta' },
    overrideB: { hoursPerDay: 5, daysPerWeek: 7, period: 'punta' },
    upgradeCostEur: 750,
    verdict:
      'El split inverter de dormitorio gasta menos de la mitad que un radiador eléctrico para calentar la misma estancia y además te refrigera en verano.',
    keyTakeaways: [
      'Si teletrabajas en esa habitación, el ahorro se multiplica todo el invierno.',
    ],
    faqs: [
      {
        question: '¿Hace mucho ruido un split en el dormitorio?',
        answer:
          'Los modelos modernos en modo Sleep/Quiet rondan los 19–21 dB, apenas perceptibles.',
      },
    ],
  },
  {
    slug: 'toallero-electrico-vs-radiador-de-aceite',
    title: 'Toallero eléctrico vs Radiador de aceite: comparativa de consumo',
    shortTitle: 'Toallero vs Radiador aceite',
    description:
      'Descubre qué opción consume menos electricidad para mantener el baño agradable y secar toallas en invierno.',
    roomId: 'bano',
    applianceAId: 'radiador-aceite',
    applianceBId: 'toallero-electrico',
    overrideA: { hoursPerDay: 3, daysPerWeek: 7 },
    overrideB: { hoursPerDay: 3, daysPerWeek: 7 },
    upgradeCostEur: 160,
    verdict:
      'El toallero eléctrico de 500 W utiliza mucha menos potencia que un radiador de aceite de 1.500 W y además seca las toallas sin ocupar suelo.',
    keyTakeaways: [
      'Ideal para baños pequeños con temporizador de 1–2 horas.',
    ],
    faqs: [
      {
        question: '¿El toallero calienta un baño grande?',
        answer:
          'Sirve como apoyo y secatoallas; en baños grandes sin calefacción central conviene apoyo extra puntual.',
      },
    ],
  },
  {
    slug: 'extractor-bano-vs-deshumidificador',
    title: 'Extractor de baño vs Deshumidificador: qué gasta menos contra la humedad',
    shortTitle: 'Extractor vs Deshumidificador',
    description:
      'Comparativa de coste mensual para evitar condensación y moho en baños interiores o lavaderos.',
    roomId: 'bano',
    applianceAId: 'deshumidificador',
    applianceBId: 'extractor-bano',
    overrideA: { hoursPerDay: 3, daysPerWeek: 7 },
    overrideB: { hoursPerDay: 2, daysPerWeek: 7 },
    upgradeCostEur: 45,
    verdict:
      'Para extraer el vapor tras la ducha, el extractor de 30 W cuesta céntimos al mes frente al consumo bastante mayor de un deshumidificador de compresor.',
    keyTakeaways: [
      'Reserva el deshumidificador para estancias cerradas con humedad persistente o secado de ropa.',
    ],
    faqs: [
      {
        question: '¿Es mejor un extractor con sensor de humedad?',
        answer:
          'Sí, se enciende y apaga automáticamente cuando la humedad relativa vuelve al nivel normal.',
      },
    ],
  },
];

export function getComparisonBySlug(slug: string): ComparisonDef | undefined {
  return COMPARISONS.find((c) => c.slug === slug);
}

export function getComparisonsForAppliance(applianceId: string): ComparisonDef[] {
  return COMPARISONS.filter(
    (c) => c.applianceAId === applianceId || c.applianceBId === applianceId
  );
}
