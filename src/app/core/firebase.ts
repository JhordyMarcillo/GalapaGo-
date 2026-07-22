import { FirebaseApp, initializeApp } from 'firebase/app';
import { environment } from '../../environments/environment';

/**
 * Indica si Firebase tiene una configuración real (no los placeholders).
 * Permite que la app arranque en modo local mientras no se configure el backend.
 */
export const firebaseHabilitado: boolean =
  !!environment.firebase?.apiKey &&
  !environment.firebase.apiKey.startsWith('TU_') &&
  !!environment.firebase.projectId &&
  !environment.firebase.projectId.startsWith('TU_');

/** Instancia única de Firebase (solo se crea si hay configuración válida). */
export const firebaseApp: FirebaseApp | null = firebaseHabilitado
  ? initializeApp(environment.firebase)
  : null;
