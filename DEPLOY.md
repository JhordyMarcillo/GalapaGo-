# Despliegue de GalapaGo! (Firebase Hosting + Auth + Firestore)

La app ya está preparada para producción. Sigue estos pasos **una sola vez** para
conectar tu backend de Firebase y desplegar. Los comandos se ejecutan con tu cuenta.

## 1. Crear el proyecto en Firebase
1. Entra a https://console.firebase.google.com y crea un proyecto (ej. `galapago-app`).
2. **Authentication** → *Comenzar* → pestaña *Sign-in method* → habilita **Correo electrónico/contraseña**.
3. **Firestore Database** → *Crear base de datos* → modo *Producción* → elige región (ej. `us-central1` o `southamerica-east1`).

## 2. Registrar la app web y copiar la config
1. En *Configuración del proyecto* (⚙️) → *Tus apps* → icono **web** `</>` → registra la app.
2. Copia el objeto `firebaseConfig` y pégalo en `src/environments/environment.ts`,
   reemplazando el bloque `firebase: { ... }` (los valores `TU_...`).

> Mientras haya placeholders `TU_...`, la app funciona en **modo local** (sin login
> real y con reseñas solo en el navegador). Al pegar la config real, se activa
> automáticamente el login por email y las reseñas compartidas en la nube.

## 3. Instalar herramientas y conectar el proyecto
```bash
npm install -g firebase-tools
firebase login
firebase use --add
```
En `firebase use --add`, elige tu proyecto y ponle el alias `default`
(actualiza `.firebaserc`).

## 4. Publicar reglas de seguridad de Firestore
```bash
firebase deploy --only firestore:rules
```
Las reglas (`firestore.rules`) permiten **leer** reseñas a cualquiera, pero **crear**
solo a usuarios autenticados, y bloquean editar/borrar.

## 5. Compilar y desplegar
```bash
npm run build
firebase deploy
```
Al terminar, la consola muestra la **Hosting URL** (ej. `https://galapago-app.web.app`).

## 6. (Importante) Seguridad de las claves
Las claves en `environment.ts` son visibles en el cliente (inevitable en frontend).
Protégelas en **Google Cloud Console → APIs y servicios → Credenciales**:
- **Google Maps / Translate:** restringe por *referrer HTTP* a tu dominio
  (`https://TU_PROYECTO.web.app/*`) + `http://localhost:*`, y activa cuotas de facturación.
- La **API key de Firebase** no es un secreto; su seguridad depende de las reglas de
  Firestore y de la configuración de Authentication (dominios autorizados).
- En *Authentication → Settings → Authorized domains*, agrega tu dominio de Hosting.

## Comandos útiles
- Solo hosting: `firebase deploy --only hosting`
- Ver en local como producción: `firebase emulators:start` (opcional)
