import { DashboardStats } from '../types';

export interface AIAnalysis {
  analysis: string;
  preventiveRecommendations: string[];
  correctiveRecommendations: string[];
}

export const generateDashboardAnalysis = async (stats: DashboardStats): Promise<AIAnalysis> => {
  // Simular un pequeño retardo para conservar la animación de carga en la UI
  await new Promise(resolve => setTimeout(resolve, 400));

  if (!stats || stats.totalEvents === 0) {
    return {
      analysis: "No se registran eventos activos en el periodo seleccionado para realizar el análisis operativo.",
      preventiveRecommendations: [
        "Cargue un archivo de datos para activar las recomendaciones automáticas.",
        "Verifique que los registros contengan información de tiempos y tipos de eventos."
      ],
      correctiveRecommendations: [
        "Revise el formato del archivo Excel cargado en la plataforma."
      ]
    };
  }

  // 1. Análisis de cumplimiento de SLA
  let slaAnalysis = "";
  if (stats.slaComplianceRate >= 90) {
    slaAnalysis = `La operación vial exhibe un desempeño sobresaliente con un cumplimiento del SLA del ${stats.slaComplianceRate}%. Esto indica una respuesta oportuna ante incidentes en ruta.`;
  } else if (stats.slaComplianceRate >= 75) {
    slaAnalysis = `El cumplimiento de SLA se mantiene en un nivel moderado del ${stats.slaComplianceRate}%. Se detectan algunos retrasos con ${stats.outOfSlaCount} eventos fuera del acuerdo de nivel de servicio.`;
  } else {
    slaAnalysis = `Alerta operativa: El cumplimiento de SLA es crítico, registrando apenas un ${stats.slaComplianceRate}%. Se reportan ${stats.outOfSlaCount} eventos con tiempos de respuesta que exceden los límites establecidos.`;
  }

  // 2. Análisis de accidentes
  const accidentPercentage = stats.totalEvents > 0 ? (stats.accidentsCount / stats.totalEvents) * 100 : 0;
  let accidentAnalysis = "";
  if (stats.accidentsCount > 0) {
    accidentAnalysis = `Se registran ${stats.accidentsCount} accidentes graves (${accidentPercentage.toFixed(1)}% del total), requiriendo atención prioritaria en materia de seguridad vial preventiva.`;
  } else {
    accidentAnalysis = "No se reportan accidentes graves en el periodo analizado, manteniendo la prioridad en labores de asistencia rutinaria.";
  }

  // 3. Análisis de Hotspots (Sectores con más eventos)
  const topSector = stats.topSectors[0];
  let sectorAnalysis = "";
  if (topSector) {
    sectorAnalysis = `El principal punto caliente operativo es "${topSector.sector}" con ${topSector.count} incidentes.`;
  }

  // 4. Análisis del móvil con mayor demora promedio
  const mobileEntries = Object.entries(stats.avgResponseTimeByMovil);
  let worstMobile = "";
  let worstTime = 0;
  mobileEntries.forEach(([movil, time]) => {
    if (time > worstTime) {
      worstTime = time;
      worstMobile = movil;
    }
  });

  let fleetAnalysis = "";
  if (worstTime > 0) {
    // Traducir o formatear el nombre del móvil para que se lea mejor en español
    const movilName = worstMobile === 'patrulla' ? 'patrullas' : worstMobile === 'grúa liviana' ? 'grúas livianas' : 'grúas pesadas';
    fleetAnalysis = `El recurso con mayor retraso promedio son las ${movilName} (${worstTime} min).`;
  }

  // Combinación en un párrafo cohesivo (resumen ejecutivo de ~60-80 palabras)
  const analysis = `${slaAnalysis} ${accidentAnalysis} ${sectorAnalysis} ${fleetAnalysis}`.trim();

  // Generación dinámica de recomendaciones preventivas
  const preventiveRecommendations: string[] = [];
  if (topSector) {
    preventiveRecommendations.push(`Reforzar patrullajes preventivos en el sector "${topSector.sector}" en horarios de alta afluencia.`);
  } else {
    preventiveRecommendations.push("Distribuir patrullas de vigilancia a lo largo de toda la extensión de la ruta.");
  }

  if (accidentPercentage > 15) {
    preventiveRecommendations.push("Instalar señales y radares de velocidad preventivos en zonas con registros de siniestralidad.");
  } else {
    preventiveRecommendations.push("Realizar campañas informativas sobre distancias seguras de frenado y conducción defensiva.");
  }

  const nightPercentage = stats.totalEvents > 0 ? (stats.eventsByTimeOfDay.Día + stats.eventsByTimeOfDay.Noche > 0 ? (stats.eventsByTimeOfDay.Noche / (stats.eventsByTimeOfDay.Día + stats.eventsByTimeOfDay.Noche)) * 100 : 0) : 0;
  if (nightPercentage > 35) {
    preventiveRecommendations.push("Optimizar la iluminación reflectante e implementar balizas activas durante el turno nocturno.");
  } else {
    preventiveRecommendations.push("Programar mantenimientos rutinarios de la carpeta asfáltica en los sectores con mayor flujo vial.");
  }

  // Generación dinámica de recomendaciones correctivas
  const correctiveRecommendations: string[] = [];
  if (worstTime > 0) {
    const movilNameSingular = worstMobile === 'patrulla' ? 'la patrulla' : worstMobile === 'grúa liviana' ? 'la grúa liviana' : 'la grúa pesada';
    correctiveRecommendations.push(`Rediseñar el plan de despacho de ${movilNameSingular} para reducir el tiempo de respuesta actual (${worstTime} min).`);
  }
  
  if (stats.slaComplianceRate < 90) {
    correctiveRecommendations.push("Establecer alertas tempranas automáticas al cumplirse el 80% del tiempo de tolerancia del SLA.");
  } else {
    correctiveRecommendations.push("Optimizar los canales de comunicación radial entre operadores y móviles en terreno.");
  }

  if (topSector) {
    correctiveRecommendations.push(`Reubicar grúas de asistencia rápida en zonas aledañas a "${topSector.sector}" para agilizar despejes.`);
  } else {
    correctiveRecommendations.push("Disponer de unidades de grúa en puntos estratégicos para remoción inmediata de vehículos.");
  }

  return {
    analysis,
    preventiveRecommendations,
    correctiveRecommendations
  };
};
