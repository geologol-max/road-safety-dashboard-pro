import { DashboardStats } from '../types';
import { GoogleGenAI } from '@google/genai';

export interface AIAnalysis {
  analysis: string;
  preventiveRecommendations: string[];
  correctiveRecommendations: string[];
}

// Initial fallback/mock data if API key is missing
const fallbackAnalysis: AIAnalysis = {
  analysis: "⚠️ Análisis de Inteligencia Artificial desactivado. No se ha detectado una clave API de Gemini configurada. El dashboard está funcionando con capacidades analíticas limitadas. Para activar el análisis predictivo y las recomendaciones automáticas, por favor configure su GEMINI_API_KEY en las variables de entorno o en la plataforma de despliegue (Vercel).",
  preventiveRecommendations: [
    "Configure su clave API de Gemini para desbloquear sugerencias basadas en IA.",
    "Revise la documentación del proyecto (README.md) para más detalles sobre cómo obtener y configurar la API Key.",
    "Mientras tanto, analice manualmente los hotspots operativos mostrados en el panel principal."
  ],
  correctiveRecommendations: [
    "Agregue el archivo .env en la raíz del proyecto con su GEMINI_API_KEY.",
    "Si está en Vercel, agregue la variable de entorno en la configuración del proyecto."
  ]
};

export const generateDashboardAnalysis = async (stats: DashboardStats): Promise<AIAnalysis> => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;

  if (!apiKey || apiKey === 'undefined' || apiKey === '') {
    console.warn("Gemini API Key is missing. Using fallback analysis data.");
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    return fallbackAnalysis;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
      Actúa como un experto analista en seguridad vial y gestión de flotas de emergencia.
      A continuación te presento las estadísticas actuales del centro de control operativo:
      
      - Total de eventos: ${stats.totalEvents}
      - Accidentes graves: ${stats.accidentsCount}
      - Eventos fuera de SLA (Atrasos): ${stats.outOfSlaCount}
      - Tasa de cumplimiento SLA: ${stats.slaComplianceRate}%
      
      Distribución por tipo:
      - Asistencias: ${stats.eventsByType.Asistencia}
      - Incidentes: ${stats.eventsByType.Incidente}
      - Accidentes: ${stats.eventsByType.Accidente}
      
      Distribución de flota:
      - Patrullas: ${stats.eventsByMovil.patrulla}
      - Grúas livianas: ${stats.eventsByMovil['grúa liviana']}
      - Grúas pesadas: ${stats.eventsByMovil['grúa pesada']}
      
      Hotspots (Top sectores con más eventos):
      ${stats.topSectors.map(s => `- ${s.sector}: ${s.count} eventos`).join('\n')}
      
      Basado estricta y únicamente en estos datos empíricos, proporciona un análisis JSON con la siguiente estructura:
      {
        "analysis": "Un párrafo de máximo 40 palabras analizando la situación actual, destacando los puntos más críticos como el cumplimiento de SLA o la frecuencia de accidentes.",
        "preventiveRecommendations": ["Recomendación 1", "Recomendación 2", "Recomendación 3"],
        "correctiveRecommendations": ["Recomendación 1", "Recomendación 2", "Recomendación 3"]
      }
      
      Las recomendaciones deben ser extremadamente prácticas, operativas, cortas (máximo 15 palabras cada una) y directamente aplicables a la gestión de rutas y despliegue de móviles (patrullas/grúas). Devuelve ÚNICAMENTE un objeto JSON válido, sin formato markdown adicional, sin bloques de código.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const responseText = response.text;
    if (!responseText) throw new Error("No response from Gemini");

    // Remove markdown code blocks if the model accidentally included them
    const cleanJsonStr = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    const result = JSON.parse(cleanJsonStr) as AIAnalysis;
    return result;

  } catch (error) {
    console.error("Error generating AI analysis:", error);
    return {
      analysis: "Se produjo un error al generar el análisis mediante Inteligencia Artificial. Revise la consola para más detalles o verifique que su API Key sea válida y tenga los permisos necesarios.",
      preventiveRecommendations: ["Verifique la cuota de su API Key de Gemini."],
      correctiveRecommendations: ["Asegúrese de que el formato de los datos subidos sea correcto."]
    };
  }
};
