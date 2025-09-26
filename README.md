# Genograma Pro - MVP

Un editor web de genogramas inspirado en la convención clínica para uso profesional. 100% client-side.

## Características

- **Personas**: Representación con género (varón ☐ / mujer ○), nombre, fechas de nacimiento/defunción, y paciente identificado
- **Parejas**: Matrimonio, separación/divorcio, convivencia/unión libre con etiquetas (M/aaaa, S/aaaa, D/aaaa, C/aaaa, U/aaaa)
- **Descendencia**: Líneas padre-madre → hijos (izquierda→derecha por edad)
- **Relaciones emocionales**: Cercanía, distancia, conflicto
- **Drag & Drop**: Arrastra personas en el lienzo SVG para reorganizar
- **Persistencia**: Guardar/Cargar como JSON
- **Exportación**: Exportar como SVG/PNG para descarga local
- **Ejemplo precargado**: Familia José-Marta para empezar rápidamente

## Instalación y Uso

### Requisitos previos
- Node.js (versión 16 o superior)
- npm

### Instalación
```bash
# Clonar o descargar el proyecto
cd genograma-app

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev
```

### Construcción para producción
```bash
npm run build
```

## Cómo usar la aplicación

### Flujo sugerido:
1. **Agregar personas**: Usa la herramienta "Agregar persona" o haz clic en el lienzo
2. **Posicionar**: Arrastra las personas para acomodar el diagrama
3. **Crear parejas**: Selecciona "Unir pareja" y haz clic en dos personas
4. **Etiquetar relaciones**: Edita las etiquetas de parejas (ej: M/1990, S/2005)
5. **Asignar descendencia**: Selecciona al hijo, luego "Asignar hijo" y clic en la pareja
6. **Relaciones emocionales**: Usa "Relación emocional" para conectar personas
7. **Guardar trabajo**: Exporta como JSON para guardar o SVG/PNG para compartir

### Herramientas disponibles:
- **Seleccionar**: Modo por defecto para editar personas
- **Agregar persona**: Clic en el lienzo para crear nueva persona
- **Unir pareja**: Conecta dos personas como pareja
- **Asignar hijo**: Establece relación padre-madre-hijo
- **Relación emocional**: Crea vínculos emocionales entre personas

### Convención de símbolos:
- **☐** Varón / **○** Mujer
- **Doble borde**: Paciente identificado
- **Línea horizontal**: Pareja (M/aaaa para matrimonio)
- **Línea punteada**: Separación, divorcio, convivencia
- **Líneas de descendencia**: Desde pareja hacia hijos
- **Colores de relaciones**:
  - Verde: Cercanía
  - Azul: Distancia  
  - Rojo: Conflicto

## Tecnologías utilizadas

- **React 18**: Framework principal
- **Vite**: Herramienta de construcción y desarrollo
- **Tailwind CSS**: Framework de estilos
- **SVG**: Renderizado de diagramas
- **Canvas API**: Exportación a PNG

## Estructura del proyecto

```
genograma-app/
├── src/
│   ├── App.jsx          # Componente principal con toda la lógica
│   ├── index.css        # Estilos base con Tailwind
│   └── main.jsx         # Punto de entrada
├── public/              # Archivos estáticos
├── package.json         # Dependencias y scripts
└── README.md           # Este archivo
```

## Notas importantes

- **Privacidad**: Toda la información se procesa localmente en el navegador
- **Sin servidor**: No se envían datos a ningún servidor externo
- **Compatibilidad**: Funciona en navegadores modernos con soporte SVG
- **Uso clínico**: Validar símbolos y convenciones según cada equipo profesional

## Desarrollo

El proyecto está estructurado como un MVP (Producto Mínimo Viable) educativo y clínico-didáctico. Para contribuir o personalizar:

1. Modifica `src/App.jsx` para cambiar funcionalidades
2. Ajusta estilos en `src/index.css` o usando clases de Tailwind
3. Personaliza símbolos y convenciones según necesidades locales

## Licencia

Proyecto educativo y de uso libre para fines clínicos y académicos.

## React Compiler

The React Compiler is not enabled on this template. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
