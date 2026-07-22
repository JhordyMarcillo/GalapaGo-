import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HttpClient } from '@angular/common/http';
import { TranslationService } from './translation.service';
import { environment } from '../../../environments/environment';

describe('TranslationService', () => {
  let service: TranslationService;
  let httpMock: HttpTestingController;
  const API_URL = 'https://translation.googleapis.com/language/translate/v2';

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TranslationService]
    });

    service = TestBed.inject(TranslationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('Inicialización y LocalStorage', () => {
    it('debería inicializarse con "es" por defecto si no hay nada en localStorage', () => {
      expect(service.currentLanguage).toBe('es');
    });

    it('debería inicializarse con el idioma guardado en localStorage', () => {
      localStorage.setItem('galapago_lang', 'en');

      const http = TestBed.inject(HttpClient);
      const newService = new TranslationService(http);
      
      expect(newService.currentLanguage).toBe('en');
    });
  });

  describe('Gestión de Idiomas', () => {
    it('debería cambiar el idioma y guardarlo en localStorage (setLanguage)', () => {
      service.setLanguage('en');
      
      expect(service.currentLanguage).toBe('en');
      expect(localStorage.getItem('galapago_lang')).toBe('en');
    });

    it('no debería emitir un cambio si se establece el mismo idioma actual', () => {
      service.setLanguage('es'); 
      expect(service.currentLanguage).toBe('es');
    });

    it('debería alternar entre "es" y "en" (toggleLanguage)', () => {
      service.toggleLanguage();
      expect(service.currentLanguage).toBe('en');
      
      service.toggleLanguage();
      expect(service.currentLanguage).toBe('es');
    });
  });

  describe('Lógica de Traducción (API y Caché)', () => {
    
    // SOLUCIÓN A LOS 5 ERRORES: Eliminamos "done()" y evaluamos de forma síncrona

    it('debería retornar el mismo texto si es falsy o está vacío', () => {
      let resultado = 'dummy';
      service.translate('', 'en').subscribe(res => resultado = res);
      
      expect(resultado).toBe('');
    });

    it('debería retornar el texto original si el idioma destino es "es"', () => {
      let resultado = '';
      service.translate('Hola Mundo', 'es').subscribe(res => resultado = res);
      
      expect(resultado).toBe('Hola Mundo');
    });

    it('debería llamar a la API, decodificar HTML y guardar en caché si es una traducción nueva', () => {
      const textoOriginal = 'Día soleado';
      const textoTraducido = 'Sunny day &#39;test&#39;';
      const textoDecodificado = 'Sunny day \'test\'';

      let resultado = '';
      service.translate(textoOriginal, 'en').subscribe(res => resultado = res);

      const req = httpMock.expectOne(`${API_URL}?key=${environment.googleTranslateApiKey}`);
      expect(req.request.method).toBe('POST');
      
      // Al llamar a flush(), el .subscribe() de arriba se ejecuta en este mismo instante
      req.flush({
        data: { translations: [{ translatedText: textoTraducido }] }
      });

      expect(resultado).toBe(textoDecodificado);
    });

    it('debería usar la caché para textos ya traducidos sin llamar a la API', () => {
      const textoOriginal = 'Playa';
      const textoTraducido = 'Beach';

      // Primera llamada: Debe ir a la API
      service.translate(textoOriginal, 'en').subscribe();
      const req = httpMock.expectOne(`${API_URL}?key=${environment.googleTranslateApiKey}`);
      req.flush({ data: { translations: [{ translatedText: textoTraducido }] } });

      // Segunda llamada: Debe usar la caché
      let resultadoCache = '';
      service.translate(textoOriginal, 'en').subscribe(res => resultadoCache = res);

      // Verificamos que NO se hizo una segunda petición HTTP
      httpMock.expectNone(`${API_URL}?key=${environment.googleTranslateApiKey}`);
      expect(resultadoCache).toBe(textoTraducido);
    });

    it('debería retornar el texto original si la API de Google lanza un error (Fallback)', () => {
      // SOLUCIÓN LÍNEA 76: Espiamos console.error para comprobar que se llama y mantener limpia la consola del test
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      const textoOriginal = 'Tortuga gigante';
      let resultado = '';

      service.translate(textoOriginal, 'en').subscribe(res => resultado = res);

      const req = httpMock.expectOne(`${API_URL}?key=${environment.googleTranslateApiKey}`);
      req.flush('Error en el servidor', { status: 500, statusText: 'Internal Server Error' });

      // Afirmamos que nuestro catchError actuó
      expect(consoleSpy).toHaveBeenCalled();
      expect(resultado).toBe(textoOriginal);
      
      consoleSpy.mockRestore(); // Limpiamos el espía
    });
  });
});