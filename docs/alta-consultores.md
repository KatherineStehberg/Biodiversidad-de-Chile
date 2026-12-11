# Alta de consultores y recepción de CV

1. Ejecutar `docs/consultant-cv-storage.sql` en el proyecto Supabase de ensayo.
2. Desplegar la aplicación. Con dos usuarios de prueba, confirmar que cada uno puede adjuntar, descargar y reemplazar su CV en Perfil profesional. Comprobar que el segundo usuario y una sesión anónima no pueden acceder al archivo del primero, y que el CV no aparece en el directorio ni en su API pública.
3. Aplicar el SQL al proyecto de producción y desplegar la aplicación. Confirmar el acceso con Google y la carga del CV con una cuenta de prueba antes de enviar invitaciones.
4. Invitar por correo con el enlace del portal a `/registro`. La persona inicia sesión con Google, abre `/perfil/profesional`, selecciona **Consultor Ambiental**, completa el perfil y adjunta su CV. La carga del archivo y **Guardar Cambios** son acciones independientes.
5. Revisar el expediente desde Supabase con una cuenta administrativa autorizada. El archivo está en Storage → `consultant-cvs` → `<id del usuario>/cv`. El perfil se revisa según el flujo de moderación del directorio.

Los CV previos en `documentos` y los enlaces externos guardados en `cv_url` siguen su flujo histórico. Revisarlos por separado antes de cambiar su visibilidad o eliminarlos.
