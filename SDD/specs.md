## Especificaciones
Quiero que haya una pagina principal a pantalla completa que no tenga barras laterales ni nada, que sea solo las llaves del torneo, y que mediante otra computadora pueda cambiar el nombre de cada pareja que va pasando de ronda, cada pareja tiene un nombre unico, no el nombre de ambas personas, la pagina se llamara torneo de dominó, es importante que todo sea en español, la pagina a la que accedera cualquiera es la de las llaves del torneo, quiero que pongas modo claro y modo oscuro.

Especificaciones funcionales
SF-01. Rutas separadas. La aplicación debe exponer dos rutas independientes: /publica (solo lectura) y /admin (protegida).

SF-02. Autenticación del administrador. El acceso a /admin requiere contraseña. Sin sesión activa, redirige al login.

SF-03. Configuración del torneo. El administrador debe poder dar de alta las 32 parejas y generar automáticamente las llaves de la ronda 1, o asignarlas manualmente.

SF-05. Generación de llaves. El sistema debe generar 31 partidas: 16 (ronda 1), 8 (ronda 2), 4 (ronda 3), 2 (ronda 4) y 1 (final), con la relación de avance entre partidas configurada.

SF-06. Registro de resultados. El administrador debe poder registrar el marcador y el ganador de cada partida. Al confirmar, la partida pasa a estado jugada y el ganador se coloca automáticamente en la partida siguiente, en el slot correspondiente.

SF-07. Validación de partidas. No se puede registrar un ganador si la partida no tiene ambas parejas asignadas.

SF-08. Corrección de resultados. El administrador debe poder revertir una partida ya jugada, recalculando las rondas siguientes.

SF-09. Finalización. Al completarse la final, el sistema asigna campeón y subcampeón, y cambia el estado del torneo a finalizado.

SF-10. Publicación. El administrador controla cuándo el torneo se hace visible al público mediante un flag publicado. Mientras sea false, /publica muestra una pantalla de espera.

SF-11. Visualización pública. /publica renderiza las llaves en modo lectura con nombres de parejas, marcadores y ganadores. No expone ningún control de edición.

SF-12. Sincronización en tiempo real. La pantalla pública consulta el estado central cada 1,5 segundos y se re-renderiza automáticamente sin recargar la página.

SF-14. Cierre de sesión. El administrador debe poder cerrar sesión manualmente.

Especificaciones técnicas
ST-01. Arquitectura sin servidor propio. Frontend estático en Cloudflare Pages, Pages Functions para la API y Cloudflare D1 para el estado compartido.

ST-02. Modelo de datos. Un único documento raíz torneo que contiene parejas, partidas, estado, campeón y metadatos.

ST-03. Reglas de seguridad. Lectura pública del torneo; escritura restringida a sesiones de administrador firmadas y validadas por Pages Functions.

ST-04. Tiempo de actualización. Los cambios deben reflejarse en /publica en menos de 2 segundos.

ST-05. Compatibilidad. Navegadores modernos en desktop y móvil.

ST-06. Despliegue. Cloudflare Pages conectado al repositorio de GitHub.

ST-07. Stack. HTML estático con Tailwind CSS, Cloudflare Pages Functions y D1.

ST-08. Sin dependencia de localStorage para el estado del torneo: D1 es la fuente de verdad compartida. localStorage solo guarda preferencias visuales y facilita la importación inicial de datos antiguos.

ST-09. Sin registro público de usuarios. La contraseña del administrador se guarda como secreto del proyecto Cloudflare.

Especificaciones no funcionales
SNF-01. Usabilidad. Registrar un resultado debe tomar menos de 15 segundos.

SNF-02. Robustez. El sistema debe permitir recuperar el estado desde un JSON exportado.

SNF-03. Seguridad. La pantalla pública no recibe credenciales ni puede escribir.

SNF-04. Mantenibilidad. Código organizado por módulos (auth, configuración, partidas, visualización, respaldo).
