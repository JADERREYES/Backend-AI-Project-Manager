import OpenAI from 'openai';

export class AIService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  async analyzeProject(projectStats, projectName) {
    const prompt = this.buildPrompt(projectStats, projectName);
    
    try {
      const completion = await this.openai.chat.completions.create({
        model: "gpt-4-turbo-preview",
        messages: [
          {
            role: "system",
            content: "Eres un experto arquitecto de software especializado en análisis de código y documentación técnica. Genera informes detallados, estructurados y profesionales."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 4000
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error('Failed to generate AI analysis');
    }
  }

  buildPrompt(stats, projectName) {
    const importantFiles = Object.entries(stats.fileContents)
      .map(([file, content]) => `### ${file}\n\`\`\`\n${content.substring(0, 2000)}\n\`\`\``)
      .join('\n\n');

    return `
# Análisis Técnico del Proyecto: ${projectName}

## Estructura del Proyecto
- Total de archivos: ${stats.totalFiles}
- Frameworks detectados: ${stats.frameworks.join(', ') || 'No específico'}
- Líneas de código aproximadas: ${stats.linesOfCode}
- Extensiones encontradas: ${JSON.stringify(stats.extensions, null, 2)}

## Archivos Importantes
${importantFiles || 'No se encontraron archivos de configuración importantes'}

## Tareas a Realizar

1. **Análisis de arquitectura**:
   - Identifica el patrón de arquitectura (MVC, Clean Architecture, etc.)
   - Evalúa la estructura de carpetas y organización del código
   - Identifica posibles problemas de arquitectura

2. **Diagrama de componentes** (usando sintaxis Mermaid):
   \`\`\`mermaid
   graph TD
       A[Componente Principal] --> B[Subcomponente]
       B --> C[Base de Datos/API]
   \`\`\`
   Crea un diagrama específico para este proyecto

3. **Flujo de datos principal** (diagrama Mermaid):
   \`\`\`mermaid
   sequenceDiagram
       Usuario->>Frontend: Interacción
       Frontend->>Backend: Request
       Backend->>Database: Query
   \`\`\`

4. **Análisis de dependencias**:
   - Lista las principales dependencias y su propósito
   - Identifica dependencias obsoletas o problemáticas
   - Sugiere mejoras en la gestión de dependencias

5. **Mejoras recomendadas**:
   - Rendimiento
   - Seguridad
   - Mantenibilidad
   - Escalabilidad

6. **Documentación generada automáticamente**:
   - Resumen ejecutivo del proyecto
   - Guía de inicio rápido
   - Estructura de API (si aplica)

Genera un informe profesional, detallado y accionable. Incluye al menos 2 diagramas Mermaid relevantes para este proyecto específico.
`;
  }
}