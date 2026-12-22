# Christmas Owls: La rebelión de los Grinch

Juego 2D de lanzamiento y destrucción, inspirado en la mecánica de resortera, con búhos navideños y profesores gruñones. Funciona en el navegador, en Android, iPhone, Windows y Linux.

## Requisitos

- Node.js 18 o superior
- npm

## Instalación

```bash
npm install
```

Los sprites de los búhos ya están recortados en `public/assets/owls`. Si necesitas regenerarlos:

```bash
npm run assets
```

## Ejecutar en local

```bash
npm run dev
```

Abre la URL que muestre Vite, normalmente `http://localhost:5173`.

## Compilar

```bash
npm run build
```

La versión publicable queda en `dist/`.

## Vista previa de producción

```bash
npm run preview
```

## Publicar gratis

### Cloudflare Pages

1. Sube el repositorio.
2. Framework: Vite.
3. Comando de build: `npm run build`.
4. Directorio de salida: `dist`.
5. El archivo `public/_redirects` se copia al build.

### GitHub Pages

El proyecto usa rutas relativas (`base: './'`), así que funciona en un subdirectorio.

```bash
npm run build
```

Publica el contenido de `dist/` en la rama `gh-pages` o en la carpeta configurada de Pages.

## Controles

- Ratón o dedo: arrastra el búho en la resortera y suelta para lanzar.
- Toca o haz clic en vuelo para activar la habilidad.
- Pausa, reinicio y salida están en la barra superior.

## Habilidades

- Bufanda roja: impacto pesado.
- Gorro azul: congela bloques cercanos.
- Duende verde: se divide en tres.
- Reno: impulso extra en vuelo.

## Inteligencia artificial local

No hay APIs de pago ni modelos de lenguaje.

- **Generación procedural:** reglas de construcción (torres, pirámides, muros) con semilla reproducible.
- **Dificultad adaptativa:** medias móviles de victorias y precisión.
- **Asistente de puntería:** búsqueda en rejilla de ángulos y fuerzas, más simulación de trayectorias.
- **Validación de niveles:** simulación de asentamiento y búsqueda de disparos alcanzables.

## Instalar en el celular

El flyer con los pasos está en [`instalar.html`](https://bbustamante-santana.github.io/christmas_owls_game/instalar.html) y la imagen para compartir en `public/flyer-instalar.png`.

Juego: https://bbustamante-santana.github.io/christmas_owls_game/

### iPhone y iPad

1. Abre Safari y entra al enlace del juego.
2. Toca Compartir (cuadrado con flecha hacia arriba).
3. Elige **Añadir a pantalla de inicio** y confirma **Añadir**.
4. Abre el ícono de Xmas Owls y gira el celular de lado.

### Android

1. Abre Chrome y entra al enlace del juego.
2. Toca el menú de tres puntos.
3. Elige **Instalar aplicación** o **Añadir a pantalla principal**.
4. También puedes usar el botón **Instalar juego** si aparece en la página.
5. Abre el ícono y gira el celular de lado.

La primera carga necesita internet. Después el juego puede funcionar sin conexión.

## PWA y guardado

- Manifest, iconos 192/512, modo standalone e instalación desde el navegador.
- Service worker con caché para jugar sin conexión después de la primera carga.
- Progreso, ajustes y estadísticas en `localStorage`.

## Estructura

- `src/scenes`: pantallas del juego
- `src/physics`: materiales y trayectorias
- `src/levels`: campaña, generación y validación
- `src/ai`: dificultad, puntería y semillas
- `src/persistence`: guardado local
- `src/audio`: música y efectos sintetizados
- `src/art`: fondos y texturas
