import { TranslatePipe } from './translate.pipe';
import { TranslationService, Language } from '../services/translation.service';
import { ChangeDetectorRef } from '@angular/core';
import { of, BehaviorSubject } from 'rxjs';

describe('TranslatePipe', () => {
  let pipe: TranslatePipe;
  let translationServiceMock: any;
  let cdrMock: any;
  let languageSubject: BehaviorSubject<Language>;

  // Variables para rastrear las llamadas manualmente
  let translatedTextParam = '';
  let translatedLangParam = '';
  let markForCheckCalls = 0;

  beforeEach(() => {
    // 1. Inicializamos el BehaviorSubject
    languageSubject = new BehaviorSubject<Language>('es');
    
    // Reiniciamos contadores antes de cada test
    translatedTextParam = '';
    translatedLangParam = '';
    markForCheckCalls = 0;

    // 2. Mock puro de TranslationService
    translationServiceMock = {
      currentLanguage$: languageSubject.asObservable(),
      translate: (text: string, lang: string) => {
        translatedTextParam = text;
        translatedLangParam = lang;
        return of('Texto traducido');
      }
    };

    // 3. Mock puro de ChangeDetectorRef
    cdrMock = {
      markForCheck: () => {
        markForCheckCalls++;
      }
    };

    // 4. Instanciamos el pipe
    pipe = new TranslatePipe(translationServiceMock as TranslationService, cdrMock as ChangeDetectorRef);
  });

  it('debería crear una instancia', () => {
    expect(pipe).toBeTruthy();
  });

  it('debería retornar el mismo valor si el valor de entrada es falsy', () => {
    expect(pipe.transform('')).toBe('');
    expect(pipe.transform(null as any)).toBeNull();
  });

  it('debería actualizar y retornar el texto original si el idioma es "es"', () => {
    const result = pipe.transform('Hola Mundo');
    
    expect(result).toBe('Hola Mundo');
    // Verificamos que se haya llamado markForCheck al menos 1 vez
    expect(markForCheckCalls).toBeGreaterThan(0); 
  });

  it('debería traducir el texto si el idioma no es "es"', () => {
    languageSubject.next('en'); 
    pipe.transform('Hola Mundo');

    // Verificamos los parámetros que recibió la función simulada
    expect(translatedTextParam).toBe('Hola Mundo');
    expect(translatedLangParam).toBe('en');
    expect(markForCheckCalls).toBeGreaterThan(0);
    
    expect(pipe.transform('Hola Mundo')).toBe('Texto traducido');
  });

  it('no debería intentar actualizar la traducción si currentText está vacío', () => {
    markForCheckCalls = 0; // Reiniciamos el contador manualmente
    languageSubject.next('en'); 
    
    // Si no hizo nada, el contador de llamadas debe seguir en 0
    expect(markForCheckCalls).toBe(0);
  });


  it('no debería lanzar error en ngOnDestroy si langSubscription no existe', () => {
    (pipe as any).langSubscription = undefined;
    expect(() => pipe.ngOnDestroy()).not.toThrow();
  });
});