# 03 — Arquitectura técnica

## Stack
React Native + Expo + TypeScript + Expo Router. Zustand para estado efímero, SQLite para presets y preferencias, SecureStore solo para secretos si existen, LocalAuthentication para autenticación local, SVG/Reanimated para visualización. Sin backend. Kotlin y Swift son extensiones posibles para diagnóstico de capacidades si las APIs existentes no bastan, no requisitos iniciales.

## Estructura objetivo
```text
app/                       # rutas Expo Router
  (tabs)/                  # home, library, favorites, settings
  editor/                  # editor visual
  onboarding/
src/
  components/ui/
  features/{preview,patterns,settings,privacy}/
  domain/                  # tipos, validación, reglas puras
  adapters/                # almacenamiento y feedback de UI
  stores/
  theme/
  i18n/
modules/                   # solo si se aprueba módulo nativo
tests/
docs/
.cursor/rules/
```
Dependencias: pantallas -> casos de uso -> interfaces de dominio -> adaptadores. Evitar imports del hardware en pantallas. Sin acceso a red por defecto.

## Contratos de dominio (propuesta)
```ts
export type Capability = 'supported' | 'unsupported' | 'unknown';
export type PreviewState = 'idle' | 'previewing' | 'stopped' | 'error';
export interface VisualPreset {
  id: string;
  name: string;
  shape: 'wave' | 'pulse' | 'rhythm';
  visualIntensity: number; // 0..100, solo representación gráfica
  favorite: boolean;
  updatedAt: string;
}
export interface UiFeedback {
  capability(): Promise<Capability>;
  tap(): Promise<void>; // feedback estándar breve, no patrón continuo
}
```
Valida entradas con Zod. Limita nombres a 60 caracteres; usa UUID; fecha ISO; controla valores inválidos sin fallar la pantalla. Mocks devuelven estados explícitos y no activan hardware. El estado de previsualización gráfica vuelve a idle al salir de pantalla o al pasar a segundo plano.

## Persistencia
SQLite: tabla presets (id PK, name, shape, visual_intensity CHECK 0..100, favorite, updated_at); tabla settings (key PK, value); migraciones versionadas en transacción. Consultas parametrizadas. Sin historial de sesiones ni datos íntimos. Borrado local elimina presets y preferencias; confirmar y probar reinicio. No almacenar biometría; delegar al OS.

## Integración nativa opcional
Antes de escribir Kotlin/Swift, comprobar si Expo Haptics satisface la demo estándar. Si se requiere diagnóstico de hardware, usar Expo Modules API local y limitar contrato a consulta de capacidades; consultar documentación oficial de Android Vibrator y Apple Core Haptics. Registrar soporte desconocido si no es determinable. Recompilar ambas plataformas tras cualquier cambio nativo. No diseñar un motor continuo ni asumir igualdad física entre dispositivos.

## Errores
Normalizar a UNSUPPORTED, INTERRUPTED, STORAGE_ERROR, UNKNOWN. Mensaje localizable, sin stack traces en producción. Fallo físico no debe bloquear UI; fallback visual. No reintentar automáticamente efectos físicos.

## Patrones hápticos

La demo breve usa `src/domain/hapticPattern.ts`: los mismos eventos alimentan la figura y el ciclo que se pide al sistema. La amplitud del control es un valor normalizado de la figura. Este cliente no gradúa la fuerza del motor. El detalle, la matriz iOS/Android/web y los errores previos están en `docs/haptic-audit.md`.
