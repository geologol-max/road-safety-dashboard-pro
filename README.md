# VialGuard Pro Analytics 🚗📊

Un dashboard avanzado para la gestión de seguridad vial, análisis de tiempos de respuesta, control de flota de emergencia (patrullas, grúas) y detección de "hotspots" de accidentes o incidentes. El proyecto incluye integración con IA (Google Gemini) para generar análisis y recomendaciones predictivas/correctivas basadas en los datos consolidados.

## Características 🌟

- **Visualización Analítica**: Gráficos interactivos de estado de flota, distribución por tipología, calzada y franja horaria.
- **KPIs Críticos**: Monitoreo de cumplimiento de SLA (Niveles de Servicio), atrasos y total de accidentes.
- **Inteligencia Vial (IA)**: Análisis inteligente impulsado por Google Gemini para obtener resúmenes de situación y recomendaciones tácticas.
- **Exportación PDF**: Generación de reportes directos en PDF.
- **Carga de Datos Flexibles**: Procesamiento de archivos `.xlsx` y modo de "Datos Realistas" para demostraciones instantáneas.

## Estructura Técnica 🛠️

- **Framework**: React 19 + TypeScript
- **Herramienta de Construcción**: Vite
- **Estilos**: Tailwind CSS (vía CDN para rápido despliegue sin build de estilos extra)
- **Gráficos**: Recharts
- **IA**: `@google/genai` (SDK de Gemini)
- **Exportación PDF**: `jspdf` + `html2canvas`
- **Manejo de Excel**: `xlsx`

## Instalación y Configuración Local 💻

1. **Clonar e instalar dependencias:**
   Si acabas de clonar el repositorio o moverlo a una nueva computadora, debes instalar los paquetes de Node:
   ```bash
   npm install
   ```

2. **Configuración de Inteligencia Artificial (Opcional pero recomendado):**
   Para habilitar los análisis de IA, necesitas una clave API de Gemini.
   - Crea un archivo llamado `.env` en la raíz del proyecto.
   - Copia el contenido de `.env.example` a `.env`.
   - Reemplaza el valor con tu clave real, la cual puedes obtener gratis en [Google AI Studio](https://aistudio.google.com/app/apikey).
   ```env
   GEMINI_API_KEY=tu_clave_api_aqui
   ```
   *Nota: Si no agregas la clave, la aplicación detectará su ausencia y mostrará un mensaje amigable indicando que la IA está desactivada temporalmente, pero el resto del dashboard funcionará sin problemas.*

3. **Ejecutar en modo Desarrollo:**
   ```bash
   npm run dev
   ```
   El servidor iniciará localmente (normalmente en `http://localhost:3000`).

## Despliegue en Producción 🚀

El proyecto está preparado para ser alojado de manera gratuita y automática en **Vercel**.

1. Sube este proyecto a un repositorio en tu **GitHub**.
2. Ingresa a [Vercel](https://vercel.com/) e inicia sesión con tu cuenta de GitHub.
3. Haz clic en **"Add New..." > "Project"**.
4. Importa el repositorio de `road-safety-dashboard-pro`.
5. En la sección de configuración de despliegue ("Environment Variables"):
   - Agrega una nueva variable con el nombre `GEMINI_API_KEY` y pega tu clave API real como valor.
6. Haz clic en **Deploy**.

Vercel detectará automáticamente que es un proyecto de Vite y configurará los comandos de compilación (`npm run build`).

## Mejoras Futuras / Roadmap 🛣️

- [ ] Integrar Tailwind CSS mediante PostCSS y eliminar la dependencia del CDN para mejorar los tiempos de carga en producción.
- [ ] Conectar directamente a una base de datos o API en vivo (Backend) en lugar de depender únicamente de carga manual de Excel.
- [ ] Agregar validaciones más robustas a la estructura del archivo Excel subido.
- [ ] Añadir filtros dinámicos (por mes, por ruta, por tipo de móvil) para visualizar datos segmentados.
