import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError, finalize, shareReplay } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export type Language = 'es' | 'en';

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  private currentLanguageSubject = new BehaviorSubject<Language>('es');
  public currentLanguage$ = this.currentLanguageSubject.asObservable();
  
  // Cache de traducciones para no gastar llamadas a la API innecesariamente
  // Estructura: cache['en']['Hola Mundo'] = 'Hello World'
  private cache: Record<string, Record<string, string>> = {
    es: {},
    en: {}
  };
  private readonly cacheKey = 'galapago_translation_cache';

  private readonly API_URL = 'https://translation.googleapis.com/language/translate/v2';
  private readonly apiKey = (environment.googleTranslateApiKey ?? '').trim();

  // Evita disparar la misma petición varias veces mientras está en vuelo.
  private pendientes = new Map<string, Observable<string>>();

  constructor(private http: HttpClient) {
    this.restaurarCache();

    const savedLang = this.leerIdiomaGuardado();
    // Si no hay traducción disponible forzamos español para no dejar la UI a medias.
    if (savedLang === 'en' && !this.isTranslationAvailable) {
      this.currentLanguageSubject.next('es');
    } else if (savedLang) {
      this.currentLanguageSubject.next(savedLang);
    }
  }

  /** True si hay clave de Google Translate configurada. */
  get isTranslationAvailable(): boolean {
    return this.apiKey.length > 0;
  }

  get currentLanguage(): Language {
    return this.currentLanguageSubject.value;
  }

  setLanguage(lang: Language) {
    // No permitimos pasar a inglés si no hay servicio de traducción configurado.
    if (lang === 'en' && !this.isTranslationAvailable) return;

    if (this.currentLanguage !== lang) {
      this.guardar('galapago_lang', lang);
      this.currentLanguageSubject.next(lang);
    }
  }

  toggleLanguage() {
    this.setLanguage(this.currentLanguage === 'es' ? 'en' : 'es');
  }

  translate(text: string, targetLang: Language): Observable<string> {
    if (!text || !text.trim()) return of(text);
    if (targetLang === 'es') return of(text); // Nuestra app está en español nativo

    // Sin clave configurada devolvemos el original: evita una tormenta de
    // peticiones garantizadas a fallar (una por cada texto de la pantalla).
    if (!this.isTranslationAvailable) return of(text);

    // 1. Revisar caché (en memoria + persistida)
    const cacheado = this.cache[targetLang]?.[text];
    if (cacheado) return of(cacheado);

    // 2. Reutilizar una petición idéntica que ya esté en vuelo
    const clavePendiente = `${targetLang}:${text}`;
    const enVuelo = this.pendientes.get(clavePendiente);
    if (enVuelo) return enVuelo;

    // 3. Llamada a la API de Google Translate
    const url = `${this.API_URL}?key=${this.apiKey}`;
    const body = {
      q: text,
      source: 'es',
      target: targetLang,
      format: 'text'
    };

    const peticion = this.http.post<any>(url, body).pipe(
      map(res => {
        const translatedText = res?.data?.translations?.[0]?.translatedText ?? text;

        // Decodificar entidades HTML si la API las devuelve (ej: &#39; -> ')
        const textarea = document.createElement('textarea');
        textarea.innerHTML = translatedText;
        const result = textarea.value;

        if (!this.cache[targetLang]) {
          this.cache[targetLang] = {};
        }
        this.cache[targetLang][text] = result;
        this.persistirCache();

        return result;
      }),
      catchError(error => {
        console.error('Error traduciendo con Google Translate API:', error);
        return of(text); // Fallback: devuelve el texto original en español si falla
      }),
      finalize(() => this.pendientes.delete(clavePendiente)),
      shareReplay(1)
    );

    this.pendientes.set(clavePendiente, peticion);
    return peticion;
  }

  private leerIdiomaGuardado(): Language | null {
    try {
      const saved = localStorage.getItem('galapago_lang');
      return saved === 'es' || saved === 'en' ? saved : null;
    } catch {
      return null;
    }
  }

  private restaurarCache(): void {
    try {
      const raw = localStorage.getItem(this.cacheKey);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') {
        this.cache = { es: {}, en: {}, ...data };
      }
    } catch {
      // Caché corrupta: la ignoramos y arrancamos limpios.
    }
  }

  private persistirCache(): void {
    try {
      localStorage.setItem(this.cacheKey, JSON.stringify(this.cache));
    } catch {
      // Sin persistencia (incógnito/cuota): la caché sigue viva en memoria.
    }
  }

  private guardar(clave: string, valor: string): void {
    try {
      localStorage.setItem(clave, valor);
    } catch {
      // Ignoramos fallos de almacenamiento; el estado vive en memoria.
    }
  }
}
