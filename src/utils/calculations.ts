import { PersonalRow, MateriaPrimaRow, EquipoRow, InversionRow, DepreciacionRow, AmortizacionRow, EstadoResultadosRow, FlujoEfectivoRow, RazonesFinancierasRow } from "@/types/excel-data";

export const calculateDepreciacion = (equipos: EquipoRow[]): DepreciacionRow[] => {
  const rows: DepreciacionRow[] = [];

  equipos.forEach((equipo, index) => {
    const valorActivos = equipo.costoUnitario * equipo.cantidad;
    const vidaUtil = 5; // Asumiendo vida útil de 5 años, puede ajustarse
    const depreciacion = valorActivos / vidaUtil;
    const porcentajeSalvamento = 10; // 10% valor de salvamento
    const valorSalvamento = valorActivos * (porcentajeSalvamento / 100);

    rows.push({
      id: `dep-${index + 1}`,
      activos: equipo.descripcion,
      valorActivos,
      vidaUtil,
      depreciacion,
      porcentajeSalvamento,
      valorSalvamento
    });
  });

  return rows;
};

export const calculateAmortizacion = (capital: number, tasa: number, periodo: number, tipoAmortizacion: string): AmortizacionRow[] => {
  if (capital === 0 || periodo === 0) return [];

  const tasaMensual = tasa / 100 / 12; // Assuming monthly payments
  const pagoMensual = (capital * tasaMensual) / (1 - Math.pow(1 + tasaMensual, -periodo));

  const rows: AmortizacionRow[] = [];
  let saldo = capital;

  for (let i = 1; i <= periodo; i++) {
    const pagoIntereses = saldo * tasaMensual;
    const pagoCapital = pagoMensual - pagoIntereses;
    saldo = saldo - pagoCapital;

    rows.push({
      id: `amort-${i}`,
      año: i,
      pagoPeriodico: pagoMensual,
      pagoIntereses,
      pagoCapital,
      saldo: saldo > 0 ? saldo : 0
    });
  }

  return rows;
};

// Constants
const PRECIO_UNITARIO = 13330; // Fixed unit price
const COSTO_POR_PRODUCTO = 418389185 / 72000; // Cost per product from year 1 data

export const calculateEstadoResultados = (
  personal: PersonalRow[],
  materiaPrima: MateriaPrimaRow[],
  depreciacion: DepreciacionRow[],
  amortizacion: AmortizacionRow[],
  inversiones: InversionRow[],
  produccionBase: number = 72000,
  lotes: number = 1,
  margenDeGanancia: number = 30
): EstadoResultadosRow[] => {

  // Calculate production with growth rules
  const production = [produccionBase]; // Year 1 = P
  production.push(produccionBase * 1.2); // Year 2 = P × 1.20
  production.push(production[1] * 1.05); // Year 3 = P × 1.05
  for (let i = 3; i < 10; i++) {
    production.push(production[i - 1] * 1.02); // Years 4-10 = previous year × 1.02
  }

  // Calculate annual amortization (sum of all monthly payments)
  const amortizacionAnual = amortizacion.reduce((sum, a) => sum + a.pagoPeriodico, 0);

  // Calculate costs from Personal table
  const administrativa = personal
    .filter(p => ['Gerente inventario', 'Coordinador de control de inventarios', 'Auxiliar de almacen', 'Auxiliar de Inventarios', 'Coordinador de compras/abastecimiento', 'Analista de Mercado', 'Gerente de Finanzas', 'Analista de Costos o Presupuestos', 'Contadora', 'Auxiliar de Caja'].includes(p.descripcion))
    .reduce((sum, p) => sum + p.total, 0);

  const ventas = personal
    .filter(p => ['Gerente de Marketing', 'Coordinador de Estrategias Comerciales', 'Coordinador de Servicio al Cliente'].includes(p.descripcion))
    .reduce((sum, p) => sum + p.total, 0);

  const produccionPersonal = personal
    .filter(p => ['Gerente de Operaciones de Cocina', 'Coordinador de Calidad y Seguridad Alimentaria', 'Cocinero'].includes(p.descripcion))
    .reduce((sum, p) => sum + p.total, 0);

  // Calculate Materia Prima costs
  const costoMateriaPrima = lotes * materiaPrima.reduce((sum, mp) => sum + mp.costoTotal, 0) * produccionBase;

  // Costo Variable Unitario = (Ventas + Produccion + Materia Prima) / Production
  const costoVariableUnitario = (ventas + produccionPersonal + costoMateriaPrima) / produccionBase;

  // Costo Fijo Unitario = Administrativa / Production
  const costoFijoUnitario = administrativa / produccionBase;

  // Costo Total Unitario
  const costoTotalUnitario = costoVariableUnitario + costoFijoUnitario;

  // Precio Unitario = Costo Total Unitario / (1 - margen)
  const precioUnitario = costoTotalUnitario / (1 - margenDeGanancia / 100);

  // Ingreso = production * precioUnitario
  const ingreso = production.map(p => p * precioUnitario);

  // Venta de Maq (hardcoded as per original)
  const ventaMaq = [0, 0, 0, 0, 0, 0, 0, 43025000, 0, 0];

  // Costos Variables = costoVariableUnitario * production * -1
  const costosVariables = production.map(p => costoVariableUnitario * p * -1);

  // Costos Fijos = administrativa * -1 (constant for all years)
  const costosFijos = Array(10).fill(administrativa * -1);

  // Depreciations from Inversiones table
  const terreno = inversiones.find(inv => inv.descripcion.toLowerCase().includes('terreno'))?.inversionTotal || 0;
  const edificio = inversiones.find(inv => inv.descripcion.toLowerCase().includes('edificio') || inv.descripcion.toLowerCase().includes('construccion'))?.inversionTotal || 0;
  const mobiliarioOficina = inversiones.find(inv => inv.descripcion.toLowerCase().includes('mobiliario') || inv.descripcion.toLowerCase().includes('oficina'))?.inversionTotal || 0;
  const maquinasEquipos = inversiones.find(inv => inv.descripcion.toLowerCase().includes('maquinas') || inv.descripcion.toLowerCase().includes('equipos'))?.inversionTotal || 0;

  // Depre.Const = terreno / 40 (constant)
  const depreConst = Array(10).fill(terreno / 40);

  // Depre.Maquinas = (edificio + mobiliarioOficina) / 10 (constant)
  const depreMaquinas = Array(10).fill((edificio + mobiliarioOficina) / 10);

  // Valor en Libros = terreno / 2 (constant)
  const valorLibros = Array(10).fill(terreno / 2);

  // Utilidad Antes de Impuestos
  const utilidadAntesImpuestos = ingreso.map((ing, i) => {
    let uai = ing + ventaMaq[i] + costosVariables[i] + costosFijos[i] - depreConst[i] - depreMaquinas[i] - amortizacionAnual;
    if (i === 5) { // Year 6
      uai -= valorLibros[i];
    }
    return uai;
  });

  // Impuestos = UAI × 0.17
  const impuestos = utilidadAntesImpuestos.map(u => u * 0.17);

  // Utilidad Neta = UAI + Impuestos
  const utilidadNeta = utilidadAntesImpuestos.map((u, i) => u + impuestos[i]);

  // Depreciaciones para Flujo
  const depreConstFlujo = depreConst.map(d => d * -1);
  const depreMaquinasFlujo = depreMaquinas.map(d => d * -1);
  const valorLibrosFlujo = Array(10).fill(0);
  valorLibrosFlujo[5] = valorLibros[5] * -1; // Year 6

  // Terreno, Construccion, Maquinaria (only in certain years)
  const terrenoArray = Array(10).fill(0);
  const construccionArray = Array(10).fill(0);
  const maquinariaArray = Array(10).fill(0);
  // Set año0 values from initial investments
  terrenoArray[0] = -terreno;
  construccionArray[0] = -edificio;
  maquinariaArray[0] = -maquinasEquipos;

  // Capital de Trabajo
  const capitalTrabajo = [];
  // Year 0: (Costos Variables Year 1 + Costos Fijos Year 1) / 2
  capitalTrabajo.push((costosVariables[0] + costosFijos[0]) / 2);
  // Years 1-9: (Costos Variables current - Costos Variables next) / 2
  for (let i = 0; i < 9; i++) {
    capitalTrabajo.push((costosVariables[i] - costosVariables[i + 1]) / 2);
  }
  // Year 10: Sum of Capital de Trabajo from Year 0 to Year 9
  capitalTrabajo.push(capitalTrabajo.reduce((sum, val) => sum + val, 0));

  // Valor de Recuperación (simplified)
  const valorRecuperacion = Array(10).fill(0);

  // Flujo del Proyecto = sum from Utilidad Neta to Capital de Trabajo
  const flujoProyecto = utilidadNeta.map((un, i) => {
    return un + depreConstFlujo[i] + depreMaquinasFlujo[i] + valorLibrosFlujo[i] + terrenoArray[i] + construccionArray[i] + maquinariaArray[i] + capitalTrabajo[i] + valorRecuperacion[i];
  });

  return [
    {
      id: "er-1",
      detalle: "Producción",
      año0: 0,
      año1: production[0],
      año2: production[1],
      año3: production[2],
      año4: production[3],
      año5: production[4],
      año6: production[5],
      año7: production[6],
      año8: production[7],
      año9: production[8],
      año10: production[9]
    },
    {
      id: "er-2",
      detalle: "Ingreso",
      año0: 0,
      año1: ingreso[0],
      año2: ingreso[1],
      año3: ingreso[2],
      año4: ingreso[3],
      año5: ingreso[4],
      año6: ingreso[5],
      año7: ingreso[6],
      año8: ingreso[7],
      año9: ingreso[8],
      año10: ingreso[9]
    },
    {
      id: "er-3",
      detalle: "Venta de Maq",
      año0: 0,
      año1: ventaMaq[0],
      año2: ventaMaq[1],
      año3: ventaMaq[2],
      año4: ventaMaq[3],
      año5: ventaMaq[4],
      año6: ventaMaq[5],
      año7: ventaMaq[6],
      año8: ventaMaq[7],
      año9: ventaMaq[8],
      año10: ventaMaq[9]
    },
    {
      id: "er-4",
      detalle: "Costos Variables",
      año0: 0,
      año1: costosVariables[0],
      año2: costosVariables[1],
      año3: costosVariables[2],
      año4: costosVariables[3],
      año5: costosVariables[4],
      año6: costosVariables[5],
      año7: costosVariables[6],
      año8: costosVariables[7],
      año9: costosVariables[8],
      año10: costosVariables[9]
    },
    {
      id: "er-5",
      detalle: "Costos Fijos",
      año0: 0,
      año1: costosFijos[0],
      año2: costosFijos[1],
      año3: costosFijos[2],
      año4: costosFijos[3],
      año5: costosFijos[4],
      año6: costosFijos[5],
      año7: costosFijos[6],
      año8: costosFijos[7],
      año9: costosFijos[8],
      año10: costosFijos[9]
    },
    {
      id: "er-6",
      detalle: "Depre.Const",
      año0: 0,
      año1: depreConst[0],
      año2: depreConst[1],
      año3: depreConst[2],
      año4: depreConst[3],
      año5: depreConst[4],
      año6: depreConst[5],
      año7: depreConst[6],
      año8: depreConst[7],
      año9: depreConst[8],
      año10: depreConst[9]
    },
    {
      id: "er-7",
      detalle: "Depre.Maquinas",
      año0: 0,
      año1: depreMaquinas[0],
      año2: depreMaquinas[1],
      año3: depreMaquinas[2],
      año4: depreMaquinas[3],
      año5: depreMaquinas[4],
      año6: depreMaquinas[5],
      año7: depreMaquinas[6],
      año8: depreMaquinas[7],
      año9: depreMaquinas[8],
      año10: depreMaquinas[9]
    },
    {
      id: "er-8",
      detalle: "Valor en Libros",
      año0: 0,
      año1: valorLibros[0],
      año2: valorLibros[1],
      año3: valorLibros[2],
      año4: valorLibros[3],
      año5: valorLibros[4],
      año6: valorLibros[5],
      año7: valorLibros[6],
      año8: valorLibros[7],
      año9: valorLibros[8],
      año10: valorLibros[9]
    },
    {
      id: "er-9",
      detalle: "Utilidad Antes de Impuestos",
      año0: 0,
      año1: utilidadAntesImpuestos[0],
      año2: utilidadAntesImpuestos[1],
      año3: utilidadAntesImpuestos[2],
      año4: utilidadAntesImpuestos[3],
      año5: utilidadAntesImpuestos[4],
      año6: utilidadAntesImpuestos[5],
      año7: utilidadAntesImpuestos[6],
      año8: utilidadAntesImpuestos[7],
      año9: utilidadAntesImpuestos[8],
      año10: utilidadAntesImpuestos[9]
    },
    {
      id: "er-10",
      detalle: "Impuestos",
      año0: 0,
      año1: impuestos[0],
      año2: impuestos[1],
      año3: impuestos[2],
      año4: impuestos[3],
      año5: impuestos[4],
      año6: impuestos[5],
      año7: impuestos[6],
      año8: impuestos[7],
      año9: impuestos[8],
      año10: impuestos[9]
    },
    {
      id: "er-11",
      detalle: "Utilidad Neta",
      año0: 0,
      año1: utilidadNeta[0],
      año2: utilidadNeta[1],
      año3: utilidadNeta[2],
      año4: utilidadNeta[3],
      año5: utilidadNeta[4],
      año6: utilidadNeta[5],
      año7: utilidadNeta[6],
      año8: utilidadNeta[7],
      año9: utilidadNeta[8],
      año10: utilidadNeta[9]
    },
    {
      id: "er-12",
      detalle: "Depre.Const (flujo)",
      año0: 0,
      año1: depreConstFlujo[0],
      año2: depreConstFlujo[1],
      año3: depreConstFlujo[2],
      año4: depreConstFlujo[3],
      año5: depreConstFlujo[4],
      año6: depreConstFlujo[5],
      año7: depreConstFlujo[6],
      año8: depreConstFlujo[7],
      año9: depreConstFlujo[8],
      año10: depreConstFlujo[9]
    },
    {
      id: "er-13",
      detalle: "Depre.Maquinas (flujo)",
      año0: 0,
      año1: depreMaquinasFlujo[0],
      año2: depreMaquinasFlujo[1],
      año3: depreMaquinasFlujo[2],
      año4: depreMaquinasFlujo[3],
      año5: depreMaquinasFlujo[4],
      año6: depreMaquinasFlujo[5],
      año7: depreMaquinasFlujo[6],
      año8: depreMaquinasFlujo[7],
      año9: depreMaquinasFlujo[8],
      año10: depreMaquinasFlujo[9]
    },
    {
      id: "er-14",
      detalle: "Valor en Libros (flujo)",
      año0: 0,
      año1: valorLibrosFlujo[0],
      año2: valorLibrosFlujo[1],
      año3: valorLibrosFlujo[2],
      año4: valorLibrosFlujo[3],
      año5: valorLibrosFlujo[4],
      año6: valorLibrosFlujo[5],
      año7: valorLibrosFlujo[6],
      año8: valorLibrosFlujo[7],
      año9: valorLibrosFlujo[8],
      año10: valorLibrosFlujo[9]
    },
    {
      id: "er-15",
      detalle: "Terreno",
      año0: terrenoArray[0],
      año1: terrenoArray[1],
      año2: terrenoArray[2],
      año3: terrenoArray[3],
      año4: terrenoArray[4],
      año5: terrenoArray[5],
      año6: terrenoArray[6],
      año7: terrenoArray[7],
      año8: terrenoArray[8],
      año9: terrenoArray[9],
      año10: terrenoArray[10]
    },
    {
      id: "er-16",
      detalle: "Construcción",
      año0: construccionArray[0],
      año1: construccionArray[1],
      año2: construccionArray[2],
      año3: construccionArray[3],
      año4: construccionArray[4],
      año5: construccionArray[5],
      año6: construccionArray[6],
      año7: construccionArray[7],
      año8: construccionArray[8],
      año9: construccionArray[9],
      año10: construccionArray[10]
    },
    {
      id: "er-17",
      detalle: "Maquinaria",
      año0: maquinariaArray[0],
      año1: maquinariaArray[1],
      año2: maquinariaArray[2],
      año3: maquinariaArray[3],
      año4: maquinariaArray[4],
      año5: maquinariaArray[5],
      año6: maquinariaArray[6],
      año7: maquinariaArray[7],
      año8: maquinariaArray[8],
      año9: maquinariaArray[9],
      año10: maquinariaArray[10]
    },
    {
      id: "er-18",
      detalle: "Capital de Trabajo",
      año0: capitalTrabajo[0],
      año1: capitalTrabajo[1],
      año2: capitalTrabajo[2],
      año3: capitalTrabajo[3],
      año4: capitalTrabajo[4],
      año5: capitalTrabajo[5],
      año6: capitalTrabajo[6],
      año7: capitalTrabajo[7],
      año8: capitalTrabajo[8],
      año9: capitalTrabajo[9],
      año10: capitalTrabajo[10]
    },
    {
      id: "er-19",
      detalle: "Valor de Recuperación",
      año0: 0,
      año1: valorRecuperacion[0],
      año2: valorRecuperacion[1],
      año3: valorRecuperacion[2],
      año4: valorRecuperacion[3],
      año5: valorRecuperacion[4],
      año6: valorRecuperacion[5],
      año7: valorRecuperacion[6],
      año8: valorRecuperacion[7],
      año9: valorRecuperacion[8],
      año10: valorRecuperacion[9]
    },
    {
      id: "er-20",
      detalle: "Flujo del Proyecto",
      año0: 0,
      año1: flujoProyecto[0],
      año2: flujoProyecto[1],
      año3: flujoProyecto[2],
      año4: flujoProyecto[3],
      año5: flujoProyecto[4],
      año6: flujoProyecto[5],
      año7: flujoProyecto[6],
      año8: flujoProyecto[7],
      año9: flujoProyecto[8],
      año10: flujoProyecto[9]
    }
  ];
};

export const calculateFlujoEfectivo = (
  estadoResultados: EstadoResultadosRow[],
  inversiones: InversionRow[]
): FlujoEfectivoRow[] => {
  // Return static data as specified, excluding the total row
  return [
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
    }
  ];
};

export const calculateRazonesFinancieras = (
  estadoResultados: EstadoResultadosRow[],
  flujoEfectivo: FlujoEfectivoRow[]
): RazonesFinancierasRow[] => {
  // Simplificado, calcular algunas razones
  const utilidadNeta1 = estadoResultados.find(er => er.detalle === "UTILIDAD NETA")?.año1 || 0;
  const ventas1 = estadoResultados.find(er => er.detalle === "ingresos por ventas")?.año1 || 0;
  const roi1 = ventas1 !== 0 ? (utilidadNeta1 / ventas1) * 100 : 0;

  return [
    {
      id: "rf-1",
      razon: "ROI",
      año1: roi1,
      año2: 0,
      año3: 0,
      año4: 0,
      año5: 0
    },
    {
      id: "rf-2",
      razon: "VAN",
      año1: flujoEfectivo.find(fe => fe.detalle === "Flujo de Efectivo")?.año1 || 0,
      año2: 0,
      año3: 0,
      año4: 0,
      año5: 0
    }
  ];
};
