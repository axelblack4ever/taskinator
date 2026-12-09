# Taskinator: acceso de la beta cerrada

## Código y límites
- No hay formulario de alta pública. Antes de abrir a personas externas, comprobar también en Supabase que el alta libre está desactivada; ocultar el botón no es un control de servidor.
- La invitación y la recuperación verifican un enlace de un solo uso, en un cliente temporal que no persiste credenciales ni inicia sesión en la app. Tras guardar la contraseña, se pide entrar expresamente con ella. Los flujos requieren plantillas de correo compatibles; no funcionan con enlaces antiguos con fragmentos de sesión.
- La app espera la restauración de Auth antes de resolver rutas protegidas. Se reinicia el contexto de la aplicación al cerrar sesión o cambiar de identidad para no conservar cachés del usuario anterior. El cierre solicitado por el usuario es local a la sesión.
- No se cambia el proveedor de correo ni la protección de Vercel desde el código.

## Configuración de Supabase antes de probar correos
En la instancia de prueba, configurar Site URL con el dominio estable de esa beta (sin barra final) y autorizar explícitamente el destino `/reset-password` de esa misma URL. No usar comodines globales de previsualizaciones para este flujo. Comprobar que cargar directamente ambas rutas funciona en Vercel.

Con plantillas de Auth en HTML, usar enlaces directos a la aplicación. Mantener el token en el fragmento (no en el query string) y evitar redirecciones de seguimiento:

- **Invite user**: `<a href="{{ .SiteURL }}/activate-account#token_hash={{ .TokenHash }}">Activar mi cuenta</a>`
- **Reset password**: `<a href="{{ .RedirectTo }}#token_hash={{ .TokenHash }}">Crear una nueva contraseña</a>`

Comprobar remitente, restricciones de envío, contraseña mínima y pruebas con buzones aprobados. Para destinatarios externos, el proveedor integrado no sustituye al SMTP transaccional configurado. No mostrar ni pegar tokens de enlace ni contraseñas en logs o chats.

## Prueba de aceptación (solo en entorno de prueba)
1. Acceder con una cuenta autorizada; cargar un enlace directo estando fuera de sesión, entrar y comprobar el retorno. Recargar y cambiar de pestaña. Cerrar sesión y comprobar que la lista anterior no queda visible.
2. Enviar recuperación solo a un buzón de prueba autorizado. Abrir en una sesión limpia, comprobar que el formulario aparece solo tras validar, rechazar claves distintas, guardar, entrar con la nueva contraseña y comprobar que el enlace usado/caducado ya no sirve.
3. Probar invitación solo a un buzón autorizado. Confirmar creación de contraseña e inicio en una sesión nueva; comprobar que no existe alta pública en Supabase.
4. A y B con sesiones independientes crean cada uno una tarea desechable. Ambos ven su tarea y no la ajena, ni en listas ni en las vistas de detalle/Hoy. Verificar que se rechazan cambios a tareas de otra cuenta mediante pruebas de autorización sobre fixtures, no sobre datos reales. Cambiar de cuenta en el mismo navegador y confirmar que no quedan datos de A en la interfaz de B. Eliminar únicamente las tareas desechables.
5. Registrar resultado por separado: tests locales, interacción en preview y comprobación con cuentas reales. No promover sin confirmar las comprobaciones necesarias.

Documentación: [Supabase: plantillas](https://supabase.com/docs/guides/auth/auth-email-templates), [verifyOtp](https://supabase.com/docs/reference/javascript/auth-verifyotp), [SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

## Prueba de reglas en PostgreSQL desechable
Ejecutar, en ese orden, `supabase/tests/bootstrap-aislamiento-local.sql`, las dos
migraciones y `supabase/tests/aislamiento.sql`. Revisar que no queda ninguna fila
de prueba en `tasks`. Esto valida permisos de lectura y escritura por identidad
simulada en PostgreSQL, no sustituye la prueba con dos sesiones Auth reales.
