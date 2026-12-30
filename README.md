# Inventario en tiempo real

## Configurar Firebase (console.firebase.google.com)
1. Crea un proyecto y agrega una app web.
2. Authentication: activa "Correo electrónico/contraseña" y crea los 2 usuarios.
3. Firestore Database: crea la base en modo producción.
4. En `firestore.rules`, cambia `UID_USUARIO_1` y `UID_USUARIO_2` por los UID reales, pega el archivo en la pestaña Reglas y publícalo.
5. Copia `.env.example` a `.env` y llena los datos de tu app web.

## Ejecutar
    npm install
    npm run dev

## Publicar (para usarla desde los dos dispositivos)
    npm run build
    npx firebase-tools login
    npx firebase-tools deploy --project TU_PROJECT_ID
