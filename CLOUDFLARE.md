# Conectar el torneo a Cloudflare D1

El proyecto ya usa una API de Cloudflare Pages Functions. `admin.html` guarda el torneo en D1, y `publica.html` consulta esa misma base cada 1,5 segundos. El navegador ya no es la fuente de verdad. Cloudflare resuelve las Functions por archivos dentro de `functions/` y permite enlazar D1 desde los bindings de Pages ([rutas](https://developers.cloudflare.com/pages/functions/routing/), [bindings](https://developers.cloudflare.com/pages/functions/bindings/)).

## Preparar el proyecto de Cloudflare

1. En Cloudflare, abre **Workers & Pages** y crea una base de datos D1, por ejemplo `torneo-domino`.
2. Abre la consola SQL de esa base y ejecuta el contenido de [`migrations/0001_create_tournament_state.sql`](migrations/0001_create_tournament_state.sql).
3. Abre el proyecto Pages vinculado a este repositorio y ve a **Settings → Bindings → Add → D1 database**. Usa `DB` como nombre de variable y selecciona `torneo-domino`.
4. En **Settings → Variables and Secrets**, agrega estos secretos al entorno **Production**:
   - `ADMIN_PASSWORD`: la contraseña que se usará para acceder al panel. Para seguir usando `Champu`, escribe exactamente `Champu` como valor secreto aquí; ya no está escrita dentro del HTML.
   - `SESSION_SECRET`: una clave aleatoria larga para firmar la sesión. Puedes generar una con `node -p "require('node:crypto').randomBytes(32).toString('base64url')"` y pegar el resultado como secreto.
5. Guarda los cambios y vuelve a desplegar el proyecto. Pages Functions necesita que el directorio `functions/` esté en la raíz del proyecto. El archivo [`_routes.json`](_routes.json) limita las funciones a `/api/*`.

Al primer acceso, la API crea un torneo central con las 32 parejas `Pareja01`–`Pareja32` y sus 31 partidas. Si encuentra datos antiguos guardados en el navegador, Admin ofrece importarlos. Acepta esa opción solo en el dispositivo que tenga la copia que quieres conservar; al completar la importación, se copia a D1 y se borra esa copia local antigua.

## Verificación manual después del despliegue

- Abre `/api/auth`: debe responder JSON con `authenticated: false`.
- Abre `/api/torneo`: debe responder las 32 parejas y las 31 partidas.
- Inicia sesión en Admin, cambia un nombre y abre la pantalla pública desde otro dispositivo. El cambio debe aparecer automáticamente.

Si `/api/torneo` responde `database_not_configured`, falta el binding `DB`. Si `/api/auth` responde `auth_not_configured`, faltan los secretos indicados arriba.
