// GENERADO por tools/build-content.mjs — no editar a mano. Ficha pública: sin lecturas, preguntas ni talleres de los cursos pagos.
export const LEGAL_CATEGORIES = {
  "prevencion_sst": {
    "id": "prevencion_sst",
    "label": "Prevención SST / Formación Técnica General",
    "badgeClass": "iui-badge-primary",
    "description": "Formación teórica complementaria en prevención de riesgos laborales (Decreto 1072 de 2015, Res. 0312 de 2019). Requiere cierre práctico en sitio y permiso de trabajo de la empresa antes de operar."
  },
  "gestion_sst": {
    "id": "gestion_sst",
    "label": "Comités y Gestión del SG-SST",
    "badgeClass": "iui-badge-success",
    "description": "Formación para integrantes de comités y responsables del SG-SST. Complementa la capacitación que deben brindar el empleador y la ARL; no reemplaza la conformación formal del comité ni sus actas."
  },
  "regimen_especial": {
    "id": "regimen_especial",
    "label": "Marco Normativo Especial (Requiere Aval / Práctica Reglamentada)",
    "badgeClass": "iui-badge-warning",
    "description": "Este curso entrega fundamentación teórica preventiva, pero en Colombia su ejercicio legal o certificación habilitante puede exigir entidad avalada, práctica presencial o examen médico específico (ej. Res. 4272/2021 Alturas, Res. 2674/2013 Alimentos, Decreto 1079/2015 Mercancías Peligrosas)."
  }
};

export const COURSES = [
  {
    "id": "loto-bloqueo",
    "title": "Etiquetado y Bloqueo de Energías Peligrosas (LOTO)",
    "hours": 4,
    "category": "prevencion_sst",
    "regulation": "Decreto 1072 de 2015, Res. 0312 de 2019, Res. 2400 de 1979, RETIE (Res. 40117 de 2024); referencias: OSHA 29 CFR 1910.147, ANSI/ASSP Z244.1, ISO 14118",
    "legalNotice": "Formación teórica en control de energías peligrosas. No reemplaza el entrenamiento práctico en sitio con el procedimiento específico de cada máquina, ni la autorización del empleador. Las mediciones eléctricas solo las hace personal calificado.",
    "summary": "Por qué el botón de paro no protege, cómo identificar y liberar cada energía, los dispositivos de bloqueo, el procedimiento de 6 pasos, la verificación de energía cero, el bloqueo grupal, las excepciones, el programa LOTO de la planta y cómo escribir el procedimiento de un equipo real. Incluye talleres aplicados a su planta y un proyecto final.",
    "fieldCase": "Un técnico detuvo una banda transportadora con el botón de paro de emergencia y no puso candado en el seccionador. Mientras él revisaba un rodillo, otro operario, que no sabía que había una intervención, reinició la banda desde el tablero y le atrapó la mano.",
    "failureAnalysis": "Falla raíz: se usó el botón de paro (un control de mando) como si fuera un aislamiento de energía, y no existía comunicación entre quien intervenía y quien operaba el tablero.",
    "onSiteClosure": "Práctica en campo: con el procedimiento específico de un equipo real de su planta, aplicar un bloqueo grupal con caja de candados, liberar la energía residual, comprobar energía cero y registrar la intervención en el formato de la empresa, bajo supervisión.",
    "image": "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1000&q=80",
    "modules": [
      {
        "title": "Por qué existe LOTO: apagado no es lo mismo que aislado",
        "keyPoints": [
          "El botón de paro controla; no aísla. Solo el aislamiento físico con candado protege."
        ]
      },
      {
        "title": "Marco normativo en Colombia y referencias internacionales",
        "keyPoints": [
          "El Decreto 1072 de 2015 obliga a identificar peligros y aplicar controles por jerarquía; LOTO es control de ingeniería más administrativo."
        ]
      },
      {
        "title": "Las energías peligrosas y la energía residual",
        "keyPoints": [
          "Identifique todas las fuentes: eléctrica, neumática, hidráulica, gravitacional, mecánica, térmica y química."
        ]
      },
      {
        "title": "Dispositivos de bloqueo y etiquetado",
        "keyPoints": [
          "Una persona, un candado, una llave: el candado personal no se presta ni se comparte."
        ]
      },
      {
        "title": "El procedimiento LOTO en 6 pasos",
        "keyPoints": [
          "Los 6 pasos: preparar, apagar, aislar, bloquear y etiquetar, liberar la energía residual y verificar energía cero."
        ]
      },
      {
        "title": "Verificación de energía cero y retiro del bloqueo",
        "keyPoints": [
          "Verificar: intentar el arranque desde todos los controles, regresarlos a apagado y medir con instrumento."
        ]
      },
      {
        "title": "Situaciones especiales: bloqueo grupal, cambio de turno, contratistas y pruebas",
        "keyPoints": [
          "En la caja de bloqueo grupal, cada trabajador pone su candado personal; las llaves no salen mientras quede uno."
        ]
      },
      {
        "title": "El programa LOTO de la empresa",
        "keyPoints": [
          "El programa incluye procedimiento general, inventario, procedimientos por equipo, dispositivos, capacitación e inspección periódica."
        ]
      },
      {
        "title": "Cómo se escribe el procedimiento específico de un equipo",
        "keyPoints": [
          "El procedimiento específico dice cómo se aísla una máquina concreta: fuentes, puntos, dispositivos, liberación y verificación."
        ]
      },
      {
        "title": "Energías no eléctricas: neumática, hidráulica, vapor, gravedad y resortes",
        "keyPoints": [
          "Bloquear el tablero no controla el aire, el aceite, el vapor ni la gravedad."
        ]
      },
      {
        "title": "Excepciones: equipos con enchufe, servicio menor y trabajos que necesitan energía",
        "keyPoints": [
          "Enchufe desconectado vale como aislamiento solo bajo control exclusivo de quien interviene."
        ]
      },
      {
        "title": "Inspección periódica, indicadores y cultura LOTO",
        "keyPoints": [
          "Cada procedimiento se inspecciona al menos una vez al año, observando su aplicación real."
        ]
      },
      {
        "title": "Máquinas automatizadas, PLC, robots y paradas de seguridad",
        "keyPoints": [
          "Detener la máquina desde la pantalla o el PLC no la aísla: el software no se puede bloquear."
        ]
      },
      {
        "title": "LOTO en la industria de alimentos: limpieza, desatasques y equipos de empaque",
        "keyPoints": [
          "Limpiezas que exigen quitar guardas o meter las manos se hacen con el equipo bloqueado, también por el personal de aseo."
        ]
      },
      {
        "title": "Equipos móviles, vehículos y sistemas de servicios",
        "keyPoints": [
          "Equipos móviles: implemento abajo, freno, motor apagado, llave en poder de quien trabaja y soportes mecánicos si hay algo elevado."
        ]
      },
      {
        "title": "Liderazgo, entrenamiento y comunicación del programa LOTO",
        "keyPoints": [
          "Se entrenan tres grupos: autorizados (aplican el bloqueo), afectados (operan el equipo) y otros (personal de paso)."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "project": {}
  },
  {
    "id": "loto-operarios",
    "title": "LOTO para Operarios: Bloqueo Seguro en Palabras Sencillas",
    "hours": 1,
    "category": "prevencion_sst",
    "regulation": "Decreto 1072 de 2015, Res. 0312 de 2019; referencia: OSHA 1910.147",
    "legalNotice": "Formación teórica básica para operarios y personal afectado. No autoriza a aplicar bloqueos como trabajador autorizado: para eso se requiere el curso completo de LOTO, el entrenamiento práctico en su planta y la autorización de su empresa.",
    "summary": "Por qué una máquina apagada todavía puede herir, qué significan el candado y la tarjeta, qué debe hacer usted cuando ve una máquina bloqueada, cómo avisar antes de limpiar o destrabar, y qué nunca se hace.",
    "fieldCase": "Andrés, operario de una envasadora, vio que la máquina se atascó. La detuvo con el botón de paro y metió la mano para sacar un empaque. Un compañero, desde el otro lado, no lo vio y oprimió arrancar. La máquina le atrapó dos dedos.",
    "failureAnalysis": "El botón de paro no protege: cualquiera puede volver a arrancar la máquina. Andrés debía avisar al técnico para que la bloqueara con candado, o usar la herramienta y el procedimiento de destrabe que su empresa tiene aprobados.",
    "onSiteClosure": "En su planta: pídale a su supervisor que le muestre una máquina bloqueada con candado y tarjeta, dónde están los puntos de bloqueo de su máquina y cuál es el procedimiento para destrabarla o limpiarla.",
    "image": "",
    "modules": [
      {
        "title": "Apagada no es lo mismo que segura",
        "keyPoints": [
          "Una máquina quieta puede arrancar en cualquier momento."
        ]
      },
      {
        "title": "Las energías que lastiman",
        "keyPoints": [
          "Las máquinas tienen electricidad, aire, aceite, peso, calor y resortes."
        ]
      },
      {
        "title": "El candado y la tarjeta: qué significan",
        "keyPoints": [
          "Candado y tarjeta quieren decir: hay alguien trabajando aquí."
        ]
      },
      {
        "title": "Cuando la máquina se atasca",
        "keyPoints": [
          "En un atasco no se mete la mano con la máquina solo en pausa."
        ]
      },
      {
        "title": "Limpieza y cambios de formato",
        "keyPoints": [
          "Antes de limpiar o cambiar formato, vea el candado puesto."
        ]
      },
      {
        "title": "Cuando otros trabajan en su máquina",
        "keyPoints": [
          "Usted es persona afectada: respeta el bloqueo aunque no lo aplique."
        ]
      },
      {
        "title": "Señales de peligro: cuándo parar y avisar",
        "keyPoints": [
          "Pare y avise si alguien trabaja dentro de una máquina sin candado."
        ]
      },
      {
        "title": "Repaso: las 8 reglas del operario",
        "keyPoints": [
          "Apagado no es seguro: pregunte siempre por el candado."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "trabajo-caliente",
    "title": "Seguridad en Trabajo en Caliente",
    "hours": 4,
    "category": "prevencion_sst",
    "regulation": "Decreto 1072 de 2015, Res. 0312 de 2019, Res. 2400 de 1979; referencia: NFPA 51B",
    "legalNotice": "Formación teórica en prevención de incendios y explosiones durante trabajos en caliente. No reemplaza el permiso de trabajo de la empresa, el entrenamiento práctico con el detector de gases ni la autorización de quien aprueba el permiso.",
    "summary": "Por qué el trabajo en caliente causa incendios, quién responde por él, cómo evaluar el área y medir gases, cómo preparar recipientes, el permiso, los controles durante el trabajo y la vigilancia posterior; además, paneles y aislamientos combustibles, equipos de oxicorte y arco, áreas designadas y sistemas contra incendio, y cómo auditar el programa. Incluye talleres aplicados a su planta y un proyecto final.",
    "fieldCase": "Al cortar con pulidora una tubería \"aparentemente vacía\", los vapores residuales de un solvente dentro del ducto alcanzaron el rango inflamable y provocaron una explosión que lanzó la tapa de la tubería contra el técnico.",
    "failureAnalysis": "Falla raíz: no se aisló, limpió ni purgó la tubería, y no se midió la atmósfera inflamable antes de cortar. Se confió en que \"estaba vacía\".",
    "onSiteClosure": "Práctica en su empresa: diligenciar un permiso de trabajo en caliente real con quien autoriza, verificar el detector de gases con una prueba de respuesta, medir la atmósfera del área y participar como vigía durante y después de un trabajo supervisado.",
    "image": "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1000&q=80",
    "checklist": [
      "Evalué si el trabajo se puede hacer en frío o llevar la pieza al taller.",
      "Retiré o protegí con mantas ignífugas los combustibles en un radio de 11 metros, incluidos los niveles inferiores.",
      "Tapé aberturas, rejillas y ductos por donde puedan pasar chispas.",
      "Tuberías y recipientes: aislados, vaciados, limpios, purgados y medidos.",
      "Medí la atmósfera con un detector verificado y la medición quedó en el permiso."
    ],
    "retos": [
      {
        "situation": "Debes cortar una tubería con pulidora. El supervisor dice que \"ya está vacía, la usaron con agua la semana pasada\", pero no sabes qué llevaba antes. No hay permiso firmado ni medición.",
        "decision": "Detengo la tarea, pido el permiso y confirmo qué contuvo la tubería, que esté aislada, limpia y purgada, y que se mida la atmósfera interior antes de cortar.",
        "safe": true,
        "why": "Decisión correcta. Preparar y medir la tubería es lo que evita la explosión."
      },
      {
        "situation": "Debes cortar una tubería con pulidora. El supervisor dice que \"ya está vacía, la usaron con agua la semana pasada\", pero no sabes qué llevaba antes. No hay permiso firmado ni medición.",
        "decision": "Corto con cuidado: si llevaba agua, no hay peligro.",
        "safe": false,
        "why": "Decisión insegura. Sin saber qué contuvo, sin aislamiento ni medición, puede haber vapores inflamables, como en el caso del curso."
      },
      {
        "situation": "Estás soldando cerca de una canaleta de cables. Hay una mampara metálica, pero detrás de ella ves cartones de empaque, y el vigía se fue a buscar un repuesto que pidió el mantenimiento.",
        "decision": "Detengo el trabajo hasta que el vigía regrese y hasta retirar o cubrir con manta ignífuga los cartones y proteger la canaleta.",
        "safe": true,
        "why": "Decisión correcta. El trabajo se suspende si el vigía se retira o si aparece combustible sin proteger."
      }
    ],
    "modules": [
      {
        "title": "Qué es el trabajo en caliente y por qué causa incendios",
        "content": "\n        <p><strong>Trabajo en caliente</strong> es toda actividad que produce llamas, chispas o calor suficiente para encender un material: soldadura por arco y con gas, oxicorte, corte y esmerilado con pulidora, uso de sopletes, termofusión, calentamiento de piezas y algunos trabajos de impermeabilización con llama.</p>\n        <p><strong>Cómo se produce el fuego.</strong> Para que haya fuego se necesitan tres elementos al mismo tiempo: <strong>combustible</strong> (cartón, madera, plástico, polvo, vapores de solventes, gas), <strong>oxígeno</strong> (el del aire es suficiente) y una <strong>fuente de calor</strong>. El trabajo en caliente aporta la fuente de calor en un lugar donde casi siempre hay combustible y oxígeno. Cuando además se mantiene la reacción en cadena, se habla del tetraedro del fuego.</p>\n        <p><strong>Por qué es tan traicionero:</strong></p>\n        <ul>\n          <li><strong>Las chispas viajan lejos.</strong> Las partículas de esmerilado y la escoria de oxicorte pueden recorrer más de 10 metros, rebotar y caer por rejillas, grietas o ductos a otros pisos.</li>\n          <li><strong>El calor se conduce.</strong> Una tubería o una pared metálica calentada puede encender un material que está al otro lado, fuera de la vista del soldador.</li>\n          <li><strong>El fuego puede empezar tarde.</strong> Una escoria caliente dentro de un cartón, un aislamiento o una pila de trapos puede arder sin llama durante decenas de minutos antes de que aparezca el incendio, cuando ya todos se fueron.</li>\n          <li><strong>Los vapores no se ven.</strong> Un tanque, una tubería o un drenaje con residuos de combustible puede contener una mezcla explosiva aunque parezca vacío y limpio.</li>\n        </ul>\n        <p><strong>Dónde ocurre la mayoría de los accidentes.</strong> No en el taller de soldadura, que está preparado para eso, sino en las intervenciones de mantenimiento <em>fuera</em> del taller: en bodegas, techos, cuartos técnicos, tanques y líneas de proceso. Ahí es donde el procedimiento de trabajo en caliente es obligatorio.</p>\n        <p><strong>Las consecuencias</strong> van desde quemaduras del trabajador hasta incendios que destruyen una planta, explosiones de tanques y tuberías, e intoxicaciones por humo. Casi siempre se habría evitado con controles sencillos: retirar el combustible, medir la atmósfera y mantener un vigía después del trabajo.</p>\n      ",
        "keyPoints": [
          "Trabajo en caliente: soldar, oxicortar, esmerilar, usar soplete o cualquier actividad con llamas, chispas o calor.",
          "Las chispas viajan más de 10 metros, el calor se conduce por metales y el fuego puede empezar mucho después.",
          "Un recipiente \"vacío\" puede tener vapores explosivos que no se ven."
        ],
        "practice": {
          "q": "¿Cuáles son los tres elementos que se necesitan al mismo tiempo para que haya fuego?",
          "options": [
            "Agua, aire y metal",
            "Combustible, oxígeno y una fuente de calor",
            "Humo, cenizas y electricidad"
          ]
        }
      },
      {
        "title": "Marco normativo y roles del trabajo en caliente",
        "keyPoints": [
          "Decreto 1072 de 2015 y Res. 0312 de 2019 exigen controlar las tareas de alto riesgo con procedimientos; la NFPA 51B es la referencia técnica."
        ]
      },
      {
        "title": "Evaluar el área y buscar alternativas en frío",
        "keyPoints": [
          "Primero se busca no hacer trabajo en caliente: llevar la pieza al taller o usar métodos en frío."
        ]
      },
      {
        "title": "Atmósferas inflamables y medición con detector de gases",
        "keyPoints": [
          "El detector mide gases combustibles como porcentaje del LEL; el criterio de aceptación lo fija el procedimiento."
        ]
      },
      {
        "title": "Tuberías y recipientes que contuvieron inflamables",
        "keyPoints": [
          "Un recipiente o una tubería \"vacía\" puede tener vapores explosivos por los residuos."
        ]
      },
      {
        "title": "El permiso de trabajo en caliente",
        "keyPoints": [
          "El permiso demuestra que alguien con autoridad evaluó el sitio: no se firma desde la oficina."
        ]
      },
      {
        "title": "Controles durante el trabajo y elementos de protección",
        "keyPoints": [
          "Equipos inspeccionados, cilindros asegurados, mamparas, extintor adecuado y ventilación."
        ]
      },
      {
        "title": "Después del trabajo: vigilancia y cierre del permiso",
        "keyPoints": [
          "NFPA 51B (2019): vigilancia de al menos 60 minutos después del trabajo, más monitoreo adicional si quien autoriza lo exige."
        ]
      },
      {
        "title": "Paneles sándwich, aislamientos y otros combustibles ocultos",
        "keyPoints": [
          "El núcleo de EPS o poliuretano de un panel arde por dentro y el fuego aparece lejos y tarde."
        ]
      },
      {
        "title": "Equipos de oxicorte, arco y corte abrasivo",
        "keyPoints": [
          "Cilindros de pie y asegurados, oxígeno separado del gas combustible y válvulas antirretroceso."
        ]
      },
      {
        "title": "Áreas designadas, sistemas contra incendio y contratistas",
        "keyPoints": [
          "Las áreas designadas se construyen y mantienen para soldar; en el resto de la planta cada trabajo lleva permiso."
        ]
      },
      {
        "title": "Lecciones de incendios reales y auditoría del programa",
        "keyPoints": [
          "Causas repetidas: combustibles en el radio, gases no medidos, recipientes \"vacíos\", vigía ausente y permisos firmados sin ir al sitio."
        ]
      },
      {
        "title": "Trabajo en caliente en altura y en espacios confinados",
        "keyPoints": [
          "En altura, las chispas viajan más lejos y pueden quemar los equipos contra caídas: proteger niveles inferiores y anclajes."
        ]
      },
      {
        "title": "Polvos combustibles: el peligro escondido en plantas de alimentos y madera",
        "keyPoints": [
          "Harina, azúcar, almidón, polvo de madera y metales finos pueden explotar al formar una nube confinada."
        ]
      },
      {
        "title": "Cilindros de gases comprimidos y retroceso de llama",
        "keyPoints": [
          "Cilindros de pie y asegurados, con tapa, ventilados y con el oxígeno separado de los combustibles."
        ]
      },
      {
        "title": "Paradas de planta, trabajos simultáneos y análisis de riesgos",
        "keyPoints": [
          "En paradas, un trabajo en caliente puede volverse peligroso por otros trabajos simultáneos cercanos."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "project": {}
  },
  {
    "id": "observador-fuego",
    "title": "Observador de Fuego (Vigía de Incendios)",
    "hours": 4,
    "category": "prevencion_sst",
    "regulation": "Decreto 1072 de 2015, Res. 0312 de 2019, Res. 2400 de 1979; referencias: NFPA 51B, NFPA 10 y NTC 2885",
    "legalNotice": "Formación teórica para vigías de fuego en trabajos en caliente. No reemplaza la práctica con extintores reales ni la formación reglamentada de brigadas contraincendio (Res. 0256 de 2014).",
    "summary": "Cómo nace y se propaga el fuego, las clases de fuego y los extintores, el rol y la autoridad del vigía, qué verificar antes, durante y después del trabajo, cómo usar el extintor y cómo responder a una emergencia; además, los sistemas fijos y la alarma, la comunicación con el equipo, la protección del propio vigía y la vigilancia en lugares difíciles. Incluye talleres aplicados a su planta y un proyecto final.",
    "fieldCase": "En una planta metalmecánica, una escoria de pulidora cayó por una rejilla de piso a un cuarto inferior con cartón. El vigía se retiró apenas terminó el corte. Veinticinco minutos después empezó un conato de incendio que nadie vio hasta que el humo llegó a la planta.",
    "failureAnalysis": "Falla raíz: no se inspeccionó el nivel inferior ni se tapó la rejilla, y la vigilancia posterior se abandonó antes de tiempo.",
    "onSiteClosure": "Práctica en su empresa: inspeccionar un extintor real, participar en una práctica de extinción con fuego controlado bajo supervisión de la brigada y hacer la vigilancia completa de un trabajo en caliente, incluido el tiempo posterior.",
    "image": "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=1000&q=80",
    "modules": [
      {
        "title": "Cómo nace y cómo se propaga el fuego",
        "keyPoints": [
          "Triángulo del fuego: combustible, oxígeno y calor; la reacción en cadena completa el tetraedro."
        ]
      },
      {
        "title": "Clases de fuego y agentes extintores",
        "keyPoints": [
          "A: sólidos; B: líquidos y gases inflamables; C: equipos energizados; D: metales; K: aceites de cocina."
        ]
      },
      {
        "title": "El vigía de fuego: rol, requisitos y autoridad",
        "keyPoints": [
          "El vigía está capacitado, conoce el área y el permiso, y tiene cómo dar la alarma."
        ]
      },
      {
        "title": "Antes del trabajo: verificar el área y el extintor",
        "keyPoints": [
          "El vigía verifica el radio de 11 metros, las aberturas, los niveles inferiores y el otro lado de paredes y techos."
        ]
      },
      {
        "title": "Durante el trabajo: qué observar y cuándo detener",
        "keyPoints": [
          "Se observa la trayectoria de las chispas, el humo, los olores y los cambios en el área, no el arco."
        ]
      },
      {
        "title": "Cómo usar un extintor portátil",
        "keyPoints": [
          "Solo se ataca un fuego pequeño, con el extintor adecuado y con la salida a la espalda."
        ]
      },
      {
        "title": "Después del trabajo: la vigilancia posterior",
        "keyPoints": [
          "NFPA 51B (2019): al menos 60 minutos de vigilancia posterior, más monitoreo adicional si quien autoriza lo exige."
        ]
      },
      {
        "title": "Respuesta a emergencias y primeros auxilios por quemaduras",
        "keyPoints": [
          "Si el fuego se sale de control: alarma, avisar, cortar energía o gas si es seguro, evacuar y reportar en el punto de encuentro."
        ]
      },
      {
        "title": "Rociadores, gabinetes, detectores y cómo dar la alarma",
        "keyPoints": [
          "El vigía verifica que rociadores y detectores estén en servicio y que nada tape las boquillas."
        ]
      },
      {
        "title": "Comunicación del vigía con el equipo de trabajo",
        "keyPoints": [
          "Antes de empezar se acuerda la señal de alto, la ubicación del vigía y la comunicación con ruido o careta."
        ]
      },
      {
        "title": "La protección del propio vigía",
        "keyPoints": [
          "El vigía no mira el arco sin filtro: la radiación ultravioleta quema la córnea."
        ]
      },
      {
        "title": "Vigilancia en lugares difíciles y detección del fuego latente",
        "keyPoints": [
          "Si hay combustibles al otro lado de un muro, piso o techo, se necesita un vigía adicional en ese lado."
        ]
      },
      {
        "title": "Leer el humo y reconocer un fuego que crece",
        "keyPoints": [
          "El extintor portátil solo sirve en la etapa de inicio; el paso al crecimiento puede tardar menos de un minuto."
        ]
      },
      {
        "title": "Fuegos especiales: eléctricos, metales, aceites de cocina y gases",
        "keyPoints": [
          "Fuego eléctrico: cortar la energía si es seguro y usar CO₂ o polvo químico; nunca agua."
        ]
      },
      {
        "title": "El factor humano: atención, fatiga y calor en la vigilancia",
        "keyPoints": [
          "El vigía se dedica solo a vigilar, recorre el área de forma ordenada y no usa el celular."
        ]
      },
      {
        "title": "Registros, reportes y práctica del vigía",
        "keyPoints": [
          "El vigía registra en el momento la verificación inicial, las horas, las novedades y el cierre de la vigilancia."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "project": {}
  },
  {
    "id": "sustancias-quimicas",
    "title": "Manejo Seguro de Sustancias Químicas (SGA)",
    "hours": 2,
    "category": "prevencion_sst",
    "regulation": "Decreto 1496 de 2018 (SGA), Res. 773 de 2021, Ley 55 de 1993, Decreto 1072 de 2015",
    "legalNotice": "Formación teórica en riesgo químico para trabajadores que almacenan, trasvasan o usan productos químicos. No reemplaza la ficha de datos de seguridad de cada producto, el entrenamiento en el puesto, el plan de emergencias ni el curso obligatorio para conductores de mercancías peligrosas (Decreto 1079 de 2015 / Res. 1223 de 2014).",
    "summary": "Cómo entra un químico al cuerpo, qué exige la Resolución 773 de 2021, cómo leer los pictogramas y la etiqueta del SGA, cómo usar la ficha de datos de seguridad, cómo almacenar según compatibilidad, cómo trasvasar sin riesgo y qué hacer ante derrames y exposiciones.",
    "fieldCase": "En una bodega de aseo industrial, un operario trasvasó hipoclorito de sodio y ácido muriático a envases sin etiqueta. Más tarde, otro compañero los mezcló creyendo que eran el mismo producto para \"limpiar mejor\". Se liberó gas cloro y dos operarios terminaron intoxicados en urgencias.",
    "failureAnalysis": "Falla raíz: trasvase a recipientes sin etiqueta y desconocimiento de las incompatibilidades químicas. Nadie consultó la ficha de datos de seguridad.",
    "onSiteClosure": "Práctica en su empresa: recorrer el almacén de químicos verificando etiquetas, FDS disponibles y segregación por compatibilidad; probar el lavaojos y la ducha; y hacer un simulacro de control de derrame con el kit de la empresa.",
    "image": "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1000&q=80",
    "modules": [
      {
        "title": "El riesgo químico: cómo nos afecta un producto",
        "keyPoints": [
          "Vías de ingreso: inhalación, piel, ojos e ingestión; la inhalación es la más frecuente en el trabajo."
        ]
      },
      {
        "title": "El SGA en Colombia: Decreto 1496 de 2018 y Resolución 773 de 2021",
        "keyPoints": [
          "El Decreto 1496 de 2018 adoptó el SGA; la Res. 773 de 2021 define cómo aplicarlo en los lugares de trabajo."
        ]
      },
      {
        "title": "Los pictogramas del SGA y las palabras de advertencia",
        "keyPoints": [
          "El SGA tiene nueve pictogramas en rombos con borde rojo: cada uno agrupa un tipo de peligro."
        ]
      },
      {
        "title": "La etiqueta SGA y los recipientes de trasvase",
        "keyPoints": [
          "Etiqueta SGA: identificador, pictogramas, palabra de advertencia, frases H, frases P e identificación del proveedor."
        ]
      },
      {
        "title": "La ficha de datos de seguridad (FDS)",
        "keyPoints": [
          "La FDS tiene 16 secciones en orden fijo, en español, y la entrega el proveedor."
        ]
      },
      {
        "title": "Almacenamiento seguro y compatibilidad",
        "keyPoints": [
          "La matriz de compatibilidad, construida con las FDS, define qué se almacena junto y qué se separa."
        ]
      },
      {
        "title": "Trasvase, uso seguro y elementos de protección",
        "keyPoints": [
          "Trasvase: lugar ventilado, bandeja, recipiente compatible, embudo, puesta a tierra con inflamables y etiqueta inmediata."
        ]
      },
      {
        "title": "Derrames, emergencias y primeros auxilios",
        "keyPoints": [
          "Derrame pequeño y conocido: aislar, protegerse, contener, absorber, recoger como residuo peligroso y reportar."
        ]
      },
      {
        "title": "Exposición crónica, vigilancia de la salud y sustitución de productos",
        "keyPoints": [
          "La exposición crónica a dosis bajas causa daños tardíos y muchas veces irreversibles."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "riesgo-electrico-no-electricistas",
    "title": "Riesgo Eléctrico Básico para Personal No Electricista (RETIE)",
    "hours": 2,
    "category": "prevencion_sst",
    "regulation": "RETIE (Res. 40117 de 2024), Decreto 1072 de 2015, Res. 0312 de 2019; referencias: NFPA 70E",
    "legalNotice": "Formación para trabajadores que NO son electricistas. No habilita para intervenir instalaciones eléctricas: esas tareas solo las hace personal calificado y autorizado.",
    "summary": "Cómo actúa la corriente en el cuerpo, qué es el arco eléctrico, qué dice el RETIE sobre quién puede intervenir, cómo inspeccionar a simple vista tableros, tomas y extensiones, qué hacer cuando un interruptor se dispara, cómo trabajar con humedad y cerca de líneas, y cómo actuar en una emergencia eléctrica.",
    "fieldCase": "Un operario de bodega abrió un tablero eléctrico energizado para \"subir el taco\" que se disparaba una y otra vez. Al retirar la tapa, un destornillador tocó dos barras, se produjo un arco eléctrico y sufrió quemaduras en la cara y las manos.",
    "failureAnalysis": "Falla raíz: un trabajador no calificado intervino un tablero energizado, y un interruptor que se disparaba repetidamente (señal de una falla) se trató como una molestia en lugar de reportarlo.",
    "onSiteClosure": "Práctica en su empresa: recorrer el área con el electricista de la planta identificando tableros, interruptores de emergencia y tomas con protección diferencial; hacer una inspección visual de extensiones y equipos; y simular el rescate de una persona electrizada en baja tensión.",
    "image": "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1000&q=80",
    "modules": [
      {
        "title": "Cómo actúa la electricidad en el cuerpo",
        "keyPoints": [
          "La corriente es la que daña; la humedad baja la resistencia de la piel y aumenta el peligro."
        ]
      },
      {
        "title": "El arco eléctrico",
        "keyPoints": [
          "El arco eléctrico produce temperaturas extremas, una explosión, metal fundido, luz intensa y ruido."
        ]
      },
      {
        "title": "El RETIE: quién puede intervenir una instalación eléctrica",
        "keyPoints": [
          "El RETIE vigente fue adoptado por la Res. 40117 de 2024 del Ministerio de Minas y Energía."
        ]
      },
      {
        "title": "Inspección visual de tableros, tomas, clavijas y extensiones",
        "keyPoints": [
          "Tableros cerrados, señalizados y con el frente despejado."
        ]
      },
      {
        "title": "Cuando un interruptor se dispara",
        "keyPoints": [
          "Un interruptor que se dispara avisa una sobrecarga, un cortocircuito o una fuga de corriente."
        ]
      },
      {
        "title": "Humedad, líneas aéreas y tormentas",
        "keyPoints": [
          "Nada de equipos eléctricos con manos o pies mojados; en zonas húmedas, protección diferencial."
        ]
      },
      {
        "title": "Herramientas, bloqueos y el papel del trabajador afectado",
        "keyPoints": [
          "Herramientas inspeccionadas, con doble aislamiento o polo a tierra, y desconectadas al cambiar accesorios."
        ]
      },
      {
        "title": "Emergencia eléctrica y primeros auxilios",
        "keyPoints": [
          "No tocar a la persona electrizada: cortar la energía primero; en baja tensión, separar con un objeto seco no conductor."
        ]
      },
      {
        "title": "Energía que no se ve: electricidad estática, respaldos y fuentes inesperadas",
        "keyPoints": [
          "Plantas de emergencia, UPS y doble alimentación pueden reenergizar un equipo sin aviso."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "herramientas-electricas",
    "title": "Manejo Seguro de Herramientas Eléctricas Portátiles",
    "hours": 2,
    "category": "prevencion_sst",
    "regulation": "Decreto 1072 de 2015, Res. 0312 de 2019, Res. 2400 de 1979, RETIE (Res. 40117 de 2024), Res. 1792 de 1990",
    "legalNotice": "Formación teórica para usuarios de herramientas eléctricas portátiles. No reemplaza el manual del fabricante de cada herramienta ni el entrenamiento práctico supervisado en el puesto.",
    "summary": "Los riesgos de las herramientas portátiles, la inspección antes de usarlas, el uso seguro de pulidoras, taladros y sierras, la protección eléctrica, el control del ruido, la vibración y el polvo, y el mantenimiento.",
    "fieldCase": "Un operario retiró la guarda de una pulidora de 4,5 pulgadas para montar un disco de 7 pulgadas, que tenía una velocidad máxima menor que la de la herramienta. Al encenderla, el disco estalló por la fuerza centrífuga y un fragmento le causó una herida profunda en el muslo.",
    "failureAnalysis": "Falla raíz: se retiró la guarda y se montó un disco incompatible en tamaño y en velocidad máxima con la herramienta.",
    "onSiteClosure": "Práctica en su empresa: hacer la inspección preoperacional de una pulidora y de un taladro con la lista de la empresa, verificar la compatibilidad del disco con la herramienta y practicar, bajo supervisión, el montaje del disco y la sujeción de la pieza.",
    "image": "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=1000&q=80",
    "modules": [
      {
        "title": "Los riesgos de las herramientas portátiles",
        "keyPoints": [
          "Riesgos mecánicos: cortes, proyecciones, retroceso y atrapamiento."
        ]
      },
      {
        "title": "Marco normativo y responsabilidades",
        "keyPoints": [
          "Decreto 1072 de 2015 y Res. 0312 de 2019: controles, mantenimiento e inspecciones; RETIE para la parte eléctrica."
        ]
      },
      {
        "title": "Inspección antes de usar la herramienta",
        "keyPoints": [
          "Revisar carcasa, cable, clavija, interruptor, guarda, mango auxiliar, accesorio y batería."
        ]
      },
      {
        "title": "Pulidoras o amoladoras: la herramienta más peligrosa del taller",
        "keyPoints": [
          "El disco: diámetro correcto, velocidad máxima igual o mayor que la de la herramienta, tipo adecuado y sin vencer."
        ]
      },
      {
        "title": "Taladros, rotomartillos y sierras",
        "keyPoints": [
          "Taladro: retirar la llave del mandril, sujetar la pieza y verificar que no haya tuberías ni cables ocultos."
        ]
      },
      {
        "title": "Protección eléctrica y herramientas inalámbricas",
        "keyPoints": [
          "Doble aislamiento (cuadrado dentro de cuadrado) o polo a tierra; en zonas húmedas, protección diferencial."
        ]
      },
      {
        "title": "Ruido, vibración, polvo y elementos de protección",
        "keyPoints": [
          "Protección auditiva con pulidoras y rotomartillos: la pérdida auditiva no se recupera."
        ]
      },
      {
        "title": "Mantenimiento, almacenamiento y reporte",
        "keyPoints": [
          "Mantenimiento según el fabricante y solo por personal calificado; registrar en la hoja de vida."
        ]
      },
      {
        "title": "Herramientas neumáticas, de banco y extensiones en obra",
        "keyPoints": [
          "Herramientas neumáticas: cerrar y descargar el aire antes de conectar o cambiar accesorios, y usar anti-látigo."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "mecanica-basica",
    "title": "Mecánica Básica Industrial y Seguridad en Mantenimiento",
    "hours": 2,
    "category": "prevencion_sst",
    "regulation": "Decreto 1072 de 2015, Res. 0312 de 2019, Res. 2400 de 1979",
    "legalNotice": "Formación teórica en seguridad para personal de mantenimiento mecánico y operarios que hacen ajustes básicos. No reemplaza el entrenamiento técnico en cada equipo, el manual del fabricante ni el procedimiento de bloqueo de energías.",
    "summary": "Los peligros de las transmisiones mecánicas y los puntos de atrapamiento, las guardas, la preparación antes de intervenir, el uso correcto de herramientas manuales y del torque, rodamientos y lubricación, el manejo de piezas pesadas y la entrega segura del equipo.",
    "fieldCase": "Un técnico ajustó la tensión de una correa en V y, sin reinstalar la guarda, encendió el motor para \"escuchar cómo sonaba\". Al acercarse a revisar, la manga de su camisa quedó atrapada entre la correa y la polea, y el brazo fue arrastrado hacia la transmisión.",
    "failureAnalysis": "Falla raíz: prueba de un equipo en movimiento sin la guarda instalada y uso de ropa holgada cerca de una transmisión.",
    "onSiteClosure": "Práctica en su empresa: identificar con el jefe de mantenimiento los puntos de atrapamiento y las guardas de una máquina real, practicar el apriete con llave de torque en secuencia, y hacer la entrega de un equipo después de una intervención con la lista de verificación.",
    "image": "https://images.unsplash.com/photo-1537462715879-360eeb61a0ad?auto=format&fit=crop&w=1000&q=80",
    "modules": [
      {
        "title": "Los peligros del mantenimiento mecánico",
        "keyPoints": [
          "Mantenimiento trabaja dentro de las máquinas: atrapamiento, arranque inesperado, golpes, cortes y sobreesfuerzos."
        ]
      },
      {
        "title": "Transmisiones de potencia y puntos de atrapamiento",
        "keyPoints": [
          "Movimientos peligrosos: rotativos (incluso ejes lisos), alternativos y lineales."
        ]
      },
      {
        "title": "Guardas de seguridad",
        "keyPoints": [
          "Guardas fijas, móviles con enclavamiento, ajustables y dispositivos de protección."
        ]
      },
      {
        "title": "Antes de intervenir: bloqueo, energía residual y preparación",
        "keyPoints": [
          "Toda intervención en zona de peligro requiere LOTO y verificación de energía cero."
        ]
      },
      {
        "title": "Herramientas manuales, tornillería y torque",
        "keyPoints": [
          "Llave del tamaño exacto, halar hacia uno y nunca usar tubos como palanca."
        ]
      },
      {
        "title": "Rodamientos, lubricación y señales de falla",
        "keyPoints": [
          "Señales de falla: ruido nuevo, temperatura alta, vibración, fugas, olor a quemado y desgaste."
        ]
      },
      {
        "title": "Piezas pesadas y sobreesfuerzos",
        "keyPoints": [
          "Referencia de la Res. 2400 de 1979: 25 kg de carga compacta para hombres y 12,5 kg para mujeres."
        ]
      },
      {
        "title": "Orden, aseo y entrega segura del equipo",
        "keyPoints": [
          "5S: clasificar, ordenar, limpiar, estandarizar y mantener la disciplina."
        ]
      },
      {
        "title": "Bombas, válvulas, sellos y equipos con presión",
        "keyPoints": [
          "Antes de abrir: saber qué contiene, aislar, despresurizar, drenar y verificar presión cero."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "aislamiento-energias-avanzado",
    "title": "Aislamiento Seguro de Energías Peligrosas (Nivel Avanzado)",
    "hours": 2,
    "category": "prevencion_sst",
    "regulation": "Decreto 1072 de 2015, Res. 0312 de 2019, Res. 0491 de 2020, RETIE (Res. 40117 de 2024); referencias: OSHA 1910.147, ANSI/ASSP Z244.1",
    "legalNotice": "Formación teórica avanzada para técnicos, supervisores y planeadores de mantenimiento. Se recomienda haber aprobado el curso de LOTO. No reemplaza los procedimientos específicos de aislamiento de su planta, la autorización para ejecutarlos ni la certificación presencial obligatoria en Espacios Confinados (Res. 0491 de 2020).",
    "summary": "Cuándo un candado en una válvula no basta, la jerarquía de métodos de aislamiento, los acumuladores y la presión atrapada, la energía neumática, mecánica y gravitacional, el vapor y los fluidos calientes, el doble bloqueo y purga y las bridas ciegas, la energía eléctrica residual, y cómo planear y verificar un aislamiento complejo.",
    "fieldCase": "Después de bloquear el motor eléctrico de una prensa hidráulica, un técnico soltó una manguera sin descargar el acumulador. Un chorro fino de aceite a alta presión le atravesó la piel de la mano. Parecía un pinchazo, pero el aceite se había extendido por los tejidos y necesitó cirugía de urgencia.",
    "failureAnalysis": "Falla raíz: se bloqueó solo la energía principal (eléctrica) y no se identificó ni se liberó la energía almacenada en el acumulador hidráulico. No había un plan de aislamiento que listara todas las fuentes.",
    "onSiteClosure": "Práctica en su empresa: elaborar con el planeador de mantenimiento el plan de aislamiento de un equipo con varias energías, ejecutar un doble bloqueo y purga verificando el venteo, y hacer la verificación independiente de un aislamiento hecho por otra persona.",
    "image": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80",
    "modules": [
      {
        "title": "Cuándo el aislamiento básico no basta",
        "keyPoints": [
          "Un aislamiento es complejo con varias fuentes, energía almacenada, apertura de líneas peligrosas, entrada a equipos o trabajos largos."
        ]
      },
      {
        "title": "La jerarquía de métodos de aislamiento de fluidos",
        "keyPoints": [
          "Jerarquía: válvula sencilla, doble bloqueo, doble bloqueo y purga, y aislamiento positivo (brida ciega o desconexión física)."
        ]
      },
      {
        "title": "Energía hidráulica: acumuladores y presión atrapada",
        "keyPoints": [
          "Acumuladores y líneas entre válvulas de retención conservan presión con la bomba apagada."
        ]
      },
      {
        "title": "Energía neumática, mecánica y gravitacional",
        "keyPoints": [
          "Neumática: válvula de bloqueo con venteo, purga y verificación; calzar antes de ventear lo que se sostiene con aire."
        ]
      },
      {
        "title": "Vapor, fluidos calientes y energía térmica",
        "keyPoints": [
          "El vapor quema en segundos, causa golpe de ariete y puede quedar atrapado entre válvulas."
        ]
      },
      {
        "title": "Doble bloqueo y purga, y bridas ciegas en la práctica",
        "keyPoints": [
          "Doble bloqueo y purga: cerrar las dos válvulas, abrir y bloquear la purga intermedia y verificar que deje de salir fluido."
        ]
      },
      {
        "title": "Energía eléctrica residual y verificación",
        "keyPoints": [
          "Capacitores y variadores conservan tensión: respetar el tiempo de descarga y verificar con instrumento."
        ]
      },
      {
        "title": "Planear, verificar y deshacer un aislamiento complejo",
        "keyPoints": [
          "Plan escrito con cada punto codificado, método, posición, liberación de energía y verificación."
        ]
      },
      {
        "title": "Lecciones de incidentes en aislamientos complejos",
        "keyPoints": [
          "Errores repetidos: equipo equivocado, una sola válvula, conexiones olvidadas y producto atrapado."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "seguridad-soldadura-corte",
    "title": "Seguridad en Soldadura y Corte (Oxicorte, MIG, TIG, Electrodo)",
    "hours": 2,
    "category": "prevencion_sst",
    "regulation": "Decreto 1072 de 2015, Res. 0312 de 2019, Res. 2400 de 1979; referencias: ANSI/AWS Z49.1, NFPA 51B, OSHA 1910.252-254",
    "legalNotice": "Formación teórica en seguridad para soldadores y ayudantes. No certifica la competencia técnica en soldadura ni reemplaza el entrenamiento práctico con los equipos de la empresa ni el permiso de trabajo en caliente.",
    "summary": "Los riesgos de cada proceso, los humos y gases según el metal, la radiación del arco y cómo elegir el filtro, el riesgo eléctrico del circuito de soldadura, el manejo seguro de cilindros y del equipo de oxicorte, los elementos de protección y la salud del soldador.",
    "fieldCase": "Un soldador iba a hacer oxicorte con guantes engrasados por la tarea anterior. Al manipular el regulador de oxígeno, la grasa entró en contacto con el oxígeno a presión y se produjo una combustión súbita que le quemó la mano. El equipo tampoco tenía válvulas antirretroceso.",
    "failureAnalysis": "Falla raíz: contacto de oxígeno a presión con grasa y ausencia de inspección del equipo de oxicorte antes de usarlo.",
    "onSiteClosure": "Práctica en su empresa: inspeccionar un equipo de oxicorte con prueba de fugas, revisar cables y pinzas de una máquina de soldar, seleccionar el filtro de la careta para el proceso del día y verificar la extracción localizada del puesto.",
    "image": "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=1000&q=80",
    "modules": [
      {
        "title": "Los procesos de soldadura y corte y sus riesgos",
        "keyPoints": [
          "Procesos: electrodo revestido, MIG/MAG, alambre tubular, TIG, oxigás y plasma, cada uno con riesgos propios."
        ]
      },
      {
        "title": "Marco normativo y referencias técnicas",
        "keyPoints": [
          "Decreto 1072 de 2015, Res. 0312 de 2019 y Res. 2400 de 1979; en espacios confinados, la Res. 0491 de 2020."
        ]
      },
      {
        "title": "Humos y gases: qué se respira al soldar",
        "keyPoints": [
          "Los humos dependen del metal: zinc (fiebre de humos metálicos), cromo y níquel (cancerígenos), manganeso (sistema nervioso)."
        ]
      },
      {
        "title": "Radiación del arco: ojos, piel y filtros",
        "keyPoints": [
          "El arco emite radiación UV, IR y luz visible intensa; el ojo de arco aparece horas después."
        ]
      },
      {
        "title": "Riesgo eléctrico en la soldadura por arco",
        "keyPoints": [
          "El electrodo, la pinza y la pieza forman un circuito: el choque es más probable con humedad y dentro de estructuras metálicas."
        ]
      },
      {
        "title": "Cilindros de gas y equipo de oxicorte",
        "keyPoints": [
          "Cilindros verticales, asegurados, con capuchón, identificados por la etiqueta y con el oxígeno separado de los combustibles."
        ]
      },
      {
        "title": "Incendio, quemaduras y elementos de protección personal",
        "keyPoints": [
          "Fuera del taller, soldar o cortar es trabajo en caliente: permiso, retiro de combustibles, vigía y vigilancia posterior."
        ]
      },
      {
        "title": "Espacios confinados, ergonomía y salud del soldador",
        "keyPoints": [
          "En espacios confinados: permiso, medición, ventilación forzada, cilindros afuera, vigía y plan de rescate (Res. 0491 de 2020)."
        ]
      },
      {
        "title": "Metales recubiertos, galvanizado, inoxidable y superficies pintadas",
        "keyPoints": [
          "Galvanizado: el humo de zinc causa fiebre de humos metálicos; inoxidable: genera cromo hexavalente, cancerígeno."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "aparejador-cargas",
    "title": "Fundamentos Teóricos de Aparejamiento de Cargas (Izaje Seguro)",
    "hours": 2,
    "category": "prevencion_sst",
    "regulation": "Decreto 1072 de 2015, Res. 0312 de 2019, Res. 2400 de 1979; referencias: ASME B30.9, B30.26, B30.10 y B30.5",
    "legalNotice": "Formación teórica en aparejamiento de cargas. No certifica la competencia como aparejador, señalero ni operador de grúa: la empresa o el cliente pueden exigir certificación por un organismo acreditado y evaluación práctica.",
    "summary": "Los roles y riesgos del izaje, el plan de izaje, la capacidad de las eslingas según su configuración y su ángulo, la inspección y los criterios de rechazo, los grilletes, cáncamos y ganchos, la ejecución segura con señales y vientos, y cómo terminar la maniobra.",
    "fieldCase": "Durante el izaje de un motor de 2 toneladas, la eslinga sintética pasaba por un borde metálico filoso sin protector y formaba un ángulo muy cerrado, de unos 30 grados con la horizontal. Al tensarse, el borde cortó la eslinga y el motor cayó a pocos metros de un trabajador.",
    "failureAnalysis": "Falla raíz: no se protegieron los bordes cortantes y el ángulo cerrado duplicó la tensión en cada rama de la eslinga. No hubo un plan de izaje que calculara la carga real en los aparejos.",
    "onSiteClosure": "Práctica en su empresa: inspeccionar con la lista de la empresa un juego de eslingas y accesorios, retirando los que no cumplan; calcular con el supervisor la tensión en una eslinga de dos ramas para un izaje real; y participar como aparejador o señalero en una maniobra supervisada.",
    "image": "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=80",
    "modules": [
      {
        "title": "Izaje de cargas: roles y riesgos",
        "keyPoints": [
          "Roles: supervisor de la maniobra, operador, aparejador y un único señalero."
        ]
      },
      {
        "title": "El plan de izaje: peso, centro de gravedad y capacidad",
        "keyPoints": [
          "Peso real de la carga más aparejos; nunca \"a ojo\"."
        ]
      },
      {
        "title": "Eslingas: tipos, configuraciones y capacidad",
        "keyPoints": [
          "Eslingas sintéticas, de cable o de cadena de acero aleado; sin etiqueta legible no se usan."
        ]
      },
      {
        "title": "El ángulo de la eslinga: por qué multiplica la tensión",
        "keyPoints": [
          "Factor de tensión: 1,0 vertical; 1,15 a 60°; 1,41 a 45°; 2,0 a 30° con la horizontal."
        ]
      },
      {
        "title": "Inspección de eslingas y criterios de rechazo",
        "keyPoints": [
          "Inspección antes de cada uso y periódica documentada por una persona competente."
        ]
      },
      {
        "title": "Grilletes, cáncamos, ganchos y puntos de izaje",
        "keyPoints": [
          "Grilletes con capacidad marcada y pasador original asegurado; carga en línea con su eje."
        ]
      },
      {
        "title": "Ejecución segura de la maniobra",
        "keyPoints": [
          "Reunión previa, área delimitada, recorrido libre y vientos amarrados a la carga."
        ]
      },
      {
        "title": "Bajar la carga, retirar aparejos y situaciones de emergencia",
        "keyPoints": [
          "Asentar la carga sobre calzos para retirar las eslingas sin aplastarlas ni meter las manos debajo."
        ]
      },
      {
        "title": "Polipastos, diferenciales y puentes grúa",
        "keyPoints": [
          "La capacidad real es la del elemento más débil: equipo, viga, anclaje y aparejos."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "almacenamiento-apilamiento-cargas",
    "title": "Seguridad en Almacenamiento y Apilamiento de Cargas",
    "hours": 2,
    "category": "prevencion_sst",
    "regulation": "Decreto 1072 de 2015, Res. 0312 de 2019, Res. 2400 de 1979; referencias: ANSI MH16.1, EN 15635 y NFPA 13",
    "legalNotice": "Formación teórica en almacenamiento seguro. La operación de montacargas requiere entrenamiento y autorización específicos de operador, que este curso no reemplaza.",
    "summary": "Cómo organizar una bodega segura, usar estanterías dentro de su capacidad, inspeccionarlas y actuar ante daños, apilar en piso sin que la pila se caiga, convivir con montacargas, manipular cargas a mano sin lesionarse y almacenar productos especiales.",
    "fieldCase": "Un montacargas golpeó el pie derecho de una estantería y lo dobló. Nadie lo reportó y se siguió cargando la estructura. Semanas después, al colocar otra estiba en el nivel superior, el pie cedió y la estantería colapsó sobre el pasillo.",
    "failureAnalysis": "Falla raíz: el daño estructural no se reportó ni se retiró la carga, y no había inspecciones periódicas. La estantería tampoco tenía protectores en los pies del lado del pasillo de montacargas.",
    "onSiteClosure": "Práctica en su empresa: recorrer la bodega con la lista de inspección de estanterías de la empresa y marcar los daños como verde, ámbar o rojo; verificar placas de capacidad, pasadores y anclajes; revisar la altura y estabilidad de las pilas en piso; y comprobar la señalización de pasillos y el despeje bajo los rociadores.",
    "image": "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=80",
    "modules": [
      {
        "title": "Riesgos de una bodega y principios del almacenamiento seguro",
        "keyPoints": [
          "Riesgos: colapso de estanterías, caída de materiales, derrumbe de pilas, atropellamiento y lesiones de espalda."
        ]
      },
      {
        "title": "Estanterías: partes, tipos y capacidad",
        "keyPoints": [
          "Partes: marcos (pies, diagonales, placa base anclada), largueros con pasadores de seguridad y accesorios."
        ]
      },
      {
        "title": "Uso correcto de las estanterías",
        "keyPoints": [
          "Estiba centrada sobre los dos largueros, en buen estado, con carga estable y sin superar la capacidad."
        ]
      },
      {
        "title": "Inspección de estanterías y qué hacer ante un daño",
        "keyPoints": [
          "Inspección inmediata por cualquiera, periódica documentada y experta anual."
        ]
      },
      {
        "title": "Apilamiento en piso: altura, estabilidad y estibas",
        "keyPoints": [
          "Piso firme y nivelado, altura máxima definida y señalizada, capas trabadas y lo pesado abajo."
        ]
      },
      {
        "title": "Montacargas y peatones: convivir en la bodega",
        "keyPoints": [
          "Pasillos peatonales demarcados, cruces señalizados, espejos y zonas restringidas."
        ]
      },
      {
        "title": "Manipulación manual de cargas",
        "keyPoints": [
          "Res. 2400 de 1979: referencia de 25 kg para hombres y 12,5 kg para mujeres en carga compacta, como máximo."
        ]
      },
      {
        "title": "Productos especiales, incendio y emergencias en bodega",
        "keyPoints": [
          "Químicos separados por compatibilidad, con contención; cilindros de pie y asegurados."
        ]
      },
      {
        "title": "Transpaletas, estibadores eléctricos y carga de vehículos",
        "keyPoints": [
          "Transpaleta manual: respetar la capacidad, empujar en vez de halar y pies fuera de las ruedas."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "andamiero",
    "title": "Fundamentos Teóricos en Armado y Desarmado Seguro de Andamios",
    "hours": 2,
    "category": "regimen_especial",
    "regulation": "Res. 4272 de 2021 (trabajo en alturas), Decreto 1072 de 2015, Res. 0312 de 2019; referencias: manual del fabricante del andamio y normas técnicas de andamios",
    "legalNotice": "ATENCIÓN MARCO LEGAL ESPECIAL: este curso es fundamentación teórica sobre andamios. En Colombia, para trabajar con riesgo de caída igual o superior a 2,00 metros es obligatorio contar con certificación presencial vigente en trabajo en alturas expedida por un centro autorizado (Res. 4272 de 2021). Esta constancia no reemplaza esa certificación.",
    "summary": "Los tipos y componentes de los andamios, la base y el terreno, el armado nivel por nivel con protección contra caídas, las plataformas, barandas y accesos, los anclajes a la estructura, la inspección y la tarjeta de estado, los andamios móviles y el desarmado seguro.",
    "fieldCase": "Un andamio tubular de 6 metros se armó sobre tierra blanda, sin placas base ni durmientes y sin diagonales. Al subir dos trabajadores con material, una pata se hundió, la estructura se inclinó y los trabajadores tuvieron que bajar de urgencia antes de que el andamio se volcara.",
    "failureAnalysis": "Falla raíz: no se preparó la base (placas, durmientes y terreno firme), se omitieron las diagonales y los anclajes, y el andamio no fue inspeccionado ni autorizado por una persona competente antes de usarlo.",
    "onSiteClosure": "Práctica en su empresa: completar la certificación presencial de trabajo en alturas con un centro autorizado; armar y desarmar un andamio bajo supervisión de una persona competente, siguiendo el manual del fabricante; y diligenciar la inspección y la tarjeta de estado del andamio.",
    "image": "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1000&q=80",
    "modules": [
      {
        "title": "Andamios, riesgos y marco legal",
        "keyPoints": [
          "Riesgos: caída de personas, colapso o volcamiento, caída de objetos y contacto eléctrico."
        ]
      },
      {
        "title": "Tipos de andamios y sus componentes",
        "keyPoints": [
          "Tipos: de marcos, multidireccional, tubo y abrazadera, móvil y colgante."
        ]
      },
      {
        "title": "La base: terreno, durmientes, placas y nivelación",
        "keyPoints": [
          "Terreno firme y sin rellenos, zanjas ni tuberías; drenaje del agua de lluvia."
        ]
      },
      {
        "title": "Armado seguro nivel por nivel",
        "keyPoints": [
          "Permiso, certificación vigente, persona competente a cargo, manual del fabricante y área delimitada."
        ]
      },
      {
        "title": "Plataformas, barandas, accesos y carga",
        "keyPoints": [
          "Plataformas completas, aseguradas y limpias."
        ]
      },
      {
        "title": "Anclajes, estabilidad y viento",
        "keyPoints": [
          "El fabricante fija la altura máxima sin anclaje; en móviles, referencia de unas tres veces el lado menor de la base."
        ]
      },
      {
        "title": "Inspección, tarjeta de estado y andamios móviles",
        "keyPoints": [
          "Inspección por persona competente al terminar el armado, antes de cada turno y tras cambios o mal clima."
        ]
      },
      {
        "title": "Desarmado seguro y emergencias",
        "keyPoints": [
          "Desarmar en orden inverso, de arriba hacia abajo, sin retirar anclajes ni diagonales antes de tiempo."
        ]
      },
      {
        "title": "Escaleras portátiles, plataformas móviles y torres rodantes",
        "keyPoints": [
          "La escalera es para subir y bajar o trabajos cortos y livianos, no una plataforma."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "manejo-amoniaco",
    "title": "Manejo Seguro de Amoniaco (NH3) en Refrigeración Industrial",
    "hours": 2,
    "category": "prevencion_sst",
    "regulation": "Decreto 1072 de 2015, Decreto 1496 de 2018, Res. 773 de 2021, Decreto 1347 de 2021; referencias: IIAR, OSHA 1910.119",
    "legalNotice": "Formación teórica para personal que trabaja cerca de sistemas de refrigeración con amoniaco. No habilita para operar ni intervenir el sistema: eso requiere entrenamiento específico del fabricante o de la empresa, procedimientos escritos y autorización.",
    "summary": "Cómo se comporta el amoniaco en una fuga, qué le hace al cuerpo y a qué concentraciones, cómo funciona un sistema de refrigeración, qué controles lo hacen seguro, cómo hacer purgas y aperturas de línea, qué protección usar y cómo responder a una fuga.",
    "fieldCase": "Durante una purga de aceite en el cuarto de máquinas, un operador abrió una válvula de drenaje sin el bloqueo previo y se alejó un momento. Por la válvula salió amoniaco líquido. No usaba protección respiratoria ni facial completa y sufrió quemaduras químicas en la cara e irritación severa de las vías respiratorias.",
    "failureAnalysis": "Falla raíz: no se siguió el procedimiento escrito de purga (válvula de cierre automático, sin dejarla desatendida, con un segundo operador) y no se usó la protección respiratoria y facial requerida.",
    "onSiteClosure": "Práctica en su empresa: recorrer el sistema identificando válvulas de cierre de emergencia, detectores y salidas; hacer un simulacro de fuga con evacuación según el viento; y practicar la colocación del respirador y el uso de la ducha de emergencia.",
    "image": "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80",
    "modules": [
      {
        "title": "Qué es el amoniaco y cómo se comporta en una fuga",
        "keyPoints": [
          "El amoniaco (R-717) es tóxico, corrosivo y, en concentraciones altas en espacios cerrados, inflamable."
        ]
      },
      {
        "title": "Efectos en la salud y límites de exposición",
        "keyPoints": [
          "El amoniaco quema ojos, vías respiratorias y piel; el edema pulmonar puede aparecer horas después."
        ]
      },
      {
        "title": "Cómo funciona un sistema de refrigeración con amoniaco",
        "keyPoints": [
          "Ciclo: compresor, condensador, recibidor, válvula de expansión, evaporadores y retorno."
        ]
      },
      {
        "title": "Marco normativo y gestión del riesgo",
        "keyPoints": [
          "Decreto 1072 de 2015 (controles y emergencias), Decreto 1496 de 2018 y Res. 773 de 2021 (SGA), y Decreto 1347 de 2021 (PPAM) si se superan los umbrales."
        ]
      },
      {
        "title": "Purgas de aceite y aperturas de línea",
        "keyPoints": [
          "La purga de aceite se hace con procedimiento escrito, dos personas, válvula de cierre automático y nunca desatendida."
        ]
      },
      {
        "title": "Detección, ventilación y elementos de protección",
        "keyPoints": [
          "Los detectores tienen niveles de alarma que activan investigación, ventilación de emergencia y evacuación."
        ]
      },
      {
        "title": "Respuesta a una fuga de amoniaco",
        "keyPoints": [
          "Ante olor o alarma: no buscar la fuga solo, dar la alarma, activar la parada de emergencia si es seguro y evacuar."
        ]
      },
      {
        "title": "Primeros auxilios y después de la emergencia",
        "keyPoints": [
          "No entrar a rescatar sin equipo autónomo: dar la alarma y esperar al equipo de respuesta."
        ]
      },
      {
        "title": "Cargue y descargue de amoníaco y trabajo con contratistas",
        "keyPoints": [
          "Trasiego con procedimiento: vehículo inmovilizado, mangueras vigentes, área aislada y ducha cercana."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "manipulacion-alimentos",
    "title": "Manipulación Higiénica de Alimentos (BPM)",
    "hours": 2,
    "category": "regimen_especial",
    "regulation": "Resolución 2674 de 2013 (Ministerio de Salud y Protección Social), Ley 9 de 1979; referencias técnicas: OMS (cinco claves para la inocuidad) y FDA Food Code",
    "legalNotice": "ATENCIÓN MARCO LEGAL ESPECIAL: según la Res. 2674 de 2013, los manipuladores de alimentos deben tener reconocimiento médico de aptitud y recibir capacitación continua, con un mínimo de 10 horas al año. Esta constancia cubre 2 horas de ese plan. Valide con la Secretaría de Salud de su municipio si exige que el capacitador o la entidad estén inscritos o autorizados.",
    "summary": "Por qué los alimentos enferman, qué exige la Res. 2674 de 2013 al manipulador, la higiene personal y el lavado de manos, la contaminación cruzada y los alérgenos, el control de temperaturas, la recepción y el almacenamiento, la limpieza, desinfección y control de plagas, y qué hacer ante un posible brote.",
    "fieldCase": "En un casino de empresa se cortó pollo crudo en una tabla y, sin lavarla ni desinfectarla, se usó la misma tabla para picar la ensalada. Esa tarde, varios trabajadores presentaron diarrea, fiebre y vómito. El laboratorio confirmó Salmonella.",
    "failureAnalysis": "Falla raíz: contaminación cruzada por utensilios compartidos entre alimentos crudos y listos para consumir, sin un código de colores de tablas ni un procedimiento de limpieza y desinfección entre usos.",
    "onSiteClosure": "Práctica en su empresa: demostrar el lavado de manos ante el supervisor; verificar con el termómetro de la empresa la temperatura de una nevera y de un alimento cocido, y registrarla; aplicar el procedimiento de limpieza y desinfección de una superficie; y completar las horas restantes del plan anual de capacitación de la empresa.",
    "image": "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1000&q=80",
    "modules": [
      {
        "title": "Las enfermedades transmitidas por alimentos y el marco legal",
        "keyPoints": [
          "Una ETA se produce por alimentos con microorganismos, toxinas, químicos o cuerpos extraños."
        ]
      },
      {
        "title": "El manipulador: estado de salud y capacitación obligatoria",
        "keyPoints": [
          "Reconocimiento médico de aptitud antes de empezar, al menos una vez al año y cuando haya razones clínicas."
        ]
      },
      {
        "title": "Prácticas higiénicas y lavado de manos",
        "keyPoints": [
          "Uniforme claro y limpio, cabello cubierto, uñas cortas sin esmalte y sin joyas."
        ]
      },
      {
        "title": "Contaminación, contaminación cruzada y alérgenos",
        "keyPoints": [
          "Contaminación biológica, química y física; la biológica es la causa más frecuente de ETA."
        ]
      },
      {
        "title": "Control de temperaturas: la zona de peligro",
        "keyPoints": [
          "Zona de peligro: entre 5 °C y 60 °C; refrigeración a 5 °C o menos y congelación a -18 °C o menos."
        ]
      },
      {
        "title": "Recepción, almacenamiento y rotación",
        "keyPoints": [
          "Recepción: proveedores confiables, temperatura, fechas, empaques íntegros y características del producto."
        ]
      },
      {
        "title": "Limpieza, desinfección, agua, residuos y plagas",
        "keyPoints": [
          "Plan de saneamiento: limpieza y desinfección, residuos, control de plagas y agua potable."
        ]
      },
      {
        "title": "Servicio, quejas y qué hacer ante un posible brote",
        "keyPoints": [
          "Servir con utensilios, mantener temperaturas y nunca volver a servir lo que regresa de la mesa."
        ]
      },
      {
        "title": "Controles en planta, alérgenos y registros",
        "keyPoints": [
          "Zona de peligro aproximada entre 5 °C y 60 °C: frío a 4 °C o menos, caliente por encima de 60 °C."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "copasst",
    "title": "COPASST: Comité Paritario de Seguridad y Salud en el Trabajo",
    "hours": 2,
    "category": "gestion_sst",
    "regulation": "Res. 2013 de 1986, Decreto-Ley 1295 de 1994, Decreto 1072 de 2015, Res. 0312 de 2019, Res. 1401 de 2007",
    "legalNotice": "Formación para integrantes del COPASST y vigías de SST. Complementa la capacitación que deben brindar el empleador y la ARL. No reemplaza la conformación formal del comité, sus actas ni el acompañamiento del responsable del SG-SST.",
    "summary": "Cómo se conforma y elige el comité, cómo sesiona, qué funciones tiene dentro del SG-SST, cómo hacer inspecciones planeadas, cómo participar en la investigación de accidentes y cómo hacer seguimiento con indicadores.",
    "fieldCase": "En una planta de alimentos, el COPASST llevaba seis meses sin reunirse: las actas se firmaban \"por cumplir\". Un operario reportó dos veces que la guarda de una tajadora estaba suelta. Nadie hizo seguimiento. Semanas después, otro trabajador sufrió una amputación parcial de un dedo en esa misma máquina.",
    "failureAnalysis": "Falla raíz: el comité existía en el papel, pero no inspeccionaba, no hacía seguimiento a los reportes de condiciones inseguras y no exigía el cierre de las acciones.",
    "onSiteClosure": "Práctica en su empresa: realizar con el comité una inspección planeada de un área, registrar los hallazgos con evidencia, priorizarlos, asignar responsables y fechas, y presentar el seguimiento en la siguiente reunión ordinaria.",
    "image": "",
    "modules": [
      {
        "title": "Qué es el COPASST y por qué existe",
        "keyPoints": [
          "El COPASST es el organismo paritario de participación y vigilancia en SST: igual número de representantes del empleador y de los trabajadores."
        ]
      },
      {
        "title": "Quién debe tenerlo y cuántos integrantes",
        "keyPoints": [
          "Con 10 o más trabajadores se conforma el COPASST; con menos de 10, se designa un vigía de SST."
        ]
      },
      {
        "title": "Elección, designación y período",
        "keyPoints": [
          "El empleador nombra a sus representantes; los trabajadores eligen los suyos por votación libre."
        ]
      },
      {
        "title": "Funcionamiento: reuniones, quórum, actas y tiempo",
        "keyPoints": [
          "Reunión ordinaria al menos una vez al mes; extraordinaria ante accidente grave o riesgo inminente, dentro de los cinco días siguientes."
        ]
      },
      {
        "title": "Funciones del COPASST dentro del SG-SST",
        "keyPoints": [
          "Funciones clave: proponer, vigilar, inspeccionar, analizar causas de accidentes, recibir sugerencias y coordinar entre empleador y trabajadores."
        ]
      },
      {
        "title": "Inspecciones de seguridad planeadas",
        "keyPoints": [
          "Inspección planeada: planear, recorrer y observar, registrar con evidencia, priorizar, asignar y hacer seguimiento."
        ]
      },
      {
        "title": "Participación en la investigación de incidentes y accidentes",
        "keyPoints": [
          "El equipo investigador incluye al jefe inmediato, un representante del COPASST o el vigía y el encargado del SG-SST."
        ]
      },
      {
        "title": "Indicadores, seguimiento y límites del comité",
        "keyPoints": [
          "Indicadores mínimos de la Res. 0312: frecuencia, severidad, mortalidad, enfermedad laboral y ausentismo."
        ]
      },
      {
        "title": "Comunicación del COPASST y casos prácticos",
        "keyPoints": [
          "El COPASST recoge inquietudes en todos los turnos y devuelve respuesta a quien reportó."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "comite-convivencia-laboral",
    "title": "Comité de Convivencia Laboral: prevención del acoso laboral",
    "hours": 2,
    "category": "gestion_sst",
    "regulation": "Ley 1010 de 2006, Res. 3461 de 2025 (deroga Res. 652 y 1356 de 2012), Ley 2365 de 2024, Res. 2646 de 2008 y Res. 2764 de 2022",
    "legalNotice": "Formación para integrantes del Comité de Convivencia Laboral, jefes y talento humano. No es asesoría jurídica. Cada caso debe tramitarse con el procedimiento interno de la empresa y el texto vigente de la norma.",
    "summary": "Qué es y qué no es acoso laboral, por qué el acoso sexual tiene una ruta distinta, cómo se conforma el comité según la Resolución 3461 de 2025, cómo se tramita una queja con sus plazos y cómo actuar con imparcialidad y confidencialidad.",
    "fieldCase": "Una operaria presentó una queja contra su supervisor por gritos y humillaciones frente al equipo. El comité la citó a una reunión conjunta con el supervisor sin escucharla antes por separado, y uno de los integrantes comentó el caso en la cafetería. La trabajadora no volvió a confiar en el comité, el conflicto empeoró y terminó en una incapacidad por ansiedad y una demanda.",
    "failureAnalysis": "Falla raíz: el comité no siguió su procedimiento (escuchar primero a cada parte por separado) y rompió la confidencialidad, que es la base de su credibilidad.",
    "onSiteClosure": "Práctica en su empresa: revisar el reglamento interno del comité y su protocolo de confidencialidad, simular con el comité el trámite completo de una queja ficticia con sus plazos, y verificar que la ruta de acoso sexual esté definida y publicada.",
    "image": "",
    "modules": [
      {
        "title": "Por qué existe el Comité de Convivencia Laboral",
        "keyPoints": [
          "Base normativa: Ley 1010 de 2006, Res. 2646 de 2008 y Res. 3461 de 2025, que derogó las Res. 652 y 1356 de 2012."
        ]
      },
      {
        "title": "Qué es acoso laboral y qué no lo es",
        "keyPoints": [
          "Acoso laboral: conducta persistente y demostrable que busca infundir miedo, causar perjuicio, desmotivar o inducir la renuncia."
        ]
      },
      {
        "title": "Acoso sexual: una ruta distinta (Ley 2365 de 2024)",
        "keyPoints": [
          "Acoso sexual (Ley 2365 de 2024): puede ser un solo hecho, no se concilia y cubre el contexto laboral sin importar la vinculación."
        ]
      },
      {
        "title": "Conformación del comité según la Resolución 3461 de 2025",
        "keyPoints": [
          "Integrantes: 1 y 1 (menos de 5 trabajadores), 1 y 1 con suplentes (más de 5 y menos de 20), 2 y 2 con suplentes (más de 20)."
        ]
      },
      {
        "title": "Funcionamiento: reglamento, reuniones y confidencialidad",
        "keyPoints": [
          "Cada comité tiene un reglamento con acuerdos de confidencialidad; sesiona cada mes con la mitad más uno."
        ]
      },
      {
        "title": "Trámite de una queja paso a paso, con sus plazos",
        "keyPoints": [
          "El procedimiento preventivo no puede superar 65 días calendario desde la queja formal."
        ]
      },
      {
        "title": "Habilidades del integrante: escuchar, mediar y no revictimizar",
        "keyPoints": [
          "Escucha activa: hechos concretos, preguntas abiertas y ninguna conclusión anticipada."
        ]
      },
      {
        "title": "Garantías, responsabilidades del empleador y prevención",
        "keyPoints": [
          "El despido de quien se quejó, dentro de los seis meses siguientes, carece de efecto si la autoridad verifica los hechos; también protege a los testigos."
        ]
      },
      {
        "title": "Prevención y mejora del clima laboral",
        "keyPoints": [
          "El comité también previene: identifica señales tempranas y propone acciones."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "primeros-auxilios-svb",
    "title": "Primeros Auxilios y Soporte Vital Básico (SVB)",
    "hours": 2,
    "category": "prevencion_sst",
    "regulation": "Decreto 1072 de 2015 (Plan de Prevención, Preparación y Respuesta ante Emergencias), Res. 0312 de 2019, Ley 1831 de 2017 (uso del DEA en Colombia), Res. 3316 de 2019, Res. 0705 de 2007 (Secretaría Distrital de Salud de Bogotá — obligatoria en Bogotá D.C. y referencia técnica nacional); referencias: Guías AHA de RCP y ACE",
    "legalNotice": "Formación teórica en primeros auxilios y soporte vital básico para trabajadores. No sustituye el entrenamiento práctico presencial con maniquíes de RCP/DEA, la certificación presencial exigida por la Ley 1831 de 2017 y la Res. 3316 de 2019 para espacios de alta afluencia de público, ni la formación reglamentada de brigadas contraincendio (Res. 0256 de 2014). Tampoco habilita para procedimientos médicos invasivos.",
    "summary": "Aprende a evaluar la escena con bioseguridad, activar el SEM (123), realizar valoración primaria, aplicar RCP de alta calidad (30:2), usar el Desfibrilador Externo Automático (DEA), atender atragantamiento (OVACE), controlar hemorragias graves, quemaduras y fracturas en el entorno laboral.",
    "fieldCase": "En el área de despacho de una bodega, un operario de 52 años se desplomó súbitamente y dejó de responder. Tres compañeros se quedaron alrededor tratando de darle agua y abanicarlo durante siete minutos mientras alguien buscaba el número de la ambulancia. Había un DEA en portería a 40 metros, pero nadie sabía cómo encenderlo ni inició compresiones torácicas.",
    "failureAnalysis": "Falla raíz: se perdieron los minutos críticos (primeros 3 a 5 minutos) sin activar el 123, sin iniciar RCP y sin traer el DEA disponible en la empresa; además, intentar dar agua a una persona inconsciente genera alto riesgo de broncoaspiración.",
    "onSiteClosure": "Práctica presencial recomendada con brigada de emergencias: ejercicios con maniquí de RCP adulto (ciclos 30:2 a 100–120/min), simulador de DEA, posición lateral de seguridad, control de hemorragias con vendaje compresivo y simulacro de activación del MEDEVAC de su empresa.",
    "image": "",
    "modules": [
      {
        "title": "Evaluación de la escena, bioseguridad y activación del SEM (123)",
        "keyPoints": [
          "Primero verifique seguridad de la escena y bioseguridad (guantes de nitrilo); nunca genere una segunda víctima."
        ]
      },
      {
        "title": "Valoración primaria (XABCDE) y posición lateral de seguridad",
        "keyPoints": [
          "Las boqueadas agónicas (jadeos lentos e irregulares) NO son respiración normal: inicie RCP."
        ]
      },
      {
        "title": "Paro cardiorrespiratorio y RCP de alta calidad en adultos (30:2)",
        "keyPoints": [
          "RCP de alta calidad: 100 a 120 compresiones/minuto, profundidad de 5 a 6 cm y expansión completa del pecho."
        ]
      },
      {
        "title": "Uso del Desfibrilador Externo Automático (DEA · Ley 1831 de 2017)",
        "keyPoints": [
          "El DEA analiza automáticamente el ritmo y solo autoriza descarga cuando es necesario."
        ]
      },
      {
        "title": "Obstrucción de la vía aérea (OVACE / Heimlich) y hemorragias graves",
        "keyPoints": [
          "En OVACE leve anime a toser; en OVACE grave aplique compresiones abdominales (Heimlich) hacia adentro y arriba."
        ]
      },
      {
        "title": "Quemaduras, fracturas, inmovilización básica y botiquín laboral",
        "keyPoints": [
          "En quemaduras térmicas enfríe con agua a temperatura ambiente 10–20 min; nunca use hielo, cremas caseras ni reviente ampollas."
        ]
      },
      {
        "title": "Emergencias médicas frecuentes: infarto, ataque cerebrovascular, convulsiones y desmayo",
        "keyPoints": [
          "Dolor de pecho con sudor frío o falta de aire: 123, reposo, no dejarla sola y DEA cerca."
        ]
      },
      {
        "title": "Lesiones en ojos, heridas, amputaciones y electrocución",
        "keyPoints": [
          "Químico en el ojo: lavar 15 a 20 minutos; objeto clavado en el ojo o el cuerpo: no retirarlo."
        ]
      },
      {
        "title": "Traslado, rol del primer respondiente y cuidado después del evento",
        "keyPoints": [
          "No se mueve al lesionado salvo peligro inminente; con sospecha de columna, cabeza y tronco alineados."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  },
  {
    "id": "brigada-emergencias",
    "title": "Fundamentos de Brigada de Emergencias y Evacuación (SG-SST)",
    "hours": 2,
    "category": "prevencion_sst",
    "regulation": "Decreto 1072 de 2015 (Art. 2.2.4.6.25 — Prevención, preparación y respuesta ante emergencias), Res. 0312 de 2019 (Estándar 5.1.2 — Brigada de emergencias), Ley 1523 de 2012 (Gestión del Riesgo de Desastres); referencias: NTC 1700, NFPA 10 y Res. 0256 de 2014 (alcance de brigadas contraincendio)",
    "legalNotice": "Formación teórica de apoyo al Plan de Prevención, Preparación y Respuesta ante Emergencias del SG-SST (Decreto 1072 de 2015, Res. 0312 de 2019). No sustituye el entrenamiento práctico presencial ni la certificación reglamentada de Brigadas Contraincendio Clase I, II o III ante cuerpos de bomberos o escuelas autorizadas (Res. 0256 de 2014).",
    "summary": "Aprende cómo se conforma y opera una Brigada de Emergencias en el SG-SST, cómo identificar amenazas y activar el MEDEVAC, dirigir evacuaciones seguras y conteo en punto de encuentro, controlar conatos de incendio, coordinar primeros auxilios y evaluar simulacros reales en la empresa.",
    "fieldCase": "Durante un conato de incendio en el cuarto eléctrico de una planta de empaque, dos trabajadores intentaron apagar las llamas con agua y otro corrió a sacar su maleta del vestidor. Nadie activó la alarma general ni hizo conteo en el punto de encuentro, por lo que al llegar los bomberos se desconocía si faltaban dos contratistas que estaban en el mezanine.",
    "failureAnalysis": "Falla raíz: la brigada no tenía roles claros ni protocolo de alarma y evacuación entrenado; se usó agua en un incendio eléctrico, se permitió el reingreso por objetos personales y no existía control de conteo en el punto de encuentro.",
    "onSiteClosure": "Práctica presencial recomendada en su empresa: recorrido físico por rutas de evacuación, puntos de encuentro, gabinetes y extintores; ejercicio práctico de manejo de extintores y evacuación con toma de tiempos, y entrenamiento reglamentado con cuerpo de bomberos o escuela autorizada si la empresa requiere Brigada Contraincendio (Res. 0256 de 2014).",
    "image": "",
    "modules": [
      {
        "title": "Conformación, roles y marco legal de la Brigada de Emergencias",
        "keyPoints": [
          "Decreto 1072/2015 y Res. 0312/2019 exigen Plan de Emergencias y Brigada conformada, capacitada y dotada."
        ]
      },
      {
        "title": "Identificación de amenazas, vulnerabilidad y activación del MEDEVAC",
        "keyPoints": [
          "Las amenazas se clasifican en naturales, tecnológicas y sociales; el plan debe responder a las reales de cada sede."
        ]
      },
      {
        "title": "Evacuación segura, rutas, puntos de encuentro y conteo de personal",
        "keyPoints": [
          "En evacuación: caminar rápido sin correr, no usar ascensores y nunca devolverse por objetos personales."
        ]
      },
      {
        "title": "Prevención y control inicial de conatos de incendio",
        "keyPoints": [
          "Solo se atacan conatos pequeños con el extintor correcto, salida despejada a la espalda y sin humo denso."
        ]
      },
      {
        "title": "Coordinación con primeros auxilios, rescate básico y organismos de socorro",
        "keyPoints": [
          "Nunca mueva a un lesionado con posible trauma espinal salvo peligro inminente de incendio, explosión o colapso."
        ]
      },
      {
        "title": "Planeación, ejecución y evaluación de simulacros en la empresa",
        "keyPoints": [
          "El Decreto 1072/2015 exige mínimo un simulacro anual con trabajadores, contratistas y visitantes."
        ]
      },
      {
        "title": "Plan de emergencias: análisis de vulnerabilidad y procedimientos operativos",
        "keyPoints": [
          "El análisis de vulnerabilidad evalúa personas, recursos y sistemas frente a cada amenaza."
        ]
      },
      {
        "title": "Derrames, fugas de gas y emergencias con materiales peligrosos",
        "keyPoints": [
          "Identificar el producto con la etiqueta y la ficha; si se desconoce, tratarlo como peligroso."
        ]
      },
      {
        "title": "Después de la emergencia: retorno, apoyo a las personas y lecciones aprendidas",
        "keyPoints": [
          "Nadie regresa a un área evacuada sin autorización y sin verificar estructura, fugas y electricidad."
        ]
      }
    ],
    "scenarios": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "exam": [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {},
      {}
    ],
    "workshops": [],
    "project": null
  }
];
