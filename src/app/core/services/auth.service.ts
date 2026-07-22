import { Injectable, signal } from '@angular/core';
import {
  Auth,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  User
} from 'firebase/auth';
import { firebaseApp, firebaseHabilitado } from '../firebase';

@Injectable({ providedIn: 'root' })
export class AuthService {
  /** ¿Hay backend de autenticación configurado? */
  readonly habilitado = firebaseHabilitado;

  /** Usuario actual como signal (reactivo y compatible con zoneless). */
  readonly usuario = signal<User | null>(null);
  /** True cuando ya se resolvió el estado inicial de sesión. */
  readonly listo = signal<boolean>(!firebaseHabilitado);

  private auth: Auth | null = null;

  constructor() {
    if (firebaseApp) {
      this.auth = getAuth(firebaseApp);
      onAuthStateChanged(this.auth, user => {
        this.usuario.set(user);
        this.listo.set(true);
      });
    }
  }

  get estaAutenticado(): boolean {
    return !!this.usuario();
  }

  /** Nombre visible del usuario (displayName o parte local del email). */
  get nombreUsuario(): string {
    const u = this.usuario();
    if (!u) return '';
    return u.displayName?.trim() || u.email?.split('@')[0] || 'Visitante';
  }

  async registrar(email: string, password: string, nombre?: string): Promise<void> {
    const auth = this.requerirAuth();
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const displayName = nombre?.trim();
    if (displayName) {
      await updateProfile(cred.user, { displayName });
      this.usuario.set(auth.currentUser);
    }
  }

  async iniciarSesion(email: string, password: string): Promise<void> {
    const auth = this.requerirAuth();
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }

  async cerrarSesion(): Promise<void> {
    if (this.auth) {
      await signOut(this.auth);
    }
  }

  private requerirAuth(): Auth {
    if (!this.auth) {
      throw new Error('La autenticación no está configurada (falta la config de Firebase).');
    }
    return this.auth;
  }

  /** Traduce códigos de error de Firebase Auth a mensajes claros en español. */
  traducirError(error: unknown): string {
    const code = (error as { code?: string })?.code ?? '';
    switch (code) {
      case 'auth/invalid-email':
        return 'El correo no tiene un formato válido.';
      case 'auth/email-already-in-use':
        return 'Ese correo ya está registrado. Inicia sesión.';
      case 'auth/weak-password':
        return 'La contraseña debe tener al menos 6 caracteres.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Correo o contraseña incorrectos.';
      case 'auth/too-many-requests':
        return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
      case 'auth/network-request-failed':
        return 'Problema de conexión. Revisa tu internet.';
      case 'auth/operation-not-allowed':
      case 'auth/configuration-not-found':
        return 'El inicio de sesión por correo no está habilitado en Firebase. Actívalo en Authentication → Sign-in method.';
      case 'auth/unauthorized-domain':
        return 'Este dominio no está autorizado en Firebase (Authentication → Settings → Authorized domains).';
      default:
        return 'No se pudo completar la operación. Inténtalo de nuevo.';
    }
  }
}
