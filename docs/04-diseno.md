# 04 — Diseño y UX

Marca provisional: sensitive. Eslogan propuesto: Your moment. Your rhythm. Confirmar identidad y nombre antes de publicación.

| Token | Valor inicial |
|---|---|
| background | #100C16 |
| surface | #21182D |
| primary | #A855F7 |
| accent | #EC4899 |
| text | #F5EAF7 |
| muted | #B6A3C9 |
| radius | 12 / 20 / 28 |
| spacing | 4 / 8 / 12 / 16 / 24 / 32 |

Tipografía Manrope o sistema; comprobar licencias. No utilizar color como única señal. Verificar contraste WCAG AA, tamaños dinámicos, lectores de pantalla y objetivos táctiles (44 pt iOS, 48 dp Android como referencia). Reducir movimiento conforme a preferencias del sistema.

## Pantallas
- Onboarding: propósito, límites, privacidad, opción de feedback de UI desactivable.
- Inicio: estado de compatibilidad, visualizador, acceso a biblioteca, acción de demo breve y control de detener previsualización visual.
- Biblioteca: tarjetas de formas, búsqueda local, detalle y favoritos; mostrar estado vacío.
- Editor: nombre, forma, intensidad exclusivamente visual, guardar/cancelar; validar cambios sin guardar.
- Favoritos: lista, quitar favorito, navegación a detalle.
- Ajustes: idioma, movimiento, feedback, bloqueo opcional, eliminar datos y acerca de.

## Componentes
Screen, AppText, Button, IconButton, PresetCard, WavePreview, CapabilityBadge, EmptyState, ErrorState, ConfirmDialog. Centralizar tokens, no colores dispersos. Animaciones decorativas desacopladas de hardware; pausa cuando la pantalla no está visible.

## Estados obligatorios
Loading, empty, error, success, unsupported, offline. Probar pantallas a tamaños pequeños y grandes. Traducciones sin cadenas concatenadas, con fallback definido.
