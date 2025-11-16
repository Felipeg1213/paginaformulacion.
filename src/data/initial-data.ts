import { PersonalRow, MateriaPrimaRow, EquipoRow, InversionRow, AmortizacionRow, DepreciacionRow, EstadoResultadosRow, FlujoEfectivoRow, RazonesFinancierasRow } from "@/types/excel-data";

export const personalYear1: PersonalRow[] = [
  {
    id: "p1-1",
    descripcion: "Gerente inventario",
    cantidad: 1,
    sueldoMensual: 5000000,
    sueldoAnual: 60000000,
    primas: 6000000,
    cesantias: 500000,
    interesesCesantias: 60000,
    salud: 425000,
    pension: 600000,
    arl: 26100,
    vacaciones: 3000000,
    total: 70611100
  },
  {
    id: "p1-2",
    descripcion: "Coordinador de control de inventarios",
    cantidad: 1,
    sueldoMensual: 3500000,
    sueldoAnual: 42000000,
    primas: 3500000,
    cesantias: 291666,
    interesesCesantias: 35000,
    salud: 297500,
    pension: 420000,
    arl: 18270,
    vacaciones: 1750000,
    total: 48312436
  },
  {
    id: "p1-3",
    descripcion: "Auxiliar de almacen",
    cantidad: 1,
    sueldoMensual: 1600000,
    sueldoAnual: 19200000,
    primas: 1600000,
    cesantias: 133333,
    interesesCesantias: 16000,
    salud: 136000,
    pension: 192000,
    arl: 8352,
    vacaciones: 800000,
    total: 22085685
  },
  {
    id: "p1-4",
    descripcion: "Auxiliar de Inventarios",
    cantidad: 1,
    sueldoMensual: 2000000,
    sueldoAnual: 24000000,
    primas: 2000000,
    cesantias: 166666,
    interesesCesantias: 20000,
    salud: 170000,
    pension: 240000,
    arl: 10440,
    vacaciones: 1000000,
    total: 27607106
  },
  {
    id: "p1-5",
    descripcion: "Coordinador de compras/abastecimiento",
    cantidad: 1,
    sueldoMensual: 3000000,
    sueldoAnual: 36000000,
    primas: 3000000,
    cesantias: 250000,
    interesesCesantias: 30000,
    salud: 255000,
    pension: 360000,
    arl: 15660,
    vacaciones: 1500000,
    total: 41410660
  },
  {
    id: "p1-6",
    descripcion: "Analista de Mercado",
    cantidad: 1,
    sueldoMensual: 3200000,
    sueldoAnual: 38400000,
    primas: 3200000,
    cesantias: 266666,
    interesesCesantias: 32000,
    salud: 272000,
    pension: 384000,
    arl: 16704,
    vacaciones: 1600000,
    total: 44171370
  },
  {
    id: "p1-7",
    descripcion: "Gerente de Finanzas",
    cantidad: 1,
    sueldoMensual: 5000000,
    sueldoAnual: 60000000,
    primas: 7000000,
    cesantias: 583333,
    interesesCesantias: 70000,
    salud: 425000,
    pension: 600000,
    arl: 26100,
    vacaciones: 3500000,
    total: 72204433
  },
  {
    id: "p1-8",
    descripcion: "Contadora",
    cantidad: 1,
    sueldoMensual: 4000000,
    sueldoAnual: 48000000,
    primas: 4800000,
    cesantias: 400000,
    interesesCesantias: 48000,
    salud: 340000,
    pension: 480000,
    arl: 20880,
    vacaciones: 2400000,
    total: 56488880
  },
  {
    id: "p1-9",
    descripcion: "Auxiliar de Caja",
    cantidad: 1,
    sueldoMensual: 2200000,
    sueldoAnual: 26400000,
    primas: 2200000,
    cesantias: 183333,
    interesesCesantias: 22000,
    salud: 187000,
    pension: 264000,
    arl: 11484,
    vacaciones: 1100000,
    total: 30367817
  },
  {
    id: "p1-10",
    descripcion: "Gerente de Marketing",
    cantidad: 1,
    sueldoMensual: 5000000,
    sueldoAnual: 60000000,
    primas: 6000000,
    cesantias: 500000,
    interesesCesantias: 60000,
    salud: 425000,
    pension: 600000,
    arl: 26100,
    vacaciones: 2500000,
    total: 70111100
  },
  {
    id: "p1-11",
    descripcion: "Coordinador de Estrategias Comerciales",
    cantidad: 1,
    sueldoMensual: 4000000,
    sueldoAnual: 48000000,
    primas: 4000000,
    cesantias: 333333,
    interesesCesantias: 40000,
    salud: 340000,
    pension: 480000,
    arl: 20880,
    vacaciones: 2000000,
    total: 55214213
  },
  {
    id: "p1-12",
    descripcion: "Coordinador de Servicio al Cliente",
    cantidad: 1,
    sueldoMensual: 3800000,
    sueldoAnual: 45600000,
    primas: 3800000,
    cesantias: 316667,
    interesesCesantias: 38000,
    salud: 323000,
    pension: 456000,
    arl: 19836,
    vacaciones: 1900000,
    total: 52453503
  },
  {
    id: "p1-13",
    descripcion: "Gerente de Operaciones de Cocina",
    cantidad: 1,
    sueldoMensual: 5000000,
    sueldoAnual: 60000000,
    primas: 6500000,
    cesantias: 541667,
    interesesCesantias: 65000,
    salud: 425000,
    pension: 600000,
    arl: 26100,
    vacaciones: 2500000,
    total: 70657767
  },
  {
    id: "p1-14",
    descripcion: "Coordinador de Calidad y Seguridad Alimentaria",
    cantidad: 1,
    sueldoMensual: 4000000,
    sueldoAnual: 48000000,
    primas: 4000000,
    cesantias: 333333,
    interesesCesantias: 40000,
    salud: 340000,
    pension: 480000,
    arl: 20880,
    vacaciones: 2000000,
    total: 55214213
  },
  {
    id: "p1-15",
    descripcion: "Cocinero",
    cantidad: 1,
    sueldoMensual: 2600000,
    sueldoAnual: 31200000,
    primas: 2600000,
    cesantias: 216667,
    interesesCesantias: 26000,
    salud: 221000,
    pension: 312000,
    arl: 13572,
    vacaciones: 1300000,
    total: 35889239
  }
];

export const materiaPrima: MateriaPrimaRow[] = [
  {
    id: "mp-1",
    descripcion: "Mazorca",
    cantidad: 0.19,
    costoUnitario: 1100,
    costoTotal: 212
  },
  {
    id: "mp-2",
    descripcion: "Queso campesino",
    cantidad: 0.02,
    costoUnitario: 10000,
    costoTotal: 220
  },
  {
    id: "mp-3",
    descripcion: "Mantequilla",
    cantidad: 0.01,
    costoUnitario: 8000,
    costoTotal: 80
  },
  {
    id: "mp-4",
    descripcion: "Ameros",
    cantidad: 0.02,
    costoUnitario: 500,
    costoTotal: 100
  },
  {
    id: "mp-5",
    descripcion: "Sal",
    cantidad: 0.01,
    costoUnitario: 5000,
    costoTotal: 35
  },
  {
    id: "mp-6",
    descripcion: "Azúcar",
    cantidad: 0.01,
    costoUnitario: 1300,
    costoTotal: 7
  }
];

export const equipos: EquipoRow[] = [
  {
    id: "eq-1",
    descripcion: "Vitrina refrigerada horizontal (mostrador)",
    cantidad: 1,
    costoUnitario: 14990000,
    total: 14990000
  },
  {
    id: "eq-2",
    descripcion: "Vitrina refrigerada vertical - modelo A",
    cantidad: 2,
    costoUnitario: 7399000,
    total: 14798000
  },
  {
    id: "eq-3",
    descripcion: "Vitrina refrigerada vertical - modelo B",
    cantidad: 1,
    costoUnitario: 9546156,
    total: 9546156
  },
  {
    id: "eq-4",
    descripcion: "Nevera vertical comercial 755 L",
    cantidad: 2,
    costoUnitario: 6529900,
    total: 13059800
  },
  {
    id: "eq-5",
    descripcion: "Máquina de café espresso 2 grupos",
    cantidad: 1,
    costoUnitario: 23865000,
    total: 23865000
  },
  {
    id: "eq-6",
    descripcion: "Molino de café profesional",
    cantidad: 1,
    costoUnitario: 4100000,
    total: 4100000
  },
  {
    id: "eq-7",
    descripcion: "Licuadora",
    cantidad: 1,
    costoUnitario: 1545167,
    total: 1545167
  },
  {
    id: "eq-8",
    descripcion: "Freidora industrial (1 un compartimiento)",
    cantidad: 1,
    costoUnitario: 3817400,
    total: 3817400
  },
  {
    id: "eq-9",
    descripcion: "Plancha para asar",
    cantidad: 1,
    costoUnitario: 1282300,
    total: 1282300
  },
  {
    id: "eq-10",
    descripcion: "Campana extractora comercial",
    cantidad: 1,
    costoUnitario: 1350000,
    total: 1350000
  },
  {
    id: "eq-11",
    descripcion: "Fabricador de hielo (10 kg - ejemplo)",
    cantidad: 1,
    costoUnitario: 4274900,
    total: 4274900
  },
  {
    id: "eq-12",
    descripcion: "Lavavajillas industrial (Claseq D3000 ej.)",
    cantidad: 1,
    costoUnitario: 16541000,
    total: 16541000
  },
  {
    id: "eq-13",
    descripcion: "Microondas",
    cantidad: 3,
    costoUnitario: 1199900,
    total: 3599700
  },
  {
    id: "eq-14",
    descripcion: "PC (para las ordenes)",
    cantidad: 1,
    costoUnitario: 2800000,
    total: 2800000
  },
  {
    id: "eq-15",
    descripcion: "Escritorio ejecutivo",
    cantidad: 3,
    costoUnitario: 1200000,
    total: 3600000
  },
  {
    id: "eq-16",
    descripcion: "Escritorio estándar",
    cantidad: 4,
    costoUnitario: 850000,
    total: 3400000
  },
  {
    id: "eq-17",
    descripcion: "Silla ergonómica ejecutiva",
    cantidad: 1,
    costoUnitario: 950000,
    total: 950000
  },
  {
    id: "eq-18",
    descripcion: "Silla ergonómica estándar",
    cantidad: 17,
    costoUnitario: 800000,
    total: 13600000
  },
  {
    id: "eq-19",
    descripcion: "Archivador metálico",
    cantidad: 6,
    costoUnitario: 750000,
    total: 4500000
  },
  {
    id: "eq-20",
    descripcion: "Estantería",
    cantidad: 3,
    costoUnitario: 650000,
    total: 1950000
  },
  {
    id: "eq-21",
    descripcion: "Computador de escritorio",
    cantidad: 14,
    costoUnitario: 2800000,
    total: 39200000
  },
  {
    id: "eq-22",
    descripcion: "Impresora multifuncional",
    cantidad: 1,
    costoUnitario: 1500000,
    total: 1500000
  },
  {
    id: "eq-23",
    descripcion: "Teléfono fijo",
    cantidad: 3,
    costoUnitario: 250000,
    total: 750000
  },
  {
    id: "eq-24",
    descripcion: "Router + Red local",
    cantidad: 1,
    costoUnitario: 2500000,
    total: 2500000
  },
  {
    id: "eq-25",
    descripcion: "Aire acondicionado",
    cantidad: 3,
    costoUnitario: 2200000,
    total: 6600000
  },
  {
    id: "eq-26",
    descripcion: "Cafetera y dispensador de agua",
    cantidad: 2,
    costoUnitario: 600000,
    total: 1200000
  },
  {
    id: "eq-27",
    descripcion: "Extintores, señalización y botiquín",
    cantidad: 1,
    costoUnitario: 700000,
    total: 700000
  },
  {
    id: "eq-28",
    descripcion: "Facebook e instagram ADS",
    cantidad: 12,
    costoUnitario: 1860000,
    total: 15000000
  },
  {
    id: "eq-29",
    descripcion: "Volantes",
    cantidad: 12,
    costoUnitario: 1500000,
    total: 18000000
  }
];

export const inversiones: InversionRow[] = [
  {
    id: "inv-1",
    descripcion: "Terrenos",
    inversionTotal: 5000000,
    fondosPropios: 2750000,
    banco: 1500000,
    otrasFuentes: 750000
  },
  {
    id: "inv-2",
    descripcion: "Edificio",
    inversionTotal: 2000000,
    fondosPropios: 1100000,
    banco: 600000,
    otrasFuentes: 300000
  },
  {
    id: "inv-3",
    descripcion: "Mobiliario y equipos",
    inversionTotal: 80450000,
    fondosPropios: 44247500,
    banco: 24135000,
    otrasFuentes: 12067500
  },
  {
    id: "inv-4",
    descripcion: "Maquinas y equipos",
    inversionTotal: 115569423,
    fondosPropios: 63563183,
    banco: 34670827,
    otrasFuentes: 17335413
  },
  {
    id: "inv-5",
    descripcion: "Programas IOT",
    inversionTotal: 33000000,
    fondosPropios: 18150000,
    banco: 9900000,
    otrasFuentes: 4950000
  }
];

export const amortizacion: AmortizacionRow[] = [
  {
    id: "am-1",
    año: 1,
    pagoPeriodico: 21033818,
    pagoIntereses: 18147568,
    pagoCapital: 2886251,
    saldo: 97933571
  },
  {
    id: "am-2",
    año: 2,
    pagoPeriodico: 21033818,
    pagoIntereses: 17628043,
    pagoCapital: 3405776,
    saldo: 94527795
  },
  {
    id: "am-3",
    año: 3,
    pagoPeriodico: 21033818,
    pagoIntereses: 17015003,
    pagoCapital: 4018815,
    saldo: 90508980
  },
  {
    id: "am-4",
    año: 4,
    pagoPeriodico: 21033818,
    pagoIntereses: 16291616,
    pagoCapital: 4742202,
    saldo: 85766778
  }
];

export const depreciacion: DepreciacionRow[] = [
  {
    id: "dep-1",
    activos: "TERRENO",
    valorActivos: 5000000,
    vidaUtil: null,
    depreciacion: 0,
    porcentajeSalvamento: 150,
    valorSalvamento: 7500000
  },
  {
    id: "dep-2",
    activos: "EDIFICIO",
    valorActivos: 2000000,
    vidaUtil: 30,
    depreciacion: 66666.67,
    porcentajeSalvamento: 82,
    valorSalvamento: 1640000
  },
  {
    id: "dep-3",
    activos: "MAQ Y EQUIPOS PROD",
    valorActivos: 115569423,
    vidaUtil: 10,
    depreciacion: 11556942.30,
    porcentajeSalvamento: 15,
    valorSalvamento: 17335413.45
  },
  {
    id: "dep-4",
    activos: "MOBILIARIO Y EQUIPOS OFI",
    valorActivos: 80450000,
    vidaUtil: 5,
    depreciacion: 16090000,
    porcentajeSalvamento: 10,
    valorSalvamento: 21625000.00
  },
  {
    id: "dep-5",
    activos: "EQUIPO DE REPARTO",
    valorActivos: 86500000,
    vidaUtil: 5,
    depreciacion: 17300000,
    porcentajeSalvamento: 25,
    valorSalvamento: 21625000
  },
  {
    id: "dep-6",
    activos: "Gastos de organización",
    valorActivos: 1100000,
    vidaUtil: 5,
    depreciacion: 220000,
    porcentajeSalvamento: 0,
    valorSalvamento: 0
  }

];

export const estadoResultados: EstadoResultadosRow[] = [
  {
    id: "er-1",
    detalle: "Producción",
    año0: 0,
    año1: 53000,
    año2: 63600,
    año3: 66780,
    año4: 68119,
    año5: 69483,
    año6: 70838,
    año7: 72220,
    año8: 73622,
    año9: 75045,
    año10: 76489
  },
  {
    id: "er-2",
    detalle: "Ingreso",
    año0: 0,
    año1: 703646787,
    año2: 844376144,
    año3: 886594952,
    año4: 904326851,
    año5: 922413388,
    año6: 940861655,
    año7: 959678889,
    año8: 978972466,
    año9: 998449916,
    año10: 1018418914
  },
  {
    id: "er-3",
    detalle: "Venta de Maq",
    año0: 0,
    año1: 0,
    año2: 0,
    año3: 0,
    año4: 0,
    año5: 0,
    año6: 0,
    año7: 0,
    año8: 40225000,
    año9: 0,
    año10: 0
  },
  {
    id: "er-4",
    detalle: "Costos Variables",
    año0: 0,
    año1: -386613635,
    año2: -463936362,
    año3: -487133180,
    año4: -496875844,
    año5: -506813361,
    año6: -516949628,
    año7: -527288620,
    año8: -537834393,
    año9: -548591081,
    año10:-559562902
  },
  {
    id: "er-5",
    detalle: "Costos Fijos",
    año0: 0,
    año1: -382891670,
    año2: -382891670,
    año3: -382891670,
    año4: -382891670,
    año5: -382891670,
    año6: -382891670,
    año7: -382891670,
    año8: -382891670,
    año9: -382891670,
    año10:-382891670
  },
  {
    id: "er-6",
    detalle: "Depre.const",
    año0: 0,
    año1: -50000,
    año2: -50000,
    año3: -50000,
    año4: -50000,
    año5: -50000,
    año6: -50000,
    año7: -50000,
    año8: -50000,
    año9: -50000,
    año10: -50000
  },
  {
    id: "er-7",
    detalle: "Depre.Maquinas",
    año0: 0,
    año1: -4022500,
    año2: -8045000,
    año3: -8045000,
    año4: -8045000,
    año5: -8045000,
    año6: -8045000,
    año7: -8045000,
    año8: -8045000,
    año9: -8045000,
    año10:-8045000
  },
  {
    id: "er-8",
    detalle: "Valor en Libros",
    año0: 0,
    año1: 0,
    año2: 0,
    año3: 0,
    año4: 0,
    año5: 0,
    año6: 0,
    año7: 0,
    año8: 2500000,
    año9: 0,
    año10: 0
  },
  {
    id: "er-9",
    detalle: "UTILIDAD ANTES DE IMPUESTOS",
    año0: 0,
    año1: -69931018,
    año2: -10546888,
    año3: 8475102,
    año4: 16464337,
    año5: 24613357,
    año6: 32925358,
    año7: 41403598,
    año8: 50051404,
    año9: 58872165,
    año10: 67869342
  },
  {
    id: "er-10",
    detalle: "Impuestos",
    año0: 0,
    año1: 11888273,
    año2: 1792971,
    año3: -1440767,
    año4: -2798937,
    año5: -4184271,
    año6: -5597311,
    año7: -7038612,
    año8: -8508739,
    año9: -10008268,
    año10: -11537788
  },
  {
    id: "er-11",
    detalle: "Utilidad Neta",
    año0: 0,
    año1: -58042745,
    año2: -8753917,
    año3: 7034334,
    año4: 13665400,
    año5: 20429086,
    año6: 27328047,
    año7: 34364986,
    año8: 41542665,
    año9: 48863897,
    año10: 56331554
  },
  {
    id: "er-12",
    detalle: "Depre.Const",
    año0: 0,
    año1: 50000,
    año2: 50000,
    año3: 50000,
    año4: 50000,
    año5: 50000,
    año6: 50000,
    año7: 50000,
    año8: 50000,
    año9: 50000,
    año10: 50000
  },
  {
    id: "er-13",
    detalle: "Depre.Maquinas",
    año0: 0,
    año1: 4022500,
    año2: 8045000,
    año3: 8045000,
    año4: 8045000,
    año5: 8045000,
    año6: 8045000,
    año7: 8045000,
    año8: 8045000,
    año9: 8045000,
    año10: 8045000
  },
  {
    id: "er-14",
    detalle: "Valor en Libros",
    año0: 0,
    año1: 0,
    año2: 0,
    año3: 0,
    año4: 0,
    año5: 0,
    año6: -2500000.00,
    año7: 0,
    año8: 0,
    año9: 0,
    año10: 0
  },
  {
    id: "er-15",
    detalle: "Terreno",
    año0: -5000000,
    año1: 0,
    año2: 0,
    año3: 0,
    año4: 0,
    año5: 0,
    año6: 0,
    año7: 0,
    año8: 0,
    año9: 0,
    año10: 0
  },
  {
    id: "er-16",
    detalle: "Construccion",
    año0: -2000000,
    año1: 0,
    año2: 0,
    año3: 0,
    año4: 0,
    año5: 0,
    año6: 0,
    año7: 0,
    año8: 0,
    año9: 0,
    año10: 0
  },
  {
    id: "er-17",
    detalle: "Maquinaria",
    año0: -80450000,
    año1: 0,
    año2: 0,
    año3: 0,
    año4: 0,
    año5: 0,
    año6: -80450000,
    año7: 0,
    año8: 0,
    año9: 0,
    año10: 0
  },
  {
    id: "er-18",
    detalle: "Capital de trabajo",
    año0: -384752653,
    año1: -38661364,
    año2: -11598409,
    año3: -4871332,
    año4: -4968758,
    año5: -5068134,
    año6: -5169496,
    año7: -5272886,
    año8: -5378344,
    año9: -5485911,
    año10: 471227286
  },
  {
    id: "er-19",
    detalle: "Flujo del proyecto",
    año0: -472202653,
    año1: -92631608,
    año2: -12257326,
    año3: 10258002,
    año4: 16791641,
    año5: 23455953,
    año6: -52696449,
    año7: 37187100,
    año8: 44259321,
    año9: 51472986,
    año10: 535653840
  }
];

export const flujoEfectivo: FlujoEfectivoRow[] = [
  {
    id: "fe-1",
    detalle: "Utilidad Bruta",
    año0: 0,
    año1: 2349193,
    año2: 2466652.65,
    año3: 2589985.283,
    año4: 2719484.547,
    año5: 2855458.774
  },
  {
    id: "fe-2",
    detalle: "Gastos NO Desembolsables",
    año0: 0,
    año1: 1027067,
    año2: 1027067,
    año3: 1027067,
    año4: 1027067,
    año5: 1027067
  },
  {
    id: "fe-3",
    detalle: "Inversión",
    año0: -15434000,
    año1: 0,
    año2: 0,
    año3: 0,
    año4: 0,
    año5: 0
  },
  {
    id: "fe-4",
    detalle: "Prestamo",
    año0: 6945300,
    año1: 0,
    año2: 0,
    año3: 0,
    año4: 0,
    año5: 0
  },
  {
    id: "fe-5",
    detalle: "Pago de capital",
    año0: 0,
    año1: -228483,
    año2: -228483,
    año3: -228483,
    año4: -228483,
    año5: -228483
  },
  {
    id: "fe-6",
    detalle: "Rescate del Capital de Trabajo",
    año0: 0,
    año1: 0,
    año2: 0,
    año3: 0,
    año4: 0,
    año5: 2160000
  },
  {
    id: "fe-7",
    detalle: "Flujo de efectivo en venta de Act",
    año0: -8488700,
    año1: 3147777,
    año2: 3265237,
    año3: 3388569.28,
    año4: 3518069,
    año5: 5814043
  },
];

export const razonesFinancieras: RazonesFinancierasRow[] = [
  {
    id: "rf-1",
    razon: "MARGEN DE UTILIDAD NETA",
    año1: 0.613129991,
    año2: 0.713744705,
    año3: 0,
    año4: 0,
    año5: 0
  },
  {
    id: "rf-2",
    razon: "ROTACION DE ACTIVOS",
    año1: 5.746497423,
    año2: 0.117440525,
    año3: 0,
    año4: 0,
    año5: 0
  },
  {
    id: "rf-3",
    razon: "RENDIMIENTO SOBRE LOS ACTIVOS",
    año1: -6.74588828,
    año2: 0,
    año3: 0,
    año4: 0,
    año5: 0
  },
  {
    id: "rf-4",
    razon: "RENDIMIENTO SOBRE EL CAPITAL",
    año1: 1.129772298,
    año2: 0,
    año3: 0,
    año4: 0,
    año5: 0
  },
  {
    id: "rf-5",
    razon: "INDICE DE DEUDA",
    año1: 0.613129991,
    año2: 0.613129991,
    año3: 0,
    año4: 0,
    año5: 0
  }
];
