
export type EventType = 'Asistencia' | 'Incidente' | 'Accidente';
export type MovilType = 'patrulla' | 'grúa liviana' | 'grúa pesada';
export type RouteType = 'Ruta 5' | 'ASS';
export type CalzadaType = 'Oriente' | 'Poniente';
export type ClassificationType = 'Dentro NS' | 'Fuera NS';

export interface RawEventData {
  id: string;
  tipo: EventType;
  ruta: RouteType;
  calzada: CalzadaType;
  movil: MovilType;
  patente: string;
  horaAvisoCE: string;
  horaEvento: string;
  horaAvisoMovil: string;
  horaLlegada: string;
  horaTermino: string;
  tiempoRespuesta: number; // in minutes
  clasificacion: ClassificationType;
  mes: string;
  año: number;
  km: number;
  sector: string;
  justificacion?: string;
  kmGps: number;
  tiempoTeorico: number;
  velocidadPromedio: number;
  velocidadPromedioReal: number;
}

export interface DashboardStats {
  totalEvents: number;
  eventsByType: Record<EventType, number>;
  eventsByMovil: Record<MovilType, number>;
  avgResponseTimeByMovil: Record<MovilType, number>;
  eventsByCalzada: Record<CalzadaType, number>;
  slaComplianceRate: number;
  outOfSlaCount: number;
  accidentsCount: number;
  topSectors: { sector: string; count: number }[];
  monthlyTrend: { name: string; count: number }[];
  eventsByTimeOfDay: { Día: number; Noche: number };
  fleetUsageByTimeOfDay: Record<MovilType, { Día: number; Noche: number }>;
}
