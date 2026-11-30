# Auditoría del sistema háptico

Fecha: 2026-11-29. Cliente: Expo SDK 58, `expo-haptics` 58 y `Vibration` de React Native 0.88. No hay módulo nativo de Core Haptics ni de `VibrationEffect` con amplitud. Esta revisión no incluye un teléfono: ninguna figura se declara sincronizada con un motor real.

## Errores encontrados antes del cambio

1. La onda de `WavePreview` se dibujaba con un seno y un número de ciclos elegido por la forma. `buildWaveBeats` definía otra secuencia. La figura y la vibración no salían de los mismos datos.
2. Intensidad, duración y silencio estaban mezclados: subir la intensidad alargaba el zumbido y, en iOS, además disparaba `impactAsync`. La fuerza del sistema no cambia con ese número.
3. `Vibration.vibrate([0, espera], true)` y `Vibration.vibrate(5 * 60 * 1000)` mantenían el motor encendido. En iPhone cada llamada es un zumbido fijo de unos 400 ms (`AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)`), así que la repetición se sentía como pulsos. La duración pedida se ignora.
4. En Android, `Vibration.vibrate(ms)` respeta la duración, pero esta app no llama a `VibrationEffect.createOneShot` ni `createWaveform` con amplitudes. La amplitud queda en el valor por defecto del sistema.
5. `expo-haptics` solo expone impacto, notificación y selección. `impactAsync` no recibe intensidad. No es un motor continuo ni una amplitud configurable.
6. `Vibration.cancel` en iOS solo baja una bandera de JavaScript. El método nativo registra que no está implementado, así que un zumbido ya empezado no se corta.
7. El temporizador del motor (`setTimeout`) y el `requestAnimationFrame` de la figura no compartían reloj. Cambiar un control reprogramaba la vibración sin redibujar desde esos eventos.
8. Los rótulos «Intensidad 52» y «Rapidez 62» presentaban valores normalizados de 0 a 100 como si fueran medidas del teléfono o la frecuencia del motor.
9. `classifyCapability` sigue en `unknown` en nativo. No decía que la amplitud falta.
10. Permanente y recta se reproducían en bucle. Eso simula una vibración continua que este cliente no tiene.

## Arquitectura corregida

`src/domain/hapticPattern.ts` es la definición única.

Cada evento tiene `durationMs`, `silenceMs` y `level` (0–100, solo para la figura). La amplitud visual sale de `level`. El intervalo sale de `silenceMs`. La duración pedida no depende de la amplitud. No hay valores aleatorios.

`waveformPoints` dibuja mesetas y silencios a partir de esos eventos. En iOS y Android nativos el trazo lo pinta Skia (`WaveformVisualizer.native.tsx`) y la línea de lectura la mueve Reanimated durante un ciclo. En web se usa el mismo trazado con SVG, porque CanvasKit no está configurado.

El motor de `expoHaptics.ts` reproduce un solo ciclo y se detiene. No repite. No vibra cinco minutos. No apila un impacto háptico encima del zumbido. Si `level` es 0, no pide vibración. Al terminar, al pulsar Detener, al pasar la app a segundo plano o al mover un control durante la demo, el ciclo se cancela.

## Matriz de compatibilidad

| Capacidad | iOS (Expo Go / este cliente) | Android (API de RN `Vibration`) | Web |
|---|---|---|---|
| API usada | `kSystemSoundID_Vibrate`, unos 400 ms | `Vibration.vibrate(duración)` | `navigator.vibrate` |
| Amplitud configurable | No. Core Haptics no está enlazado | No. No se usa `VibrationEffect` con amplitud | No |
| Duración pedida | Ignorada | Enviada al sistema | Enviada al navegador |
| Secuencia de tiempos | Solo el silencio entre llamadas, cada una de ~400 ms | Sí, un disparo por evento | Sí, un disparo por evento |
| Vibración continua | No se ofrece | No se ofrece, aunque el API podría sostenerla | No se ofrece |
| `cancel` corta el zumbido actual | No | Sí | Sí, con `vibrate(0)` |
| Control de amplitud | Sigue visible para la figura. El texto dice que no cambia el motor | Igual | Igual |
| Control de intervalo | Cambia el silencio entre eventos, no los hercios del motor | Igual | Igual |

Referencias de plataforma: [VibrationEffect](https://developer.android.com/reference/android/os/VibrationEffect) (amplitud desde API 26, no usada aquí) y [Core Haptics](https://developer.apple.com/documentation/corehaptics) (eventos continuos y transitorios con intensidad, no disponibles en `expo-haptics`).

## Qué no queda demostrado

No hubo teléfono en esta revisión. El emulador no cuenta. No se afirma que la figura y el motor coincidan en el tiempo ni en la fuerza. No hay frecuencias recomendadas para nadie.
