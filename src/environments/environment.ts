export const environment = {
  production: false,
  // La clave de Google Maps JS siempre es visible en el cliente. Protégela
  // restringiéndola por "HTTP referrer" y cuota de facturación en Google Cloud.
  googleMapsApiKey: 'AIzaSyCACDsIgtxmerPyf9TGn-pP5NkMdTt_RjY',
  // Claves opcionales de servicios de IA/traducción. Si quedan vacías, la app
  // degrada de forma segura (chatbot con base local, interfaz solo en español).
  geminiApiKey: '',
  googleTranslateApiKey: 'AIzaSyAKorkZCgjxtaznl6lMLAfrnJ8ayTdl3R0',
  // Configuración de Firebase (Auth + Firestore). Pega aquí los valores de
  // tu proyecto: consola Firebase → Configuración del proyecto → Tus apps → SDK.
  // Mientras los placeholders sigan aquí, la app funciona en modo local (sin
  // login real y con reseñas guardadas solo en el navegador).
  firebase: {
    apiKey: 'AIzaSyAdeCwdKy57NmKXgUoohCdmK5RsEUcjS6Q',
    authDomain: 'galapago-4ee11.firebaseapp.com',
    projectId: 'galapago-4ee11',
    storageBucket: 'galapago-4ee11.firebasestorage.app',
    messagingSenderId: '307728903963',
    appId: '1:307728903963:web:69be3be383fc3401c3adbe'
  }
};
