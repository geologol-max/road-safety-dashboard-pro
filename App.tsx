
import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload, Activity, FileSpreadsheet } from 'lucide-react';
import Dashboard from './components/Dashboard';
import { RawEventData, EventType, MovilType, RouteType, CalzadaType, ClassificationType } from './types';

const App: React.FC = () => {
  const [data, setData] = useState<RawEventData[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const bstr = e.target?.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawJson: any[] = XLSX.utils.sheet_to_json(worksheet);

        if (rawJson.length === 0) throw new Error("El archivo está vacío");

        const mappedData: RawEventData[] = rawJson.map((row, index) => {
          // Búsqueda de columnas más robusta basada en la descripción del usuario
          const getVal = (possibleHeaders: string[]) => {
            const key = Object.keys(row).find(k => 
              possibleHeaders.some(ph => k.toLowerCase().trim() === ph.toLowerCase()) ||
              possibleHeaders.some(ph => k.toLowerCase().includes(ph.toLowerCase()))
            );
            return key ? row[key] : null;
          };

          const tipoRaw = String(getVal(['Tipo']) || 'Asistencia').toLowerCase();
          let tipo: EventType = 'Asistencia';
          if (tipoRaw.includes('incidente')) tipo = 'Incidente';
          else if (tipoRaw.includes('accidente')) tipo = 'Accidente';

          const calzadaRaw = String(getVal(['Calzada']) || 'Oriente').toLowerCase();
          const calzada: CalzadaType = calzadaRaw.includes('poniente') ? 'Poniente' : 'Oriente';

          const movilRaw = String(getVal(['Movil Asistencia', 'Movil', 'Móvil']) || 'patrulla').toLowerCase();
          let movil: MovilType = 'patrulla';
          if (movilRaw.includes('pesada')) movil = 'grúa pesada';
          else if (movilRaw.includes('liviana')) movil = 'grúa liviana';

          const clasRaw = String(getVal(['Clasificiación', 'Clasificacion', 'Clasificación']) || 'Dentro NS').toLowerCase();
          const clasificacion: ClassificationType = clasRaw.includes('fuera') ? 'Fuera NS' : 'Dentro NS';

          return {
            id: String(getVal(['ID evento', 'N°']) || index + 1),
            tipo,
            ruta: (getVal(['Ruta']) || 'Ruta 5') as RouteType,
            calzada,
            movil,
            patente: String(getVal(['Patente']) || ''),
            horaAvisoCE: String(getVal(['Aviso a CE', 'Hora Aviso CE', 'CE']) || ''),
            horaEvento: String(getVal(['Hora del evento', 'Hora', 'H. Evento', 'Horario', 'Time']) || ''),
            horaAvisoMovil: String(getVal(['aviso al movil', 'Aviso Móvil', 'Hora Aviso']) || ''),
            horaLlegada: String(getVal(['llegada movil', 'Hora Llegada', 'Llegada']) || ''),
            horaTermino: String(getVal(['termino movil', 'Hora Término', 'Término']) || ''),
            tiempoRespuesta: Number(getVal(['Tiempo de respuesta']) || 0),
            clasificacion,
            mes: String(getVal(['mes']) || 'Enero'),
            año: Number(getVal(['año']) || 2024),
            km: Number(getVal(['km']) || 0),
            sector: String(getVal(['sector']) || 'General'),
            kmGps: Number(getVal(['GPS']) || 0),
            tiempoTeorico: Number(getVal(['Teorico']) || 0),
            velocidadPromedio: Number(getVal(['Velocidad promedio']) || 0),
            velocidadPromedioReal: Number(getVal(['Velocidad promedio real']) || 0),
          };
        });

        setData(mappedData);
        setLoading(false);
      } catch (err: any) {
        setError(err.message || "Error al procesar el Excel.");
        setLoading(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  const generateDemoData = () => {
    const total = 2073;
    const accidentsTotal = 327;
    const atrasosTotal = 174;
    const calzadaOriente = 1010; // Oriente 1010, Poniente 1063
    
    const moviles = ['patrulla', 'grúa liviana', 'grúa pesada'];
    const sectors = ['Bypass Rancagua', 'Sector Peuco', 'Enlace Mostazal', 'Angostura', 'Puente Maipo'];
    
    const generated: RawEventData[] = Array.from({ length: total }).map((_, i) => {
      let tipo: EventType = 'Asistencia';
      if (i < accidentsTotal) tipo = 'Accidente';
      else if (i < accidentsTotal + 500) tipo = 'Incidente';

      const calzada: CalzadaType = i < calzadaOriente ? 'Oriente' : 'Poniente';
      const clasificacion: ClassificationType = i < atrasosTotal ? 'Fuera NS' : 'Dentro NS';
      
      // Generar hora aleatoria para el demo
      const randomHour = Math.floor(Math.random() * 24);
      const randomMin = Math.floor(Math.random() * 60);
      const horaEvento = `${randomHour.toString().padStart(2, '0')}:${randomMin.toString().padStart(2, '0')}`;
      
      return {
        id: `EV-${1000 + i}`,
        tipo,
        ruta: 'Ruta 5',
        calzada,
        movil: moviles[i % 3] as MovilType,
        patente: `PRO-${i}`,
        horaAvisoCE: '00:00',
        horaEvento,
        horaAvisoMovil: '00:00',
        horaLlegada: '00:00',
        horaTermino: '00:00',
        tiempoRespuesta: clasificacion === 'Fuera NS' ? 45 : 15,
        clasificacion,
        mes: 'Mayo',
        año: 2024,
        km: 0,
        sector: sectors[i % sectors.length],
        kmGps: 0,
        tiempoTeorico: 0,
        velocidadPromedio: 0,
        velocidadPromedioReal: 0,
      };
    });
    setData(generated);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className="text-blue-500 w-6 h-6" />
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              VialGuard Pro Analytics
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {!data && <button onClick={generateDemoData} className="text-xs font-bold text-slate-500 hover:text-blue-400 transition-colors uppercase tracking-widest">Cargar Data Realista</button>}
            <label className="cursor-pointer bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all text-sm font-bold">
              <span>Cargar Excel</span>
              <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleFileUpload} />
            </label>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!data && !loading && (
          <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
            <FileSpreadsheet className="w-20 h-20 text-blue-500 mb-6 opacity-20" />
            <h2 className="text-4xl font-black text-white mb-4">Gestión de Seguridad Vial</h2>
            <p className="text-slate-400 text-lg mb-8 max-w-xl">Analiza tiempos de respuesta, accidentes y distribución de flota con precisión operativa.</p>
            <label className="cursor-pointer bg-white text-slate-950 px-8 py-4 rounded-xl inline-flex items-center gap-3 transition-all font-black text-lg hover:scale-105 shadow-2xl">
              <span>EXPLORAR DASHBOARD</span>
              <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleFileUpload} />
            </label>
          </div>
        )}

        {loading && <div className="flex flex-col items-center justify-center min-h-[60vh]"><div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div><p className="text-white font-bold">Procesando registros...</p></div>}
        {error && <div className="max-w-2xl mx-auto bg-rose-500/10 border border-rose-500/30 p-6 rounded-2xl text-rose-400 mb-8"><p className="font-bold">Error: {error}</p></div>}
        {data && !loading && <Dashboard data={data} />}
      </main>
    </div>
  );
};

export default App;
