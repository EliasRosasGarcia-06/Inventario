# Inventario en tiempo real

## Configurar Firebase (console.firebase.google.com)
1. Crea un proyecto y agrega una app web.
2. Authentication: activa "Correo electrónico/contraseña" y crea los 2 usuarios.
3. Firestore Database: crea la base en modo producción.
4. En `firestore.rules`, cambia `UID_USUARIO_1` y `UID_USUARIO_2` por los UID reales, pega el archivo en la pestaña Reglas y publícalo.
5. Crea un archivo `.env` con los datos de tu app web: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID` y `VITE_FIREBASE_APP_ID`. No lo subas al repositorio.

## Ejecutar
    npm install
    npm run dev

## Publicar (para usarla desde los dos dispositivos)
    npm run build
    npx firebase-tools login
    npx firebase-tools deploy --project TU_PROJECT_ID
