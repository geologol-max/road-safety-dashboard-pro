
import React, { useMemo, useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area, Legend, LabelList
} from 'recharts';
import { Users, Clock, Map, TrendingUp, AlertTriangle, Truck, Navigation2, Sun, Moon, FileText, Download, Loader2, CheckCircle2 } from 'lucide-react';
import { RawEventData } from '../types';
import { processRawData } from '../utils/dataProcessor';
import { generateDashboardAnalysis, AIAnalysis } from '../services/aiService';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface DashboardProps {
  data: RawEventData[];
}

const COLORS = {
  blue: '#3b82f6',
  emerald: '#10b981',
  amber: '#f59e0b',
  rose: '#ef4444',
  violet: '#8b5cf6',
  slate: '#64748b'
};

const TYPE_COLORS = {
  Asistencia: COLORS.blue,
  Incidente: COLORS.amber,
  Accidente: COLORS.rose
};

const StatCard: React.FC<{ 
  title: string; 
  value: string | number; 
  subValue?: string; 
  icon: React.ReactNode; 
  statusLabel?: string;
  statusType?: 'success' | 'warning' | 'error' | 'neutral';
  color: keyof typeof COLORS 
}> = ({ title, value, subValue, icon, statusLabel, statusType, color }) => {
  const statusClasses = {
    success: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    error: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    neutral: 'bg-slate-500/10 text-slate-500 border-slate-500/20'
  };

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl hover:border-slate-700 transition-all group overflow-hidden relative">
      <div className={`absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 rounded-full opacity-[0.03] bg-${color}-500 transition-transform group-hover:scale-125`}></div>
      <div className="flex justify-between items-start relative z-10">
        <div className={`p-4 rounded-2xl bg-${color}-500/10 text-${color}-500 group-hover:scale-110 transition-transform`}>
          {icon}
        </div>
        {statusLabel && (
          <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full border ${statusType ? statusClasses[statusType] : statusClasses.neutral}`}>
            {statusLabel}
          </span>
        )}
      </div>
      <div className="mt-6 relative z-10">
        <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">{title}</h3>
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-4xl font-black text-white tracking-tight">{value}</span>
          {subValue && <span className="text-slate-500 text-xs font-medium">{subValue}</span>}
        </div>
      </div>
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const stats = useMemo(() => processRawData(data), [data]);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [isGeneratingAnalysis, setIsGeneratingAnalysis] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const fetchAnalysis = async () => {
      setIsGeneratingAnalysis(true);
      const result = await generateDashboardAnalysis(stats);
      setAnalysis(result);
      setIsGeneratingAnalysis(false);
    };
    fetchAnalysis();
  }, [stats]);

  const exportToPDF = async () => {
    setIsExporting(true);
    const dashboardElement = document.getElementById('dashboard-content');
    const analysisElement = document.getElementById('analysis-content');
    
    if (!dashboardElement || !analysisElement) {
      setIsExporting(false);
      return;
    }

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;

      // Page 1: Dashboard Charts
      const canvas = await html2canvas(dashboardElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#020617'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = pageWidth - (margin * 2);
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.setFillColor(2, 6, 23); // Dark background
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      
      pdf.setFontSize(18);
      pdf.setTextColor(255, 255, 255);
      pdf.text('Informe VialGuard Pro Analytics', margin, 15);
      pdf.setFontSize(10);
      pdf.text(`Generado el: ${new Date().toLocaleString()}`, margin, 22);
      
      pdf.addImage(imgData, 'PNG', margin, 30, imgWidth, imgHeight);

      // Page 2: Analysis and Recommendations
      pdf.addPage();
      pdf.setFillColor(2, 6, 23);
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      
      const analysisCanvas = await html2canvas(analysisElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#020617'
      });
      
      const analysisImgData = analysisCanvas.toDataURL('image/png');
      const analysisImgWidth = pageWidth - (margin * 2);
      const analysisImgHeight = (analysisCanvas.height * analysisImgWidth) / analysisCanvas.width;
      
      pdf.setFontSize(18);
      pdf.setTextColor(255, 255, 255);
      pdf.text('Análisis y Recomendaciones', margin, 15);
      
      pdf.addImage(analysisImgData, 'PNG', margin, 30, analysisImgWidth, analysisImgHeight);

      pdf.save(`Informe_Seguridad_Vial_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const typeData = Object.entries(stats.eventsByType).map(([name, value]) => ({ name, value: value as number }));
  const totalTypeEvents = typeData.reduce((acc, curr) => acc + curr.value, 0) || 1;
  
  const movilData = Object.entries(stats.eventsByMovil).map(([name, value]) => ({ name, value: value as number }));
  
  const calzadaData = Object.entries(stats.eventsByCalzada).map(([name, value]) => ({ name, value: value as number }));
  const totalCalzadaEvents = calzadaData.reduce((acc, curr) => acc + curr.value, 0) || 1;

  const timeOfDayData = [
    { name: 'Día', value: stats.eventsByTimeOfDay.Día },
    { name: 'Noche', value: stats.eventsByTimeOfDay.Noche }
  ];
  const totalTimeEvents = timeOfDayData.reduce((acc, curr) => acc + curr.value, 0) || 1;

  const fleetTimeData = Object.entries(stats.fleetUsageByTimeOfDay).map(([name, values]) => {
    const v = values as { Día: number; Noche: number };
    return {
      name,
      Día: v.Día,
      Noche: v.Noche,
      total: v.Día + v.Noche
    };
  });

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-700">
      {/* Header with Export Button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-white">Panel de Control Operativo</h2>
          <p className="text-slate-500 font-medium">Visualización de métricas críticas y cumplimiento de servicio</p>
        </div>
        <button 
          onClick={exportToPDF}
          disabled={isExporting || isGeneratingAnalysis}
          className="bg-white text-slate-950 px-6 py-3 rounded-xl font-black flex items-center gap-2 hover:scale-105 transition-all shadow-xl disabled:opacity-50 disabled:hover:scale-100"
        >
          {isExporting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>GENERANDO PDF...</span>
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              <span>EXPORTAR INFORME PDF</span>
            </>
          )}
        </button>
      </div>

      <div id="dashboard-content" className="space-y-8">
        {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Servicios" 
          value={stats.totalEvents} 
          subValue="solicitudes totales"
          icon={<Users className="w-6 h-6" />} 
          color="blue"
          statusLabel="Consolidado"
          statusType="success"
        />
        <StatCard 
          title="Atrasos (Fuera NS)" 
          value={stats.outOfSlaCount}
          subValue="eventos SLA alert"
          icon={<Clock className="w-6 h-6" />} 
          statusLabel="Atención"
          statusType={stats.outOfSlaCount > 150 ? 'warning' : 'success'}
          color="amber"
        />
        <StatCard 
          title="Accidentes" 
          value={stats.accidentsCount}
          subValue="graves detectados"
          icon={<AlertTriangle className="w-6 h-6" />} 
          color="rose"
          statusLabel="Emergencia"
          statusType="error"
        />
        <StatCard 
          title="Sector Crítico" 
          value={stats.topSectors[0]?.sector.substring(0, 15) || 'N/A'}
          subValue={`${stats.topSectors[0]?.count || 0} registros`}
          icon={<Map className="w-6 h-6" />} 
          color="violet"
          statusLabel="Frecuencia"
          statusType="neutral"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Distribución por Tipo */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-8 rounded-[2rem] shadow-2xl relative">
          <div className="flex justify-between items-start mb-10">
            <div>
              <h3 className="text-2xl font-black text-white">Distribución por Tipología</h3>
              <p className="text-slate-500 text-sm font-medium">Volumen total de eventos registrados</p>
            </div>
            <TrendingUp className="text-blue-500 w-6 h-6" />
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }} barSize={60}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#475569" fontSize={12} fontWeight="600" tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#475569" fontSize={12} fontWeight="600" tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '16px', color: '#f8fafc' }}
                />
                <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                  {typeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={TYPE_COLORS[entry.name as keyof typeof TYPE_COLORS] || COLORS.blue} />
                  ))}
                  <LabelList 
                    dataKey="value" 
                    position="top" 
                    fill="#f8fafc" 
                    fontSize={11} 
                    fontWeight="bold" 
                    offset={8} 
                    formatter={(val: number) => `${val} (${((val / totalTypeEvents) * 100).toFixed(1)}%)`}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Uso de Flota - Con rotación sutil y pulso en hover */}
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] shadow-2xl group/fleet relative overflow-hidden">
          <div className="flex items-center gap-3 mb-8">
            <Truck className="text-violet-500 w-6 h-6" />
            <h3 className="text-2xl font-black text-white">Uso de Flota</h3>
          </div>
          <div className="h-[320px] flex items-center justify-center">
            <div className="w-full h-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <Pie
                    data={movilData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                    strokeWidth={0}
                    isAnimationActive={false}
                    labelLine={true}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                  >
                    {movilData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={[COLORS.blue, COLORS.emerald, COLORS.amber][index % 3]} 
                        className="outline-none transition-all duration-300 hover:opacity-80 cursor-pointer"
                      />
                    ))}
                  </Pie>
                  <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-white font-black text-2xl">
                    {movilData.reduce((a, b) => a + b.value, 0)}
                  </text>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    align="center" 
                    iconType="circle"
                    wrapperStyle={{ paddingTop: '20px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <p className="text-center text-[10px] text-slate-500 mt-4 font-bold uppercase tracking-widest">Participación Operativa</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Uso de Flota por Horario */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-8 rounded-[2rem] shadow-2xl">
          <div className="flex justify-between items-start mb-10">
            <div>
              <h3 className="text-2xl font-black text-white">Uso de Flota por Horario</h3>
              <p className="text-slate-500 text-sm font-medium">Distribución de móviles en Día vs Noche</p>
            </div>
            <Clock className="text-blue-500 w-6 h-6" />
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fleetTimeData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }} barSize={50}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#475569" fontSize={12} fontWeight="600" tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#475569" fontSize={12} fontWeight="600" tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '16px', color: '#f8fafc' }}
                />
                <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: '20px' }} />
                <Bar dataKey="Día" fill={COLORS.amber} radius={[8, 8, 0, 0]}>
                  <LabelList 
                    dataKey="Día" 
                    position="top" 
                    fill="#f8fafc" 
                    fontSize={10} 
                    fontWeight="bold" 
                    formatter={(val: number) => {
                      // Find the corresponding entry in fleetTimeData
                      const entry = fleetTimeData.find(d => d.Día === val);
                      const total = entry?.total || 1;
                      return `${val} (${((val / total) * 100).toFixed(0)}%)`;
                    }}
                  />
                </Bar>
                <Bar dataKey="Noche" fill={COLORS.blue} radius={[8, 8, 0, 0]}>
                  <LabelList 
                    dataKey="Noche" 
                    position="top" 
                    fill="#f8fafc" 
                    fontSize={10} 
                    fontWeight="bold" 
                    formatter={(val: number) => {
                      const entry = fleetTimeData.find(d => d.Noche === val);
                      const total = entry?.total || 1;
                      return `${val} (${((val / total) * 100).toFixed(0)}%)`;
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribución Día/Noche */}
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden group/time">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-xl font-black text-white">Día vs Noche</h3>
              <p className="text-slate-500 text-xs font-medium">Distribución horaria total</p>
            </div>
            <div className="flex gap-2">
              <Sun className="text-amber-500 w-5 h-5" />
              <Moon className="text-blue-400 w-5 h-5" />
            </div>
          </div>
          <div className="h-[280px] flex items-center justify-center">
            {stats.eventsByTimeOfDay.Día === 0 && stats.eventsByTimeOfDay.Noche === 0 ? (
              <div className="text-slate-500 text-xs font-bold uppercase tracking-widest text-center">
                Sin datos de horario<br/>disponibles
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                  <Pie
                    data={timeOfDayData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={5}
                    dataKey="value"
                    nameKey="name"
                    strokeWidth={0}
                  >
                    <Cell fill={COLORS.amber} />
                    <Cell fill={COLORS.blue} />
                    <LabelList 
                      dataKey="value" 
                      position="outside" 
                      fill="#f8fafc" 
                      fontSize={11} 
                      fontWeight="bold" 
                      formatter={(val: number) => `${val} (${((val / totalTimeEvents) * 100).toFixed(1)}%)`}
                    />
                  </Pie>
                  <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-white font-black text-lg">
                    {totalTimeEvents === 1 ? 0 : totalTimeEvents}
                  </text>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  />
                  <Legend verticalAlign="bottom" align="center" iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="absolute -bottom-4 -right-4 opacity-5 group-hover/time:scale-110 transition-transform duration-700">
             <Sun className="w-24 h-24 text-amber-500" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Calzadas */}
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] shadow-2xl">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-xl font-black text-white">Eventos por Calzada</h3>
              <p className="text-slate-500 text-xs font-medium">Oriente vs Poniente</p>
            </div>
            <Navigation2 className="text-emerald-500 w-5 h-5" />
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={calzadaData} margin={{ left: 0, right: 0, top: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} fontWeight="800" tickLine={false} axisLine={false} />
                <YAxis hide />
                <Tooltip 
                   cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                   contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '16px' }}
                />
                <Bar dataKey="value" radius={[12, 12, 0, 0]} barSize={60}>
                   {calzadaData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? COLORS.blue : COLORS.emerald} />
                  ))}
                  <LabelList 
                    dataKey="value" 
                    position="top" 
                    fill="#f8fafc" 
                    fontSize={12} 
                    fontWeight="bold" 
                    offset={10} 
                    formatter={(val: number) => `${val} (${((val / totalCalzadaEvents) * 100).toFixed(1)}%)`}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hotspots - Basado en TODOS los registros */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-8 rounded-[2rem] shadow-2xl">
          <div className="flex items-center gap-3 mb-10">
            <Map className="text-rose-500 w-5 h-5" />
            <h3 className="text-xl font-black text-white">Hotspots Operativos (Top 5 Sectores)</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            {stats.topSectors.map((sector, i) => (
              <div key={sector.sector} className="group">
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[9px] font-bold text-slate-400 group-hover:bg-rose-500 group-hover:text-white transition-all">{i + 1}</span>
                    <span className="text-white font-bold text-xs">{sector.sector}</span>
                  </div>
                  <span className="text-slate-400 font-bold text-[10px]">{sector.count} REG</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-rose-600 to-rose-400 h-full rounded-full transition-all duration-1000" 
                    style={{ width: `${(sector.count / (stats.topSectors[0]?.count || 1)) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>

    {/* Analysis Section */}
      <div id="analysis-content" className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <FileText className="w-32 h-32 text-blue-500" />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">Resumen Ejecutivo de Gestión Vial</h3>
              <p className="text-slate-500 text-sm font-medium">Generado automáticamente a partir de métricas locales de operación</p>
            </div>
          </div>

          {isGeneratingAnalysis ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
              <p className="text-slate-400 font-bold animate-pulse text-sm uppercase tracking-widest">Sintetizando información...</p>
            </div>
          ) : analysis ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="space-y-6">
                <div>
                  <h4 className="text-blue-400 font-black uppercase tracking-widest text-xs mb-3 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Análisis de Situación
                  </h4>
                  <p className="text-slate-300 leading-relaxed text-sm">
                    {analysis.analysis}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="text-emerald-400 font-black uppercase tracking-widest text-xs mb-3 flex items-center gap-2">
                    <Sun className="w-4 h-4" />
                    Recomendaciones Preventivas
                  </h4>
                  <ul className="space-y-3">
                    {analysis.preventiveRecommendations.map((rec, i) => (
                      <li key={i} className="flex gap-3 text-sm text-slate-400">
                        <span className="text-emerald-500 font-bold">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <h4 className="text-rose-400 font-black uppercase tracking-widest text-xs mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Recomendaciones Correctivas
                  </h4>
                  <ul className="space-y-3">
                    {analysis.correctiveRecommendations.map((rec, i) => (
                      <li key={i} className="flex gap-3 text-sm text-slate-400">
                        <span className="text-rose-500 font-bold">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-slate-500 italic">No se pudo cargar el análisis.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
