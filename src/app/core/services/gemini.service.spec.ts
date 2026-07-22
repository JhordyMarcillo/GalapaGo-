import { TestBed } from '@angular/core/testing';
import { GeminiService } from './gemini.service';

describe('GeminiService', () => {
  let service: GeminiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GeminiService]
    });
    service = TestBed.inject(GeminiService);

    // Sobrescribimos las instancias internas con mocks puros para evitar llamadas a la API de Google
    (service as any).model = {
      startChat: () => ({ history: [] })
    };

    (service as any).chatSession = {
      sendMessage: () => Promise.resolve({
        response: Promise.resolve({
          text: () => 'Respuesta simulada de la API de Gemini'
        })
      })
    };
  });

  it('debería crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('debería reiniciar el chat correctamente', () => {
    let startChatLlamado = false;
    (service as any).model = {
      startChat: () => {
        startChatLlamado = true;
        return { history: [] };
      }
    };

    service.resetChat();
    expect(startChatLlamado).toBe(true);
  });

  describe('Interacciones con la API (sendMessage)', () => {
    it('debería retornar el texto de Gemini si la promesa se resuelve a tiempo', async () => {
      const respuesta = await service.sendMessage('Hola');
      expect(respuesta).toBe('Respuesta simulada de la API de Gemini');
    });

    it('debería ejecutar el fallback local si la API lanza un error', async () => {
      // Simulamos un error en la API
      (service as any).chatSession = {
        sendMessage: () => Promise.reject(new Error('API caída'))
      };

      const respuesta = await service.sendMessage('¿Qué clima hace?');
      expect(respuesta).toContain('Galápagos tiene dos estaciones');
    });

    it('debería ejecutar el fallback local si la petición excede el tiempo (Timeout)', async () => {
      // Simulamos una promesa que tarda más que el timeout configurado (4000ms)
      (service as any).chatSession = {
        sendMessage: () => new Promise(resolve => setTimeout(resolve, 5000))
      };

      const respuesta = await service.sendMessage('hola');
      expect(respuesta).toContain('¡Hola ñaño! Soy GalapaBot');
    });
  });

  describe('Cobertura de Respuestas Locales (Fallback)', () => {
    it('debería retornar enlace al mapa interactivo', () => {
      expect(service.generarRespuestaLocal('¿dónde queda?')).toContain('mapa interactivo');
    });

    it('debería advertir sobre consecuencias por acercarse a la fauna', () => {
      expect(service.generarRespuestaLocal('qué pasa si alimento a una tortuga')).toContain('Si no respetas la distancia');
    });

    it('debería explicar por qué no acercarse a los animales', () => {
      expect(service.generarRespuestaLocal('por qué no puedo tocar al lobo')).toContain('animales de Galápagos son silvestres');
    });

    it('debería indicar el procedimiento para interactuar con fauna', () => {
      expect(service.generarRespuestaLocal('cómo actúo cerca de una iguana')).toContain('mantén al menos 2 metros');
    });

    it('debería advertir sobre consecuencias de dejar basura', () => {
      expect(service.generarRespuestaLocal('que pasa si dejo basura')).toContain('contaminas ecosistemas muy sensibles');
    });

    it('debería explicar la ley sobre dinero en San Cristóbal', () => {
      expect(service.generarRespuestaLocal('cuánto dinero legal puedo llevar a san cristobal')).toContain('Según la regla aduanera general');
    });

    it('debería explicar la ley sobre dinero de forma general', () => {
      expect(service.generarRespuestaLocal('es legal llevar mucho dinero?')).toContain('USD 10.000 o más en efectivo');
    });

    it('debería dar recomendaciones de presupuesto para San Cristóbal', () => {
      expect(service.generarRespuestaLocal('cuanto efectivo llevo a san cristobal')).toContain('Para San Cristóbal, lleva dinero pensando en comidas');
    });

    it('debería dar información general de fauna', () => {
      expect(service.generarRespuestaLocal('háblame del pingüino')).toContain('especies únicas en el mundo');
    });

    it('debería explicar reglas generales del parque', () => {
      expect(service.generarRespuestaLocal('qué está prohibido')).toContain('El Parque Nacional prohíbe');
    });

    it('debería recomendar gastronomía', () => {
      expect(service.generarRespuestaLocal('qué comer')).toContain('Ceviche de Canchalagua');
    });

    it('debería recomendar monumentos y lugares', () => {
      expect(service.generarRespuestaLocal('qué lugares visitar')).toContain('Estación Charles Darwin');
    });

    it('debería dar información de precios', () => {
      expect(service.generarRespuestaLocal('precio de la entrada')).toContain('La entrada al Parque Nacional cuesta');
    });

    it('debería dar información de transporte', () => {
      expect(service.generarRespuestaLocal('cómo llegar en avión')).toContain('Se llega en avión desde Quito o Guayaquil');
    });

    it('debería traducir e interpretar jerga cultural', () => {
      expect(service.generarRespuestaLocal('qué significa esta expresión')).toContain('"¡Qué bacán!" significa');
    });

    it('debería dar consejos de equipaje', () => {
      expect(service.generarRespuestaLocal('qué ropa empacar')).toContain('Lleva ropa ligera, zapatos cómodos');
    });

    it('debería mostrar horarios de atención', () => {
      expect(service.generarRespuestaLocal('a qué hora abre')).toContain('abre de 6:00 AM a 6:00 PM');
    });

    it('debería dar respuesta de saludo a peticiones en inglés', () => {
      expect(service.generarRespuestaLocal('please english translation')).toContain('Of course! As GalapaBot');
    });
  });
});