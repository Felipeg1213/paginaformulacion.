import React, { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/DataTable";
import { EditDialog } from "@/components/EditDialog";
import { toast } from "sonner";
import {
  Users,
  Package,
  Wrench,
  DollarSign,
  Calculator,
  Building2,
  TrendingDown,
  BarChart3,
  LineChart,
  Percent
} from "lucide-react";

import {
  personalYear1 as initialPersonal,
  materiaPrima as initialMateriaPrima,
  equipos as initialEquipos,
  inversiones as initialInversiones,
  depreciacion as initialDepreciacion,
  estadoResultados as initialEstadoResultados
} from "@/data/initial-data";
import {
  calculateDepreciacion,
  calculateAmortizacion,
  calculateEstadoResultados,
  calculateFlujoEfectivo,
  calculateRazonesFinancieras
} from "@/utils/calculations";
import { PersonalRow, MateriaPrimaRow, EquipoRow, InversionRow, AmortizacionRow, DepreciacionRow, EstadoResultadosRow, FlujoEfectivoRow, RazonesFinancierasRow } from "@/types/excel-data";

const Index = () => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const [personal, setPersonal] = useState<PersonalRow[]>(initialPersonal);
  const [materiaPrima, setMateriaPrima] = useState<MateriaPrimaRow[]>(initialMateriaPrima);
  const [equipos, setEquipos] = useState<EquipoRow[]>(initialEquipos);
  const [inversiones, setInversiones] = useState<InversionRow[]>(initialInversiones);

  // Estados calculados
  const [depreciacion, setDepreciacion] = useState<DepreciacionRow[]>(initialDepreciacion);
  const [amortizacion, setAmortizacion] = useState<AmortizacionRow[]>([]);
  const [estadoResultados, setEstadoResultados] = useState<EstadoResultadosRow[]>(initialEstadoResultados);
  const [flujoEfectivo, setFlujoEfectivo] = useState<FlujoEfectivoRow[]>([]);
  const [razonesFinancieras, setRazonesFinancieras] = useState<RazonesFinancierasRow[]>([]);

  // Editable state for Estado de Resultados
  const [editableEstadoResultados, setEditableEstadoResultados] = useState<EstadoResultadosRow[]>(initialEstadoResultados);

  // Editable state for Flujo de Efectivo
  const [editableFlujoEfectivo, setEditableFlujoEfectivo] = useState<FlujoEfectivoRow[]>([]);

  // Totals for Flujo de Efectivo
  const [flujoEfectivoTotals, setFlujoEfectivoTotals] = useState({
    año0: -8488700,
    año1: 3147777,
    año2: 3265237,
    año3: 3388569.28,
    año4: 3518069,
    año5: 5814043
  });

  // New state for loan info inputs
  const [capital, setCapital] = useState(100819821);
  const [periodo, setPeriodo] = useState(12);
  const [tasa, setTasa] = useState(18);
  const [tipoAmortizacion, setTipoAmortizacion] = useState("fija");

  // New state for Materia Prima calculations
  const [produccion, setProduccion] = useState(53000);
  const [lotes, setLotes] = useState(1);

  // New state for Estado de Resultados calculations
  const [margenDeGanancia, setMargenDeGanancia] = useState(0);

  // Calculated payment per period
  const calculatePagoPorPeriodo = (capital: number, tasa: number, periodo: number) => {
    if (periodo === 0) return 0;
    const tasaMensual = tasa / 100 / 12;
    const pago = (capital * tasaMensual) / (1 - Math.pow(1 + tasaMensual, -periodo));
    return pago;
  };

  const [pagoPorPeriodo, setPagoPorPeriodo] = useState(calculatePagoPorPeriodo(capital, tasa, periodo));

  // Update amortization table based on loan info and type
  const recalculateAmortizacion = (capital: number, tasa: number, periodo: number, tipo: string) => {
    const tasaMensual = tasa / 100 / 12;
    let saldo = capital;
    const rows: AmortizacionRow[] = [];

    if (tipo === "fija") {
      // Amortización fija (igual que antes)
      for (let i = 1; i <= periodo; i++) {
        const pagoIntereses = saldo * tasaMensual;
        const pagoCapital = pagoPorPeriodo - pagoIntereses;
        saldo = saldo - pagoCapital;

        rows.push({
          id: `amort-${i}`,
          año: i,
          pagoPeriodico: pagoPorPeriodo,
          pagoIntereses: pagoIntereses,
          pagoCapital: pagoCapital,
          saldo: saldo > 0 ? saldo : 0,
        });
      }
    } else if (tipo === "creciente") {
      // Amortización creciente (capital aumenta)
      const capitalInicial = capital / periodo;
      for (let i = 1; i <= periodo; i++) {
        const pagoCapital = capitalInicial * i;
        const pagoIntereses = saldo * tasaMensual;
        const pagoPeriodico = pagoCapital + pagoIntereses;
        saldo = saldo - pagoCapital;

        rows.push({
          id: `amort-${i}`,
          año: i,
          pagoPeriodico: pagoPeriodico,
          pagoIntereses: pagoIntereses,
          pagoCapital: pagoCapital,
          saldo: saldo > 0 ? saldo : 0,
        });
      }
    } else if (tipo === "decreciente") {
      // Amortización decreciente (capital disminuye)
      const capitalInicial = capital / periodo;
      for (let i = 1; i <= periodo; i++) {
        const pagoCapital = capitalInicial * (periodo - i + 1);
        const pagoIntereses = saldo * tasaMensual;
        const pagoPeriodico = pagoCapital + pagoIntereses;
        saldo = saldo - pagoCapital;

        rows.push({
          id: `amort-${i}`,
          año: i,
          pagoPeriodico: pagoPeriodico,
          pagoIntereses: pagoIntereses,
          pagoCapital: pagoCapital,
          saldo: saldo > 0 ? saldo : 0,
        });
      }
    }

    setAmortizacion(rows);
  };

  // Recalculate amortization whenever capital, tasa, periodo or tipo changes
  React.useEffect(() => {
    const pago = calculatePagoPorPeriodo(capital, tasa, periodo);
    setPagoPorPeriodo(pago);
    recalculateAmortizacion(capital, tasa, periodo, tipoAmortizacion);
  }, [capital, tasa, periodo, tipoAmortizacion]);

  // Calcular tablas derivadas cuando cambian las tablas base
  React.useEffect(() => {
    const newAmortizacion = calculateAmortizacion(capital, tasa, periodo, tipoAmortizacion);
    setAmortizacion(newAmortizacion);

    // Use initial Estado de Resultados data instead of calculating
    setEstadoResultados(initialEstadoResultados);
    setEditableEstadoResultados(initialEstadoResultados);

    const newFlujoEfectivo = calculateFlujoEfectivo(initialEstadoResultados, inversiones);
    setFlujoEfectivo(newFlujoEfectivo);

    const newRazonesFinancieras = calculateRazonesFinancieras(initialEstadoResultados, newFlujoEfectivo);
    setRazonesFinancieras(newRazonesFinancieras);
  }, [personal, materiaPrima, depreciacion, inversiones, produccion, margenDeGanancia, lotes, capital, tasa, periodo, tipoAmortizacion]);

  // Recalculate derived tables when editableEstadoResultados changes
  React.useEffect(() => {
    if (editableEstadoResultados.length > 0) {
      const newFlujoEfectivo = calculateFlujoEfectivo(editableEstadoResultados, inversiones);
      setFlujoEfectivo(newFlujoEfectivo);
      setEditableFlujoEfectivo(newFlujoEfectivo); // Initialize editable state

      // Initialize totals
      const initialTotals = {
        año0: newFlujoEfectivo.reduce((sum, row) => sum + (row.año0 || 0), 0),
        año1: newFlujoEfectivo.reduce((sum, row) => sum + (row.año1 || 0), 0),
        año2: newFlujoEfectivo.reduce((sum, row) => sum + (row.año2 || 0), 0),
        año3: newFlujoEfectivo.reduce((sum, row) => sum + (row.año3 || 0), 0),
        año4: newFlujoEfectivo.reduce((sum, row) => sum + (row.año4 || 0), 0),
        año5: newFlujoEfectivo.reduce((sum, row) => sum + (row.año5 || 0), 0)
      };
      setFlujoEfectivoTotals(initialTotals);

      const newRazonesFinancieras = calculateRazonesFinancieras(editableEstadoResultados, newFlujoEfectivo);
      setRazonesFinancieras(newRazonesFinancieras);
    }
  }, [editableEstadoResultados, inversiones]);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [currentTable, setCurrentTable] = useState<string>("");
  const [editingData, setEditingData] = useState<Record<string, unknown> | null>(null);

  // Separate state for Flujo de Efectivo editing
  const [flujoEfectivoEditDialogOpen, setFlujoEfectivoEditDialogOpen] = useState(false);
  const [editingFlujoEfectivoData, setEditingFlujoEfectivoData] = useState<any>(null);

  // Categorize personal by areas
  const administrativaDescriptions = [
    'Gerente inventario', 'Coordinador de control de inventarios', 'Auxiliar de almacen', 'Auxiliar de Calidad', 'Auxiliar de Inventarios', 'Coordinador de compras/abastecimiento', 'Analista de Mercado', 'Gerente de Finanzas', 'Analista de Costos o Presupuestos', 'Contadora', 'Auxiliar de Caja'
  ];
  const ventasDescriptions = [
    'Gerente de Marketing', 'Coordinador de Publicidad y Medios', 'Coordinador de Estrategias Comerciales', 'Coordinador de Servicio al Cliente'
  ];
  const produccionDescriptions = [
    'Gerente de Operaciones de Cocina', 'Coordinador de Producción', 'Coordinador de Calidad y Seguridad Alimentaria', 'Auxiliar de Control de Calidad', 'Pastelero', 'Cocinero'
  ];

  // Categorize equipos by types
  const maquinariaDescriptions = [
    'Vitrina refrigerada horizontal (mostrador)', 'Vitrina refrigerada vertical - modelo A', 'Nevera vertical comercial 755 L', 'Máquina de café espresso 2 grupos', 'Molino de café profesional', 'Licuadora', 'Freidora industrial (1 un compartimiento)', 'Plancha para asar', 'Campana extractora comercial', 'Fabricador de hielo (10 kg - ejemplo)', 'Lavavajillas industrial (Claseq D3000 ej.)', 'Microondas'
  ];
  const mobiliarioOficinaDescriptions = [
    'PC (para las ordenes)', 'Escritorio ejecutivo', 'Escritorio estándar', 'Silla ergonómica ejecutiva', 'Silla ergonómica estándar', 'Archivador metálico', 'Estantería', 'Computador de escritorio', 'Impresora multifuncional', 'Teléfono fijo', 'Router + Red local', 'Aire acondicionado', 'Cafetera y dispensador de agua', 'Extintores, señalización y botiquín'
  ];
  const planMediosDescriptions = [
    'Facebook e instagram ADS', 'Volantes'
  ];

  const getPersonalByArea = () => {
    const administrativa = personal.filter(p => administrativaDescriptions.includes(p.descripcion));
    const ventas = personal.filter(p => ventasDescriptions.includes(p.descripcion));
    const produccion = personal.filter(p => produccionDescriptions.includes(p.descripcion));

    const totalAdministrativa = administrativa.reduce((sum, p) => sum + p.total, 0);
    const totalVentas = ventas.reduce((sum, p) => sum + p.total, 0);
    const totalProduccion = produccion.reduce((sum, p) => sum + p.total, 0);

    return { administrativa, ventas, produccion, totalAdministrativa, totalVentas, totalProduccion };
  };

  const getEquiposByType = () => {
    const maquinaria = equipos.filter(e => maquinariaDescriptions.includes(e.descripcion));
    const mobiliarioOficina = equipos.filter(e => mobiliarioOficinaDescriptions.includes(e.descripcion));
    const planMedios = equipos.filter(e => planMediosDescriptions.includes(e.descripcion));

    const totalMaquinaria = maquinaria.reduce((sum, e) => sum + e.total, 0);
    const totalMobiliarioOficina = mobiliarioOficina.reduce((sum, e) => sum + e.total, 0);
    const totalPlanMedios = planMedios.reduce((sum, e) => sum + e.total, 0);

    return { maquinaria, mobiliarioOficina, planMedios, totalMaquinaria, totalMobiliarioOficina, totalPlanMedios };
  };

  const personalColumns = [
    { key: 'descripcion', label: 'Descripción' },
    { key: 'cantidad', label: 'Cantidad' },
    { key: 'sueldoMensual', label: 'Sueldo Mensual' },
    { key: 'sueldoAnual', label: 'Sueldo Anual' },
    { key: 'primas', label: 'Primas' },
    { key: 'cesantias', label: 'Cesantías' },
    { key: 'interesesCesantias', label: 'Intereses Cesantías' },
    { key: 'salud', label: 'Salud' },
    { key: 'pension', label: 'Pensión' },
    { key: 'arl', label: 'ARL' },
    { key: 'vacaciones', label: 'Vacaciones' },
    { key: 'total', label: 'Total' }
  ];

  const materiaPrimaColumns = [
    { key: 'descripcion', label: 'Descripción' },
    { key: 'cantidad', label: 'Cantidad (Kg)' },
    { key: 'costoUnitario', label: 'Costo Unitario' },
    { key: 'costoTotal', label: 'Costo Total' }
  ];

  const equiposColumns = [
    { key: 'descripcion', label: 'Descripción' },
    { key: 'cantidad', label: 'Cantidad' },
    { key: 'costoUnitario', label: 'Costo Unitario' },
    { key: 'total', label: 'Total' }
  ];

  const inversionesColumns = [
    { key: 'descripcion', label: 'Descripción' },
    { key: 'inversionTotal', label: 'Inversión Total' },
    { key: 'fondosPropios', label: 'Fondos Propios' },
    { key: 'banco', label: 'Banco' },
    { key: 'otrasFuentes', label: 'Otras Fuentes' }
  ];

  const amortizacionColumns = [
    { key: 'año', label: 'Año' },
    { key: 'pagoPeriodico', label: 'Pago Periódico' },
    { key: 'pagoIntereses', label: 'Pago Intereses' },
    { key: 'pagoCapital', label: 'Pago Capital' },
    { key: 'saldo', label: 'Saldo' }
  ];

  const depreciacionColumns = [
    { key: 'activos', label: 'Activos' },
    { key: 'valorActivos', label: 'Valor de los Activos' },
    { key: 'vidaUtil', label: 'Vida Útil' },
    { key: 'depreciacion', label: 'Depreciación' },
    { key: 'porcentajeSalvamento', label: 'Valor de Salvamento %' },
    { key: 'valorSalvamento', label: 'Valor de Salvamento $' }
  ];

  const estadoResultadosColumns = [
    { key: 'detalle', label: 'Detalle' },
    { key: 'año0', label: 'Año 0' },
    { key: 'año1', label: 'Año 1' },
    { key: 'año2', label: 'Año 2' },
    { key: 'año3', label: 'Año 3' },
    { key: 'año4', label: 'Año 4' },
    { key: 'año5', label: 'Año 5' },
    { key: 'año6', label: 'Año 6' },
    { key: 'año7', label: 'Año 7' },
    { key: 'año8', label: 'Año 8' },
    { key: 'año9', label: 'Año 9' },
    { key: 'año10', label: 'Año 10' }
  ];

  const flujoEfectivoColumns = [
    { key: 'detalle', label: 'Detalle' },
    { key: 'año0', label: 'Año 0' },
    { key: 'año1', label: 'Año 1' },
    { key: 'año2', label: 'Año 2' },
    { key: 'año3', label: 'Año 3' },
    { key: 'año4', label: 'Año 4' },
    { key: 'año5', label: 'Año 5' }
  ];

  const razonesFinancierasColumns = [
    { key: 'razon', label: 'Razón Financiera' },
    { key: 'año1', label: 'Año 1' },
    { key: 'año2', label: 'Año 2' },
    { key: 'año3', label: 'Año 3' },
    { key: 'año4', label: 'Año 4' },
    { key: 'año5', label: 'Año 5' }
  ];

  const valorEconomicoColumns = [
    { key: 'detalle', label: 'DETALLE' },
    { key: 'terreno', label: 'TERRENO' },
    { key: 'edificio', label: 'EDIFICIO' },
    { key: 'maqEquiProd', label: 'MAQ Y EQUI PROD' },
    { key: 'maqEquiOfic', label: 'MAQ EQUI OFIC' },
    { key: 'equiReparto', label: 'EQUI REPARTO' }
  ];

  const initialValorEconomicoData = [
    {
      id: 've-1',
      detalle: 'Valor del mercado',
      terreno: 7500000,
      edificio: 1640000,
      maqEquiProd: 14886108.45,
      maqEquiOfic: 8605000,
      equiReparto: 21625000
    },
    {
      id: 've-2',
      detalle: 'Valor en libros',
      terreno: 5000000,
      edificio: 1666666.67,
      maqEquiProd: 49620361.50,
      maqEquiOfic: 0,
      equiReparto: 0
    },
    {
      id: 've-3',
      detalle: 'Utilidad Bruta en venta de activos',
      terreno: 2500000,
      edificio: -26666.67,
      maqEquiProd: -34734253.05,
      maqEquiOfic: 8605000,
      equiReparto: 21625000
    },
    {
      id: 've-4',
      detalle: 'Impuesto',
      terreno: 625000,
      edificio: '',
      maqEquiProd: '',
      maqEquiOfic: '',
      equiReparto: ''
    },
    {
      id: 've-5',
      detalle: 'Utilidad neta en venta de activos',
      terreno: 1875000,
      edificio: '',
      maqEquiProd: '',
      maqEquiOfic: '',
      equiReparto: ''
    },
    {
      id: 've-6',
      detalle: 'valor en libros',
      terreno: 5000000,
      edificio: '',
      maqEquiProd: '',
      maqEquiOfic: '',
      equiReparto: ''
    },
    {
      id: 've-7',
      detalle: 'Flujo de efectivo por venta de act',
      terreno: 6875000,
      edificio: '',
      maqEquiProd: '',
      maqEquiOfic: '',
      equiReparto: ''
    }
  ];

  const [valorEconomicoData, setValorEconomicoData] = useState(initialValorEconomicoData);

  const personalFields = [
    { key: 'descripcion', label: 'Descripción', type: 'text' as const },
    { key: 'cantidad', label: 'Cantidad', type: 'number' as const },
    { key: 'sueldoMensual', label: 'Sueldo Mensual', type: 'number' as const },
    { key: 'sueldoAnual', label: 'Sueldo Anual', type: 'number' as const },
    { key: 'primas', label: 'Primas', type: 'number' as const },
    { key: 'cesantias', label: 'Cesantías', type: 'number' as const },
    { key: 'interesesCesantias', label: 'Intereses Cesantías', type: 'number' as const },
    { key: 'salud', label: 'Salud (8.5%)', type: 'number' as const },
    { key: 'pension', label: 'Pensión (12%)', type: 'number' as const },
    { key: 'arl', label: 'ARL (0.522%)', type: 'number' as const },
    { key: 'vacaciones', label: 'Vacaciones', type: 'number' as const },
    { key: 'total', label: 'Total', type: 'number' as const }
  ];

  const materiaPrimaFields = [
    { key: 'descripcion', label: 'Descripción', type: 'text' as const },
    { key: 'cantidad', label: 'Cantidad (Kg)', type: 'number' as const },
    { key: 'costoUnitario', label: 'Costo Unitario', type: 'number' as const },
    { key: 'costoTotal', label: 'Costo Total', type: 'number' as const }
  ];

  const equiposFields = [
    { key: 'descripcion', label: 'Descripción', type: 'text' as const },
    { key: 'cantidad', label: 'Cantidad', type: 'number' as const },
    { key: 'costoUnitario', label: 'Costo Unitario', type: 'number' as const },
    { key: 'total', label: 'Total', type: 'number' as const }
  ];

  const inversionesFields = [
    { key: 'descripcion', label: 'Descripción', type: 'text' as const },
    { key: 'inversionTotal', label: 'Inversión Total', type: 'number' as const },
    { key: 'fondosPropios', label: 'Fondos Propios', type: 'number' as const },
    { key: 'banco', label: 'Banco', type: 'number' as const },
    { key: 'otrasFuentes', label: 'Otras Fuentes', type: 'number' as const }
  ];

  const amortizacionFields = [
    { key: 'año', label: 'Año', type: 'number' as const },
    { key: 'pagoPeriodico', label: 'Pago Periódico', type: 'number' as const },
    { key: 'pagoIntereses', label: 'Pago Intereses', type: 'number' as const },
    { key: 'pagoCapital', label: 'Pago Capital', type: 'number' as const },
    { key: 'saldo', label: 'Saldo', type: 'number' as const }
  ];

  const depreciacionFields = [
    { key: 'activos', label: 'Activos', type: 'text' as const },
    { key: 'valorActivos', label: 'Valor de los Activos', type: 'number' as const },
    { key: 'vidaUtil', label: 'Vida Útil', type: 'number' as const },
    { key: 'depreciacion', label: 'Depreciación', type: 'number' as const },
    { key: 'porcentajeSalvamento', label: 'Valor de Salvamento %', type: 'number' as const },
    { key: 'valorSalvamento', label: 'Valor de Salvamento $', type: 'number' as const }
  ];

  const estadoResultadosFields = [
    { key: 'detalle', label: 'Detalle', type: 'text' as const },
    { key: 'año0', label: 'Año 0', type: 'number' as const },
    { key: 'año1', label: 'Año 1', type: 'number' as const },
    { key: 'año2', label: 'Año 2', type: 'number' as const },
    { key: 'año3', label: 'Año 3', type: 'number' as const },
    { key: 'año4', label: 'Año 4', type: 'number' as const },
    { key: 'año5', label: 'Año 5', type: 'number' as const },
    { key: 'año6', label: 'Año 6', type: 'number' as const },
    { key: 'año7', label: 'Año 7', type: 'number' as const },
    { key: 'año8', label: 'Año 8', type: 'number' as const },
    { key: 'año9', label: 'Año 9', type: 'number' as const },
    { key: 'año10', label: 'Año 10', type: 'number' as const }
  ];

  const flujoEfectivoFields = [
    { key: 'detalle', label: 'Detalle', type: 'text' as const },
    { key: 'año0', label: 'Año 0', type: 'number' as const },
    { key: 'año1', label: 'Año 1', type: 'number' as const },
    { key: 'año2', label: 'Año 2', type: 'number' as const },
    { key: 'año3', label: 'Año 3', type: 'number' as const },
    { key: 'año4', label: 'Año 4', type: 'number' as const },
    { key: 'año5', label: 'Año 5', type: 'number' as const }
  ];

  const razonesFinancierasFields = [
    { key: 'razon', label: 'Razón Financiera', type: 'text' as const },
    { key: 'año1', label: 'Año 1', type: 'number' as const },
    { key: 'año2', label: 'Año 2', type: 'number' as const },
    { key: 'año3', label: 'Año 3', type: 'number' as const },
    { key: 'año4', label: 'Año 4', type: 'number' as const },
    { key: 'año5', label: 'Año 5', type: 'number' as const }
  ];

  const handleEdit = (table: string, id: string) => {
    // Solo permitir edición en tablas base
    const baseTables = ['personal', 'materiaPrima', 'equipos', 'inversiones', 'valorEconomico', 'depreciacion', 'flujoEfectivo'];

    if (!baseTables.includes(table)) {
      toast.error('Esta tabla es de solo lectura. Los valores se calculan automáticamente.');
      return;
    }

    let data;
    switch (table) {
      case 'personal':
        data = personal.find(row => row.id === id);
        break;
      case 'materiaPrima':
        data = materiaPrima.find(row => row.id === id);
        break;
      case 'equipos':
        data = equipos.find(row => row.id === id);
        break;
      case 'inversiones':
        data = inversiones.find(row => row.id === id);
        break;
      case 'valorEconomico':
        data = valorEconomicoData.find(row => row.id === id);
        break;
      case 'depreciacion':
        data = depreciacion.find(row => row.id === id);
        break;
      case 'flujoEfectivo':
        data = editableFlujoEfectivo.find(row => row.id === id);
        setEditingFlujoEfectivoData(data);
        setFlujoEfectivoEditDialogOpen(true);
        return;
    }
    setEditingData(data);
    setCurrentTable(table);
    setEditDialogOpen(true);
  };

  const handleEstadoResultadosCellEdit = (rowId: string, columnKey: string, value: number) => {
    setEditableEstadoResultados(prev =>
      prev.map(row =>
        row.id === rowId
          ? { ...row, [columnKey]: value }
          : row
      )
    );
  };



  const handleValorEconomicoCellEdit = (rowId: string, columnKey: string, value: number | string) => {
    setValorEconomicoData(prev =>
      prev.map(row =>
        row.id === rowId
          ? { ...row, [columnKey]: value }
          : row
      )
    );
  };

  const handleDepreciacionCellEdit = (rowId: string, columnKey: string, value: number | string) => {
    setDepreciacion(prev =>
      prev.map(row =>
        row.id === rowId
          ? { ...row, [columnKey]: value }
          : row
      )
    );
  };

  const handleAdd = (table: string) => {
    // Solo permitir agregar en tablas base
    const baseTables = ['personal', 'materiaPrima', 'equipos', 'inversiones', 'valorEconomico', 'depreciacion'];

    if (!baseTables.includes(table)) {
      toast.error('Esta tabla es de solo lectura. Los valores se calculan automáticamente.');
      return;
    }

    setEditingData(null);
    setCurrentTable(table);
    setEditDialogOpen(true);
  };

  const handleDelete = (table: string, id: string) => {
    // Solo permitir eliminación en tablas base
    const baseTables = ['personal', 'materiaPrima', 'equipos', 'inversiones', 'valorEconomico', 'depreciacion'];

    if (!baseTables.includes(table)) {
      toast.error('Esta tabla es de solo lectura. Los valores se calculan automáticamente.');
      return;
    }

    switch (table) {
      case 'personal':
        setPersonal(personal.filter(row => row.id !== id));
        break;
      case 'materiaPrima':
        setMateriaPrima(materiaPrima.filter(row => row.id !== id));
        break;
      case 'equipos':
        setEquipos(equipos.filter(row => row.id !== id));
        break;
      case 'inversiones':
        setInversiones(inversiones.filter(row => row.id !== id));
        break;
      case 'valorEconomico':
        setValorEconomicoData(valorEconomicoData.filter(row => row.id !== id));
        break;
      case 'depreciacion':
        setDepreciacion(depreciacion.filter(row => row.id !== id));
        break;
    }
    toast.success('Registro eliminado correctamente');
  };

  const handleSave = (data: Record<string, unknown>) => {
    const isEditing = editingData !== null;

    // Solo permitir edición en tablas base
    const baseTables = ['personal', 'materiaPrima', 'equipos', 'inversiones', 'valorEconomico', 'depreciacion'];

    if (!baseTables.includes(currentTable)) {
      toast.error('Esta tabla es de solo lectura. Los valores se calculan automáticamente.');
      return;
    }

    switch (currentTable) {
      case 'personal':
        // Recalculate total for personal
        const personalData = data as unknown as PersonalRow;
        const sueldoAnual = personalData.sueldoMensual * 12;
        const total = (sueldoAnual + personalData.primas + personalData.cesantias + personalData.interesesCesantias + personalData.salud + personalData.pension + personalData.arl + personalData.vacaciones) * personalData.cantidad;
        const updatedPersonalData = { ...personalData, sueldoAnual, total };

        if (isEditing) {
          setPersonal(personal.map(row => row.id === data.id ? updatedPersonalData : row));
        } else {
          setPersonal([...personal, updatedPersonalData]);
        }
        break;
      case 'materiaPrima':
        // Recalculate costoTotal for materiaPrima
        const materiaPrimaData = data as unknown as MateriaPrimaRow;
        const costoTotal = materiaPrimaData.cantidad * materiaPrimaData.costoUnitario;
        const updatedMateriaPrimaData = { ...materiaPrimaData, costoTotal };

        if (isEditing) {
          setMateriaPrima(materiaPrima.map(row => row.id === data.id ? updatedMateriaPrimaData : row));
        } else {
          setMateriaPrima([...materiaPrima, updatedMateriaPrimaData]);
        }
        break;
      case 'equipos':
        // Recalculate total for equipos
        const equiposData = data as unknown as EquipoRow;
        const totalEquipos = equiposData.cantidad * equiposData.costoUnitario;
        const updatedEquiposData = { ...equiposData, total: totalEquipos };

        if (isEditing) {
          setEquipos(equipos.map(row => row.id === data.id ? updatedEquiposData : row));
        } else {
          setEquipos([...equipos, updatedEquiposData]);
        }
        break;
      case 'inversiones':
        if (isEditing) {
          setInversiones(inversiones.map(row => row.id === data.id ? data as unknown as InversionRow : row));
        } else {
          setInversiones([...inversiones, data as unknown as InversionRow]);
        }
        break;
      case 'valorEconomico':
        if (isEditing) {
          setValorEconomicoData(valorEconomicoData.map(row => row.id === data.id ? data as unknown as any : row));
        } else {
          setValorEconomicoData([...valorEconomicoData, data as unknown as any]);
        }
        break;
      case 'depreciacion':
        if (isEditing) {
          setDepreciacion(depreciacion.map(row => row.id === data.id ? data as unknown as DepreciacionRow : row));
        } else {
          setDepreciacion([...depreciacion, data as unknown as DepreciacionRow]);
        }
        break;
    }

    toast.success(isEditing ? 'Registro actualizado correctamente' : 'Registro agregado correctamente');
  };

  const handleFlujoEfectivoSave = (data: Record<string, unknown>) => {
    const isEditing = editingFlujoEfectivoData !== null;

    if (isEditing) {
      setEditableFlujoEfectivo(editableFlujoEfectivo.map(row => row.id === data.id ? data as unknown as FlujoEfectivoRow : row));
    } else {
      setEditableFlujoEfectivo([...editableFlujoEfectivo, data as unknown as FlujoEfectivoRow]);
    }

    // Recalculate totals after save
    const updatedData = isEditing
      ? editableFlujoEfectivo.map(row => row.id === data.id ? data as unknown as FlujoEfectivoRow : row)
      : [...editableFlujoEfectivo, data as unknown as FlujoEfectivoRow];

    const newTotals = {
      año0: updatedData.reduce((sum, row) => sum + (row.año0 || 0), 0),
      año1: updatedData.reduce((sum, row) => sum + (row.año1 || 0), 0),
      año2: updatedData.reduce((sum, row) => sum + (row.año2 || 0), 0),
      año3: updatedData.reduce((sum, row) => sum + (row.año3 || 0), 0),
      año4: updatedData.reduce((sum, row) => sum + (row.año4 || 0), 0),
      año5: updatedData.reduce((sum, row) => sum + (row.año5 || 0), 0)
    };
    setFlujoEfectivoTotals(newTotals);

    toast.success(isEditing ? 'Registro actualizado correctamente' : 'Registro agregado correctamente');
  };

  const valorEconomicoFields = [
    { key: 'detalle', label: 'DETALLE', type: 'text' as const },
    { key: 'terreno', label: 'TERRENO', type: 'number' as const },
    { key: 'edificio', label: 'EDIFICIO', type: 'number' as const },
    { key: 'maqEquiProd', label: 'MAQ Y EQUI PROD', type: 'number' as const },
    { key: 'maqEquiOfic', label: 'MAQ EQUI OFIC', type: 'number' as const },
    { key: 'equiReparto', label: 'EQUI REPARTO', type: 'number' as const }
  ];

  const getFields = () => {
    switch (currentTable) {
      case 'personal': return personalFields;
      case 'materiaPrima': return materiaPrimaFields;
      case 'equipos': return equiposFields;
      case 'inversiones': return inversionesFields;
      case 'valorEconomico': return valorEconomicoFields;
      case 'depreciacion': return depreciacionFields;
      case 'amortizacion': return amortizacionFields;
      case 'estadoResultados': return estadoResultadosFields;
      case 'flujoEfectivo': return flujoEfectivoFields;
      case 'razonesFinancieras': return razonesFinancierasFields;
      default: return [];
    }
  };

  const getDialogTitle = () => {
    const action = editingData ? 'Editar' : 'Agregar';
    switch (currentTable) {
      case 'personal': return `${action} Personal`;
      case 'materiaPrima': return `${action} Materia Prima`;
      case 'equipos': return `${action} Equipo`;
      case 'inversiones': return `${action} Inversión`;
      case 'valorEconomico': return `${action} Valor Económico`;
      case 'depreciacion': return `${action} Depreciación`;
      case 'amortizacion': return `${action} Amortización`;
      case 'estadoResultados': return `${action} Estado de Resultados`;
      case 'flujoEfectivo': return `${action} Flujo de Efectivo`;
      case 'razonesFinancieras': return `${action} Razón Financiera`;
      default: return action;
    }
  };

  const getFlujoEfectivoDialogTitle = () => {
    const action = editingFlujoEfectivoData ? 'Editar' : 'Agregar';
    return `${action} Flujo de Efectivo`;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">ECOLATTE</h1>
              <p className="text-sm text-muted-foreground">Sistema de Gestión de Datos Financieros</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="personal" className="space-y-6">
          <div className="w-full">
            <TabsList className="grid w-full grid-cols-3 lg:grid-cols-5 xl:grid-cols-9 bg-muted/50 p-1 rounded-lg gap-1 h-auto">
              <TabsTrigger
                value="personal"
                className="flex items-center gap-1 px-2 py-2 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <Users className="h-4 w-4" />
                <span className="hidden xs:inline">Personal</span>
              </TabsTrigger>
              <TabsTrigger
                value="materiaPrima"
                className="flex items-center gap-1 px-2 py-2 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <Package className="h-4 w-4" />
                <span className="hidden xs:inline">Materia Prima</span>
              </TabsTrigger>
              <TabsTrigger
                value="equipos"
                className="flex items-center gap-1 px-2 py-2 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <Wrench className="h-4 w-4" />
                <span className="hidden xs:inline">Equipos</span>
              </TabsTrigger>
              <TabsTrigger
                value="inversiones"
                className="flex items-center gap-1 px-2 py-2 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <DollarSign className="h-4 w-4" />
                <span className="hidden xs:inline">Inversiones</span>
              </TabsTrigger>
              <TabsTrigger
                value="amortizacion"
                className="flex items-center gap-1 px-2 py-2 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <Calculator className="h-4 w-4" />
                <span className="hidden xs:inline">Amortización</span>
              </TabsTrigger>
              <TabsTrigger
                value="depreciacion"
                className="flex items-center gap-1 px-2 py-2 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <TrendingDown className="h-4 w-4" />
                <span className="hidden xs:inline">Depreciación</span>
              </TabsTrigger>
              <TabsTrigger
                value="estadoResultados"
                className="flex items-center gap-1 px-2 py-2 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <BarChart3 className="h-4 w-4" />
                <span className="hidden xs:inline">Estado Resultados</span>
              </TabsTrigger>
              <TabsTrigger
                value="flujoEfectivo"
                className="flex items-center gap-1 px-2 py-2 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <LineChart className="h-4 w-4" />
                <span className="hidden xs:inline">Flujo Efectivo</span>
              </TabsTrigger>
              <TabsTrigger
                value="razonesFinancieras"
                className="flex items-center gap-1 px-2 py-2 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <Percent className="h-4 w-4" />
                <span className="hidden xs:inline">Razones Financieras</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="personal" className="space-y-4">
            <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Planilla de Personal</h2>
                  <p className="text-sm text-muted-foreground">Gestión de nómina y recursos humanos</p>
                </div>
              </div>

              {/* Totals Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">Área Administrativa</h3>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    ${getPersonalByArea().totalAdministrativa.toLocaleString()}
                  </p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                  <h3 className="text-lg font-semibold text-green-800 dark:text-green-200 mb-2">Área de Ventas</h3>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    ${getPersonalByArea().totalVentas.toLocaleString()}
                  </p>
                </div>
                <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg border border-orange-200 dark:border-orange-800">
                  <h3 className="text-lg font-semibold text-orange-800 dark:text-orange-200 mb-2">Área de Producción</h3>
                  <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                    ${getPersonalByArea().totalProduccion.toLocaleString()}
                  </p>
                </div>
              </div>

              <Tabs defaultValue="administrativa" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="administrativa">Área Administrativa</TabsTrigger>
                  <TabsTrigger value="ventas">Área de Ventas</TabsTrigger>
                  <TabsTrigger value="produccion">Área de Producción</TabsTrigger>
                </TabsList>
                <TabsContent value="administrativa" className="mt-4">
                  <DataTable
                    columns={personalColumns}
                    data={personal.filter(p => administrativaDescriptions.includes(p.descripcion))}
                    onEdit={(id) => handleEdit('personal', id)}
                    onDelete={(id) => handleDelete('personal', id)}
                    onAdd={() => handleAdd('personal')}
                  />
                </TabsContent>
                <TabsContent value="ventas" className="mt-4">
                  <DataTable
                    columns={personalColumns}
                    data={personal.filter(p => ventasDescriptions.includes(p.descripcion))}
                    onEdit={(id) => handleEdit('personal', id)}
                    onDelete={(id) => handleDelete('personal', id)}
                    onAdd={() => handleAdd('personal')}
                  />
                </TabsContent>
                <TabsContent value="produccion" className="mt-4">
                  <DataTable
                    columns={personalColumns}
                    data={personal.filter(p => produccionDescriptions.includes(p.descripcion))}
                    onEdit={(id) => handleEdit('personal', id)}
                    onDelete={(id) => handleDelete('personal', id)}
                    onAdd={() => handleAdd('personal')}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </TabsContent>

          <TabsContent value="materiaPrima" className="space-y-4">
            <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-secondary/10">
                  <Package className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Materia Prima</h2>
                  <p className="text-sm text-muted-foreground">Control de insumos y materiales</p>
                </div>
              </div>

              {/* Summary boxes */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-muted/50 rounded-lg p-4 border border-border">
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Valor Total</h3>
                  <p className="text-2xl font-bold text-foreground">{formatCurrency(materiaPrima.reduce((sum, mp) => sum + mp.costoTotal, 0))}</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 border border-border">
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Costos Indirectos</h3>
                  <p className="text-2xl font-bold text-foreground">{formatCurrency(materiaPrima.reduce((sum, mp) => sum + mp.costoTotal, 0) * 0.15)}</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 border border-border">
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Producción</h3>
                  <input
                    type="number"
                    value={produccion}
                    onChange={(e) => setProduccion(Number(e.target.value))}
                    className="w-full text-2xl font-bold text-foreground bg-transparent border-none outline-none"
                  />
                </div>
                <div className="bg-muted/50 rounded-lg p-4 border border-border">
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Lotes</h3>
                  <input
                    type="number"
                    value={lotes}
                    onChange={(e) => setLotes(Number(e.target.value))}
                    className="w-full text-2xl font-bold text-foreground bg-transparent border-none outline-none"
                  />
                </div>
              </div>

              {/* Total calculation box */}
              <div className="bg-primary/10 rounded-lg p-4 border border-primary/20 mb-6">
                <h3 className="text-sm font-medium text-primary mb-2">Total (Lotes × Valor Total × Producción)</h3>
                <p className="text-3xl font-bold text-primary">{formatCurrency(lotes * materiaPrima.reduce((sum, mp) => sum + mp.costoTotal, 0) * produccion)}</p>
              </div>

              <DataTable
                columns={materiaPrimaColumns}
                data={materiaPrima}
                onEdit={(id) => handleEdit('materiaPrima', id)}
                onDelete={(id) => handleDelete('materiaPrima', id)}
                onAdd={() => handleAdd('materiaPrima')}
              />
            </div>
          </TabsContent>

          <TabsContent value="equipos" className="space-y-4">
            <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Wrench className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Maquinaria y Equipos</h2>
                  <p className="text-sm text-muted-foreground">Inventario de activos fijos</p>
                </div>
              </div>

              {/* Totals Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">Maquinaria</h3>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    ${getEquiposByType().totalMaquinaria.toLocaleString()}
                  </p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                  <h3 className="text-lg font-semibold text-green-800 dark:text-green-200 mb-2">Mobiliario y Equipos de Oficina</h3>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    ${getEquiposByType().totalMobiliarioOficina.toLocaleString()}
                  </p>
                </div>
                <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg border border-orange-200 dark:border-orange-800">
                  <h3 className="text-lg font-semibold text-orange-800 dark:text-orange-200 mb-2">Plan de Medios</h3>
                  <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                    ${getEquiposByType().totalPlanMedios.toLocaleString()}
                  </p>
                </div>
              </div>

              <Tabs defaultValue="maquinaria" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="maquinaria">Maquinaria</TabsTrigger>
                  <TabsTrigger value="mobiliarioOficina">Mobiliario y Equipos de Oficina</TabsTrigger>
                  <TabsTrigger value="planMedios">Plan de Medios</TabsTrigger>
                </TabsList>
                <TabsContent value="maquinaria" className="mt-4">
                  <DataTable
                    columns={equiposColumns}
                    data={equipos.filter(e => maquinariaDescriptions.includes(e.descripcion))}
                    onEdit={(id) => handleEdit('equipos', id)}
                    onDelete={(id) => handleDelete('equipos', id)}
                    onAdd={() => handleAdd('equipos')}
                  />
                </TabsContent>
                <TabsContent value="mobiliarioOficina" className="mt-4">
                  <DataTable
                    columns={equiposColumns}
                    data={equipos.filter(e => mobiliarioOficinaDescriptions.includes(e.descripcion))}
                    onEdit={(id) => handleEdit('equipos', id)}
                    onDelete={(id) => handleDelete('equipos', id)}
                    onAdd={() => handleAdd('equipos')}
                  />
                </TabsContent>
                <TabsContent value="planMedios" className="mt-4">
                  <DataTable
                    columns={equiposColumns}
                    data={equipos.filter(e => planMediosDescriptions.includes(e.descripcion))}
                    onEdit={(id) => handleEdit('equipos', id)}
                    onDelete={(id) => handleDelete('equipos', id)}
                    onAdd={() => handleAdd('equipos')}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </TabsContent>

          <TabsContent value="inversiones" className="space-y-4">
            <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-success/10">
                  <DollarSign className="h-5 w-5 text-success" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Plan de Inversiones</h2>
                  <p className="text-sm text-muted-foreground">Distribución de capital y financiamiento</p>
                </div>
              </div>

              {/* Summary boxes */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-muted/50 rounded-lg p-4 border border-border">
                  <p className="text-xs text-muted-foreground mb-1">100%</p>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Total Inversiones</h3>
                  <p className="text-2xl font-bold text-foreground">{formatCurrency(inversiones.reduce((sum, inv) => sum + inv.inversionTotal, 0))}</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 border border-border">
                  <p className="text-xs text-muted-foreground mb-1">55%</p>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Fondos Propios</h3>
                  <p className="text-2xl font-bold text-foreground">{formatCurrency(inversiones.reduce((sum, inv) => sum + inv.fondosPropios, 0))}</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 border border-border">
                  <p className="text-xs text-muted-foreground mb-1">30%</p>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Banco</h3>
                  <p className="text-2xl font-bold text-foreground">{formatCurrency(inversiones.reduce((sum, inv) => sum + inv.banco, 0))}</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 border border-border">
                  <p className="text-xs text-muted-foreground mb-1">15%</p>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Otras Fuentes</h3>
                  <p className="text-2xl font-bold text-foreground">{formatCurrency(inversiones.reduce((sum, inv) => sum + inv.otrasFuentes, 0))}</p>
                </div>
              </div>

              <DataTable
                columns={inversionesColumns}
                data={inversiones}
                onEdit={(id) => handleEdit('inversiones', id)}
                onDelete={(id) => handleDelete('inversiones', id)}
                onAdd={() => handleAdd('inversiones')}
              />
            </div>
          </TabsContent>

          <TabsContent value="amortizacion" className="space-y-4">
            <div className="bg-card rounded-lg p-6 border border-border shadow-sm space-y-6">
              <div className="p-4 bg-muted rounded-md">
                <h3 className="text-lg font-semibold mb-4">Información del Préstamo</h3>
                <div className="grid grid-cols-2 gap-4 max-w-md">
                  <div>
                    <label className="font-semibold block mb-1" htmlFor="capital">CAPITAL:</label>
                    <input
                      id="capital"
                      type="number"
                      className="w-full rounded border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                      value={capital}
                      onChange={(e) => setCapital(Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1" htmlFor="periodo">PERIODO:</label>
                    <input
                      id="periodo"
                      type="number"
                      className="w-full rounded border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                      value={periodo}
                      onChange={(e) => setPeriodo(Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1" htmlFor="tasa">TASA (%):</label>
                    <input
                      id="tasa"
                      type="number"
                      step="0.01"
                      className="w-full rounded border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                      value={tasa}
                      onChange={(e) => setTasa(Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1" htmlFor="tipoAmortizacion">TIPO DE AMORTIZACIÓN:</label>
                    <select
                      id="tipoAmortizacion"
                      className="w-full rounded border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                      value={tipoAmortizacion}
                      onChange={(e) => setTipoAmortizacion(e.target.value)}
                    >
                      <option value="fija">Fija</option>
                      <option value="creciente">Creciente</option>
                      <option value="decreciente">Decreciente</option>
                    </select>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="font-semibold">Pago por Período Calculado: <span className="text-primary">${pagoPorPeriodo.toFixed(2)}</span></p>
                </div>
              </div>
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Calculator className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Tabla de Amortización</h2>
                  <p className="text-sm text-muted-foreground">Cálculo de pagos de préstamo</p>
                </div>
              </div>
              <DataTable
                columns={amortizacionColumns}
                data={amortizacion}
                onEdit={() => {}}
                onDelete={() => {}}
                onAdd={() => {}}
              />
            </div>
          </TabsContent>

          <TabsContent value="depreciacion" className="space-y-4">
            <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-destructive/10">
                  <TrendingDown className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Tabla de Depreciación</h2>
                  <p className="text-sm text-muted-foreground">Depreciación de activos fijos</p>
                </div>
              </div>

              {/* Total Summary */}
              <div className="bg-muted/50 rounded-lg p-4 border border-border mb-6">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Total Depreciación</h3>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(depreciacion.reduce((sum, dep) => sum + dep.depreciacion, 0))}</p>
              </div>

              <DataTable
                columns={depreciacionColumns}
                data={depreciacion}
                onEdit={(id) => handleEdit('depreciacion', id)}
                onDelete={(id) => handleDelete('depreciacion', id)}
                onAdd={() => handleAdd('depreciacion')}
                editableRowIds={depreciacion.map(row => row.id)}
                onCellEdit={handleDepreciacionCellEdit}
              />

              {/* CALCULO DEL VALOR ECONOMICO DE LOS ACTIVOS */}
              <div className="mt-8">
                <h3 className="text-xl font-bold text-foreground mb-4">CALCULO DEL VALOR ECONOMICO DE LOS ACTIVOS</h3>

                {/* Total Flujo de Efectivo */}
                <div className="bg-muted/50 rounded-lg p-4 border border-border mb-6">
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Total de Flujo de Efectivo por Venta de Activos</h3>
                  <p className="text-2xl font-bold text-foreground">{formatCurrency(
                    valorEconomicoData.reduce((sum, row) => sum + (row.terreno || 0), 0)
                  )}</p>
                </div>

                <DataTable
                  columns={valorEconomicoColumns}
                  data={valorEconomicoData}
                  onEdit={(id) => handleEdit('valorEconomico', id)}
                  onDelete={(id) => handleDelete('valorEconomico', id)}
                  onAdd={() => handleAdd('valorEconomico')}
                  editableRowIds={valorEconomicoData.map(row => row.id)}
                  onCellEdit={handleValorEconomicoCellEdit}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="estadoResultados" className="space-y-4">
            <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-primary/10">
                  <BarChart3 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Estado de Resultados</h2>
                  <p className="text-sm text-muted-foreground">Análisis de ingresos y gastos proyectados (haz clic en las celdas editables para modificar)</p>
                </div>
              </div>

              {/* Summary Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {/* Costo Variable Summary */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                  <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">Costo Variable</h3>
                  <p className="text-xl font-bold text-blue-600 dark:text-blue-400">{formatCurrency(
                    (getPersonalByArea().totalVentas + getPersonalByArea().totalProduccion + (lotes * materiaPrima.reduce((sum, mp) => sum + mp.costoTotal, 0) * produccion)) /
                    produccion
                  )}</p>
                </div>

                {/* Costo Fijo Summary */}
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
                  <h3 className="text-sm font-medium text-green-800 dark:text-green-200 mb-2">Costo Fijo</h3>
                  <p className="text-xl font-bold text-green-600 dark:text-green-400">{formatCurrency(getPersonalByArea().totalAdministrativa)}</p>
                </div>

                {/* Margen de Ganancia Input */}
                <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4 border border-orange-200 dark:border-orange-800 md:col-span-2 lg:col-span-1">
                  <h3 className="text-sm font-medium text-orange-800 dark:text-orange-200 mb-2">Margen de Ganancia (%)</h3>
                  <input
                    type="number"
                    value={margenDeGanancia}
                    onChange={(e) => setMargenDeGanancia(Number(e.target.value))}
                    className="w-full p-2 border border-orange-300 dark:border-orange-700 rounded-md bg-background text-foreground focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    placeholder="Ingrese margen de ganancia en %"
                  />
                </div>

                {/* Costo Total Unitario Summary */}
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
                  <h3 className="text-sm font-medium text-purple-800 dark:text-purple-200 mb-2">Costo Total Unitario</h3>
                  <p className="text-xl font-bold text-purple-600 dark:text-purple-400">{formatCurrency(
                    (getPersonalByArea().totalAdministrativa / produccion) +
                    ((getPersonalByArea().totalVentas + getPersonalByArea().totalProduccion + (lotes * materiaPrima.reduce((sum, mp) => sum + mp.costoTotal, 0) * produccion)) / produccion)
                  )}</p>
                </div>

                {/* Precio Summary */}
                <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
                  <h3 className="text-sm font-medium text-red-800 dark:text-red-200 mb-2">Precio</h3>
                  <p className="text-xl font-bold text-red-600 dark:text-red-400">{formatCurrency(
                    ((getPersonalByArea().totalAdministrativa / produccion) +
                    ((getPersonalByArea().totalVentas + getPersonalByArea().totalProduccion + (lotes * materiaPrima.reduce((sum, mp) => sum + mp.costoTotal, 0) * produccion)) / produccion)) /
                    (1 - (margenDeGanancia / 100))
                  )}</p>
                </div>
              </div>

              <DataTable
                columns={estadoResultadosColumns}
                data={editableEstadoResultados}
                onEdit={() => {}}
                onDelete={() => {}}
                onAdd={() => {}}
                editableRowIds={["er-2", "er-3", "er-4", "er-5", "er-6", "er-7", "er-8", "er-9", "er-10", "er-11", "er-12", "er-13", "er-14", "er-15", "er-16", "er-17", "er-18", "er-19", "er-20"]}
                onCellEdit={handleEstadoResultadosCellEdit}
              />
            </div>
          </TabsContent>

          <TabsContent value="flujoEfectivo" className="space-y-4">
            <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-success/10">
                  <LineChart className="h-5 w-5 text-success" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Estado de Flujo de Efectivo</h2>
                  <p className="text-sm text-muted-foreground">Proyección de flujo de caja</p>
                </div>
              </div>

              {/* Total Flujo de Efectivo boxes */}
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200 mb-2">Año 0</h3>
                  <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">{formatCurrency(flujoEfectivoTotals.año0)}</p>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200 mb-2">Año 1</h3>
                  <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">{formatCurrency(flujoEfectivoTotals.año1)}</p>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200 mb-2">Año 2</h3>
                  <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">{formatCurrency(flujoEfectivoTotals.año2)}</p>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200 mb-2">Año 3</h3>
                  <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">{formatCurrency(flujoEfectivoTotals.año3)}</p>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200 mb-2">Año 4</h3>
                  <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">{formatCurrency(flujoEfectivoTotals.año4)}</p>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200 mb-2">Año 5</h3>
                  <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">{formatCurrency(flujoEfectivoTotals.año5)}</p>
                </div>
              </div>

              <DataTable
                columns={flujoEfectivoColumns}
                data={editableFlujoEfectivo}
                onEdit={(id) => handleEdit('flujoEfectivo', id)}
                onDelete={() => {}}
                onAdd={() => {}}
              />
            </div>
          </TabsContent>

          <TabsContent value="razonesFinancieras" className="space-y-4">
            <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Percent className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Análisis Financiero</h2>
                  <p className="text-sm text-muted-foreground">Análisis visual de todas las tablas del proyecto</p>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">Total Personal</h3>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 break-words">
                    ${(getPersonalByArea().totalAdministrativa + getPersonalByArea().totalVentas + getPersonalByArea().totalProduccion).toLocaleString()}
                  </p>
                  <div className="mt-2 text-sm text-blue-600 dark:text-blue-400">
                    <div>Administrativa: ${(getPersonalByArea().totalAdministrativa).toLocaleString()}</div>
                    <div>Ventas: ${(getPersonalByArea().totalVentas).toLocaleString()}</div>
                    <div>Producción: ${(getPersonalByArea().totalProduccion).toLocaleString()}</div>
                  </div>
                </div>

                <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-lg border border-green-200 dark:border-green-800">
                  <h3 className="text-lg font-semibold text-green-800 dark:text-green-200 mb-2">Total Equipos</h3>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                    ${(getEquiposByType().totalMaquinaria + getEquiposByType().totalMobiliarioOficina + getEquiposByType().totalPlanMedios).toLocaleString()}
                  </p>
                  <div className="mt-2 text-sm text-green-600 dark:text-green-400">
                    <div>Maquinaria: ${(getEquiposByType().totalMaquinaria).toLocaleString()}</div>
                    <div>Mobiliario: ${(getEquiposByType().totalMobiliarioOficina).toLocaleString()}</div>
                    <div>Plan Medios: ${(getEquiposByType().totalPlanMedios).toLocaleString()}</div>
                  </div>
                </div>

                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Total Inversiones</h3>
                  <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                    ${inversiones.reduce((sum, inv) => sum + inv.inversionTotal, 0).toLocaleString()}
                  </p>
                  <div className="mt-2 text-sm text-yellow-600 dark:text-yellow-400">
                    <div>Propios: ${inversiones.reduce((sum, inv) => sum + inv.fondosPropios, 0).toLocaleString()}</div>
                    <div>Banco: ${inversiones.reduce((sum, inv) => sum + inv.banco, 0).toLocaleString()}</div>
                    <div>Otras: ${inversiones.reduce((sum, inv) => sum + inv.otrasFuentes, 0).toLocaleString()}</div>
                  </div>
                </div>

                <div className="bg-purple-50 dark:bg-purple-900/20 p-6 rounded-lg border border-purple-200 dark:border-purple-800">
                  <h3 className="text-lg font-semibold text-purple-800 dark:text-purple-200 mb-2">Flujo de Efectivo</h3>
                  <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                    ${flujoEfectivoTotals.año5.toLocaleString()}
                  </p>
                  <div className="mt-2 text-sm text-purple-600 dark:text-purple-400">
                    <div>Año 0: ${flujoEfectivoTotals.año0.toLocaleString()}</div>
                    <div>Año 5: ${flujoEfectivoTotals.año5.toLocaleString()}</div>
                  </div>
                </div>
              </div>

              {/* Bar Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Personal Distribution Chart */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                  <h3 className="text-xl font-semibold mb-6 text-center">Distribución de Personal por Área</h3>
                  <div className="space-y-4">
                    {(() => {
                      const personalData = [
                        { name: 'Administrativa', value: getPersonalByArea().totalAdministrativa, color: '#3b82f6' },
                        { name: 'Ventas', value: getPersonalByArea().totalVentas, color: '#10b981' },
                        { name: 'Producción', value: getPersonalByArea().totalProduccion, color: '#f59e0b' }
                      ];
                      const maxValue = Math.max(...personalData.map(d => d.value));
                      return personalData.map((item, index) => (
                        <div key={index} className="flex items-center space-x-4">
                          <div className="w-32 text-sm font-medium">{item.name}</div>
                          <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-6 relative">
                            <div
                              className="h-6 rounded-full transition-all duration-500 ease-out"
                              style={{
                                width: `${(item.value / maxValue) * 100}%`,
                                backgroundColor: item.color
                              }}
                            ></div>
                            <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-white">
                              ${item.value.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>

                {/* Equipment Distribution Chart */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                  <h3 className="text-xl font-semibold mb-6 text-center">Distribución de Equipos por Tipo</h3>
                  <div className="space-y-4">
                    {(() => {
                      const equiposData = [
                        { name: 'Maquinaria', value: getEquiposByType().totalMaquinaria, color: '#8b5cf6' },
                        { name: 'Mobiliario', value: getEquiposByType().totalMobiliarioOficina, color: '#06b6d4' },
                        { name: 'Plan Medios', value: getEquiposByType().totalPlanMedios, color: '#ec4899' }
                      ];
                      const maxValue = Math.max(...equiposData.map(d => d.value));
                      return equiposData.map((item, index) => (
                        <div key={index} className="flex items-center space-x-4">
                          <div className="w-32 text-sm font-medium">{item.name}</div>
                          <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-6 relative">
                            <div
                              className="h-6 rounded-full transition-all duration-500 ease-out"
                              style={{
                                width: `${(item.value / maxValue) * 100}%`,
                                backgroundColor: item.color
                              }}
                            ></div>
                            <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-white">
                              ${item.value.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>

                {/* Investment Sources Chart */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                  <h3 className="text-xl font-semibold mb-6 text-center">Fuentes de Inversión</h3>
                  <div className="space-y-4">
                    {(() => {
                      const inversionData = [
                        { name: 'Fondos Propios', value: inversiones.reduce((sum, inv) => sum + inv.fondosPropios, 0), color: '#f97316' },
                        { name: 'Banco', value: inversiones.reduce((sum, inv) => sum + inv.banco, 0), color: '#84cc16' },
                        { name: 'Otras Fuentes', value: inversiones.reduce((sum, inv) => sum + inv.otrasFuentes, 0), color: '#6366f1' }
                      ];
                      const maxValue = Math.max(...inversionData.map(d => d.value));
                      return inversionData.map((item, index) => (
                        <div key={index} className="flex items-center space-x-4">
                          <div className="w-32 text-sm font-medium">{item.name}</div>
                          <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-6 relative">
                            <div
                              className="h-6 rounded-full transition-all duration-500 ease-out"
                              style={{
                                width: `${(item.value / maxValue) * 100}%`,
                                backgroundColor: item.color
                              }}
                            ></div>
                            <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-white">
                              ${item.value.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>

                {/* Cash Flow Projection Chart */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                  <h3 className="text-xl font-semibold mb-6 text-center">Flujo de Efectivo Proyectado</h3>
                  <div className="space-y-4">
                    {(() => {
                      const flujoData = [
                        { name: 'Año 0', value: flujoEfectivoTotals.año0, color: '#ef4444' },
                        { name: 'Año 1', value: flujoEfectivoTotals.año1, color: '#f97316' },
                        { name: 'Año 2', value: flujoEfectivoTotals.año2, color: '#eab308' },
                        { name: 'Año 3', value: flujoEfectivoTotals.año3, color: '#84cc16' },
                        { name: 'Año 4', value: flujoEfectivoTotals.año4, color: '#06b6d4' },
                        { name: 'Año 5', value: flujoEfectivoTotals.año5, color: '#8b5cf6' }
                      ];
                      const maxValue = Math.max(...flujoData.map(d => Math.abs(d.value)));
                      return flujoData.map((item, index) => (
                        <div key={index} className="flex items-center space-x-4">
                          <div className="w-16 text-sm font-medium">{item.name}</div>
                          <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-6 relative">
                            <div
                              className="h-6 rounded-full transition-all duration-500 ease-out"
                              style={{
                                width: `${(Math.abs(item.value) / maxValue) * 100}%`,
                                backgroundColor: item.color
                              }}
                            ></div>
                            <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-white">
                              ${item.value.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>

              {/* Pie Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Personal Distribution Pie Chart */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                  <h3 className="text-xl font-semibold mb-6 text-center">Distribución de Personal por Área</h3>
                  <div className="flex justify-center mb-4">
                    <div className="relative w-48 h-48">
                      {(() => {
                        const personalData = [
                          { name: 'Administrativa', value: getPersonalByArea().totalAdministrativa, color: '#3b82f6' },
                          { name: 'Ventas', value: getPersonalByArea().totalVentas, color: '#10b981' },
                          { name: 'Producción', value: getPersonalByArea().totalProduccion, color: '#f59e0b' }
                        ];
                        const total = personalData.reduce((sum, item) => sum + item.value, 0);
                        let currentAngle = 0;

                        return personalData.map((item, index) => {
                          const percentage = (item.value / total) * 100;
                          const startAngle = currentAngle;
                          currentAngle += percentage;

                          return (
                            <div
                              key={index}
                              className="absolute inset-0 rounded-full"
                              style={{
                                background: `conic-gradient(${item.color} ${startAngle}%, ${item.color} ${currentAngle}%, transparent ${currentAngle}%)`,
                                clipPath: 'circle(50%)'
                              }}
                            ></div>
                          );
                        });
                      })()}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center">
                          <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">Total</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {(() => {
                      const personalData = [
                        { name: 'Administrativa', value: getPersonalByArea().totalAdministrativa, color: '#3b82f6' },
                        { name: 'Ventas', value: getPersonalByArea().totalVentas, color: '#10b981' },
                        { name: 'Producción', value: getPersonalByArea().totalProduccion, color: '#f59e0b' }
                      ];
                      const total = personalData.reduce((sum, item) => sum + item.value, 0);

                      return personalData.map((item, index) => (
                        <div key={index} className="flex items-center space-x-3">
                          <div className="w-4 h-4 rounded" style={{ backgroundColor: item.color }}></div>
                          <span className="text-sm flex-1">{item.name}</span>
                          <span className="text-sm font-semibold">${item.value.toLocaleString()}</span>
                          <span className="text-sm text-gray-500">({((item.value / total) * 100).toFixed(1)}%)</span>
                        </div>
                      ));
                    })()}
                  </div>
                </div>

                {/* Investment Sources Pie Chart */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                  <h3 className="text-xl font-semibold mb-6 text-center">Fuentes de Financiamiento</h3>
                  <div className="flex justify-center mb-4">
                    <div className="relative w-48 h-48">
                      {(() => {
                        const inversionData = [
                          { name: 'Fondos Propios', value: inversiones.reduce((sum, inv) => sum + inv.fondosPropios, 0), color: '#f97316' },
                          { name: 'Banco', value: inversiones.reduce((sum, inv) => sum + inv.banco, 0), color: '#84cc16' },
                          { name: 'Otras Fuentes', value: inversiones.reduce((sum, inv) => sum + inv.otrasFuentes, 0), color: '#6366f1' }
                        ];
                        const total = inversionData.reduce((sum, item) => sum + item.value, 0);
                        let currentAngle = 0;

                        return inversionData.map((item, index) => {
                          const percentage = (item.value / total) * 100;
                          const startAngle = currentAngle;
                          currentAngle += percentage;

                          return (
                            <div
                              key={index}
                              className="absolute inset-0 rounded-full"
                              style={{
                                background: `conic-gradient(${item.color} ${startAngle}%, ${item.color} ${currentAngle}%, transparent ${currentAngle}%)`,
                                clipPath: 'circle(50%)'
                              }}
                            ></div>
                          );
                        });
                      })()}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center">
                          <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">Total</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {(() => {
                      const inversionData = [
                        { name: 'Fondos Propios', value: inversiones.reduce((sum, inv) => sum + inv.fondosPropios, 0), color: '#f97316' },
                        { name: 'Banco', value: inversiones.reduce((sum, inv) => sum + inv.banco, 0), color: '#84cc16' },
                        { name: 'Otras Fuentes', value: inversiones.reduce((sum, inv) => sum + inv.otrasFuentes, 0), color: '#6366f1' }
                      ];
                      const total = inversionData.reduce((sum, item) => sum + item.value, 0);

                      return inversionData.map((item, index) => (
                        <div key={index} className="flex items-center space-x-3">
                          <div className="w-4 h-4 rounded" style={{ backgroundColor: item.color }}></div>
                          <span className="text-sm flex-1">{item.name}</span>
                          <span className="text-sm font-semibold">${item.value.toLocaleString()}</span>
                          <span className="text-sm text-gray-500">({((item.value / total) * 100).toFixed(1)}%)</span>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>

              {/* VAN and TIR Boxes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                  <h4 className="font-semibold text-green-600 dark:text-green-400 mb-2">VAN</h4>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {formatCurrency(528849154)}
                  </p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                  <h4 className="font-semibold text-blue-600 dark:text-blue-400 mb-2">TIR</h4>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    22%
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <EditDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        fields={getFields()}
        data={editingData}
        onSave={handleSave}
        title={getDialogTitle()}
      />

      <EditDialog
        open={flujoEfectivoEditDialogOpen}
        onOpenChange={setFlujoEfectivoEditDialogOpen}
        fields={flujoEfectivoFields}
        data={editingFlujoEfectivoData}
        onSave={handleFlujoEfectivoSave}
        title={getFlujoEfectivoDialogTitle()}
      />
    </div>
  );
};

export default Index;
