## Tareas
Fase 1 — Preparación
T1.1 Crear el proyecto en el servicio gestionado (Firebase o Supabase).

T1.2 Configurar contraseña para la cuenta de administrador.

T1.3 Definir el esquema del documento torneo en la base de datos.

T1.4 Redactar y aplicar las reglas de seguridad (lectura pública, escritura solo admin).

T1.5 Inicializar el proyecto frontend (Vite + React + Tailwind) y configurar el despliegue en hosting estático.

Fase 2 — Autenticación y estructura
T2.1 Implementar la ruta /admin con guard de sesión y redirección al login.

T2.2 Implementar el formulario de login y el cierre de sesión.

T2.3 Implementar la ruta /publica como vista de solo lectura.

T2.4 Configurar el enrutador y el layout base de ambas pantallas.

Fase 3 — Configuración del torneo
T3.1 Implementar el alta de las 32 parejas con validación de cantidad.

T3.2 Implementar la generación automática de las 31 partidas y sus relaciones de avance (siguientePartidaId, slotSiguiente).

T3.3 Implementar el botón “Publicar torneo” con cambio de estado y flag publicado.

Fase 4 — Gestión de partidas
T4.1 Implementar la vista de partidas agrupadas por ronda en /admin.

T4.2 Implementar el registro de marcador y ganador con validación de ambas parejas presentes.

T4.3 Implementar el avance automático del ganador a la siguiente partida.

T4.4 Implementar la reversión de una partida jugada con recálculo de rondas posteriores.

T4.5 Implementar la detección de finalización y asignación de campeón y subcampeón.

Fase 5 — Visualización pública
T5.1 Implementar el renderizado del bracket en /publica.

T5.2 Implementar la pantalla de espera cuando publicado es false.

T5.3 Implementar la suscripción en tiempo real al documento del torneo.

T5.4 Implementar la visualización de campeón y subcampeón al finalizar.

Fase 6 — Respaldo y pruebas

T6.1 Probar el flujo completo con 32 parejas simuladas de principio a fin.

T6.2 Verificar que /publica no permite ninguna escritura ni expone controles de edición.

T6.3 Verificar los tiempos de actualización en tiempo real (< 2 s).

T6.4 Documentar el manual breve de operación para la noche del torneo.

Fase 7 — Despliegue y operación
T7.1 Desplegar el frontend en el hosting elegido.

T7.2 Verificar login, reglas de seguridad y realtime en producción.

T7.3 Ejecutar una prueba general con dos dispositivos reales (admin y pantalla pública).

T7.4 Preparar el plan de contingencia (respaldo JSON, anotación manual de respaldo).