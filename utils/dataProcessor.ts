
import { RawEventData, DashboardStats, EventType, MovilType, CalzadaType } from '../types';

export const processRawData = (data: RawEventData[]): DashboardStats => {
  const stats: DashboardStats = {
    totalEvents: data.length,
    eventsByType: { Asistencia: 0, Incidente: 0, Accidente: 0 },
    eventsByMovil: { patrulla: 0, 'grúa liviana': 0, 'grúa pesada': 0 },
    avgResponseTimeByMovil: { patrulla: 0, 'grúa liviana': 0, 'grúa pesada': 0 },
    eventsByCalzada: { Oriente: 0, Poniente: 0 },
    slaComplianceRate: 0,
    outOfSlaCount: 0,
    accidentsCount: 0,
    topSectors: [],
    monthlyTrend: [],
    eventsByTimeOfDay: { Día: 0, Noche: 0 },
    fleetUsageByTimeOfDay: {
      patrulla: { Día: 0, Noche: 0 },
      'grúa liviana': { Día: 0, Noche: 0 },
      'grúa pesada': { Día: 0, Noche: 0 }
    }
  };

  if (data.length === 0) return stats;

  const responseTimesByMovil: Record<string, { total: number; count: number }> = {
    patrulla: { total: 0, count: 0 },
    'grúa liviana': { total: 0, count: 0 },
    'grúa pesada': { total: 0, count: 0 }
  };

  data.forEach(curr => {
    // 1. Conteo de Tipos (Col B)
    const tipo = curr.tipo;
    if (stats.eventsByType.hasOwnProperty(tipo)) {
      stats.eventsByType[tipo]++;
    }
    
    // Conteo total de Accidentes (KPI 3)
    if (tipo === 'Accidente') {
      stats.accidentsCount++;
    }

    // 2. Normalización de Móvil (Col E) - Búsqueda por palabras clave
    const rawMovil = (curr.movil || '').toLowerCase();
    let movilKey: MovilType | null = null;
    
    if (rawMovil.includes('pesada')) movilKey = 'grúa pesada';
    else if (rawMovil.includes('liviana')) movilKey = 'grúa liviana';
    else if (rawMovil.includes('patrulla')) movilKey = 'patrulla';
    
    if (movilKey) {
      stats.eventsByMovil[movilKey]++;
      responseTimesByMovil[movilKey].total += curr.tiempoRespuesta || 0;
      responseTimesByMovil[movilKey].count += 1;
    }

    // 3. Calzada (Col D)
    const calzada = (curr.calzada || '').toLowerCase();
    if (calzada.includes('oriente')) stats.eventsByCalzada['Oriente']++;
    else if (calzada.includes('poniente')) stats.eventsByCalzada['Poniente']++;

    // 4. Sectores (Col Q) - Conteo de TODAS las solicitudes
    const sectorName = curr.sector?.trim() || 'Sin Sector';
    const existingSector = stats.topSectors.find(s => s.sector === sectorName);
    if (existingSector) {
      existingSector.count++;
    } else {
      stats.topSectors.push({ sector: sectorName, count: 1 });
    }

    // 5. SLA (Col M) - Atrasos
    if (curr.clasificacion === 'Fuera NS') {
      stats.outOfSlaCount++;
    }

    // 6. Distribución Día/Noche (Col P o similar)
    // Intentar obtener la hora de horaEvento, y si no, de horaAvisoCE
    const timeStr = curr.horaEvento || curr.horaAvisoCE || '';
    
    // Manejar formatos como "14:30", "2:15 PM", o incluso números de Excel (0.5 = 12:00)
    let hour: number | null = null;

    // Caso 1: Formato HH:mm o similar
    const hourMatch = String(timeStr).match(/(\d{1,2})[:.]/);
    if (hourMatch) {
      hour = parseInt(hourMatch[1]);
      // Ajustar si es PM
      if (String(timeStr).toLowerCase().includes('pm') && hour < 12) hour += 12;
      if (String(timeStr).toLowerCase().includes('am') && hour === 12) hour = 0;
    } 
    // Caso 2: Solo el número de la hora
    else if (!isNaN(Number(timeStr)) && Number(timeStr) >= 0 && Number(timeStr) < 24) {
      hour = Math.floor(Number(timeStr));
    }
    // Caso 3: Número serial de Excel (fracción del día)
    else if (!isNaN(Number(timeStr)) && Number(timeStr) > 0 && Number(timeStr) < 1) {
      hour = Math.floor(Number(timeStr) * 24);
    }

    if (hour !== null) {
      const isDay = hour >= 6 && hour < 19;
      if (isDay) {
        stats.eventsByTimeOfDay.Día++;
        if (movilKey) stats.fleetUsageByTimeOfDay[movilKey].Día++;
      } else {
        stats.eventsByTimeOfDay.Noche++;
        if (movilKey) stats.fleetUsageByTimeOfDay[movilKey].Noche++;
      }
    } else {
      // Fallback: Si no hay hora válida, lo asignamos a Día para que la gráfica no esté vacía
      // pero solo si hay datos en el registro
      if (curr.id) {
        stats.eventsByTimeOfDay.Día++;
        if (movilKey) stats.fleetUsageByTimeOfDay[movilKey].Día++;
      }
    }
  });

  // Cálculo de promedios para móviles
  Object.keys(responseTimesByMovil).forEach(key => {
    const k = key as MovilType;
    const val = responseTimesByMovil[k];
    stats.avgResponseTimeByMovil[k] = val.count > 0 ? Math.round(val.total / val.count) : 0;
  });

  // Tasa de cumplimiento
  stats.slaComplianceRate = data.length > 0 
    ? Math.round(((data.length - stats.outOfSlaCount) / data.length) * 100) 
    : 0;

  // Ordenar sectores por cantidad de registros (Hotspots)
  stats.topSectors.sort((a, b) => b.count - a.count);
  stats.topSectors = stats.topSectors.slice(0, 5);

  // Tendencia mensual
  const monthlyCounts = data.reduce((acc, curr) => {
    const m = curr.mes || 'Sin Mes';
    acc[m] = (acc[m] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  stats.monthlyTrend = Object.entries(monthlyCounts).map(([name, count]) => ({
    name,
    count
  }));

  return stats;
};
