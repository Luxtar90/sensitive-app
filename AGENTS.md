# Instrucciones permanentes para agentes

- Lee README, los documentos de la fase y STATUS antes de editar. El alcance aprobado es el de 01-producto.md; no amplíes funcionalidades sin decisión humana.
- Trabaja en Windows/PowerShell; no supongas Xcode local. Android local o EAS, iOS EAS remoto. No uses Expo Go para validar módulos personalizados.
- Usa TypeScript estricto, Expo Router, dependencias compatibles con el SDK seleccionado mediante `npx expo install`; registra versiones reales y conserva lockfile. No inventes resultados de comandos.
- Separa UI, dominio y adaptadores. La UI nunca invoca directamente hardware. El adaptador simulado no debe presentarse como hardware real.
- Los efectos físicos se limitan a demostraciones breves de interfaz; sin reproducción continua, automatización en segundo plano, optimización de estimulación íntima ni recomendación de contacto corporal. No ocultes el propósito a revisores.
- Por defecto offline, sin cuentas, telemetría ni datos sensibles. No registres preferencias privadas ni secretos. No solicites credenciales en chat.
- Antes de cambios: plan, archivos afectados, riesgos y pruebas. Después: lint, tipos, pruebas, diff y actualización de STATUS con resultados reales y pendientes.
- No ejecutes publicaciones, compras, borrados de datos, rotación de credenciales ni builds de pago sin autorización. No modifiques archivos ajenos a la tarea. No hagas push automático.
- Un agente por rama y tarea. Si hay conflictos, el coordinador integra después de revisión. No declares pruebas físicas aprobadas sin evidencia humana.
