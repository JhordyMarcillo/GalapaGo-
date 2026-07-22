import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import { FrasesComponent } from './frases'; // Asegúrate de que el nombre del archivo sea correcto

// 1. Mock del TranslatePipe
@Pipe({
  name: 'translate',
  standalone: true
})
class MockTranslatePipe implements PipeTransform {
  transform(value: string): string {
    return value;
  }
}

// 2. Mock de la clase SpeechSynthesisUtterance del navegador
class MockUtterance {
  text: string;
  lang = '';
  rate = 1;
  pitch = 1;
  voice: any = null;
  onend: Function | null = null;
  onerror: Function | null = null;
  
  constructor(text: string) {
    this.text = text;
  }
}

describe('FrasesComponent', () => {
  let component: FrasesComponent;
  let fixture: ComponentFixture<FrasesComponent>;
  
  // Guardamos las APIs originales para restaurarlas al final
  let originalSpeechSynthesis: any;
  let originalUtterance: any;
  let originalAlert: any;

  beforeEach(async () => {
    // Respaldamos los objetos reales del navegador (o de JSDOM)
    originalSpeechSynthesis = (window as any).speechSynthesis;
    originalUtterance = (window as any).SpeechSynthesisUtterance;
    originalAlert = window.alert;

    await TestBed.configureTestingModule({
      imports: [CommonModule, MockTranslatePipe]
    })
    .overrideComponent(FrasesComponent, {
      set: { 
        imports: [CommonModule, MockTranslatePipe],
        // Reemplazamos el HTML real por uno vacío para enfocarnos 100% en la lógica de TypeScript
        template: '<div></div>' 
      }
    })
    .compileComponents();

    fixture = TestBed.createComponent(FrasesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    // Restauramos el entorno después de cada prueba para no romper otros tests
    (window as any).speechSynthesis = originalSpeechSynthesis;
    (window as any).SpeechSynthesisUtterance = originalUtterance;
    window.alert = originalAlert;
  });

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  describe('Filtros por Categoría', () => {
    it('debería retornar todas las frases por defecto', () => {
      expect(component.frasesFiltradas.length).toBe(14);
    });

    it('debería filtrar y retornar solo las frases de una categoría específica', () => {
      component.filtrarPorCategoria('Comida');
      
      expect(component.categoriaActual).toBe('Comida');
      expect(component.frasesFiltradas.length).toBe(3); // pite, biela, chuchaqui
      expect(component.frasesFiltradas.every(f => f.categoria === 'Comida')).toBe(true);
    });
  });

  describe('Lógica de Audio (SpeechSynthesis)', () => {
    let mockSpeechSynthesis: any;

    beforeEach(() => {
      // Creamos un motor de voz falso
      mockSpeechSynthesis = {
        cancel: () => {},
        getVoices: () => [
          { lang: 'en-US', name: 'Inglés' },
          { lang: 'es-EC', name: 'Español Ecuador' } // Voz simulada en español
        ],
        speak: () => {}
      };
      
      // Inyectamos nuestras falsificaciones en la ventana
      (window as any).speechSynthesis = mockSpeechSynthesis;
      (window as any).SpeechSynthesisUtterance = MockUtterance;
    });

    it('debería cancelar audios previos y configurar el nuevo texto y voz', () => {
      let cancelLlamado = false;
      let utteranceReproducido: any = null;

      mockSpeechSynthesis.cancel = () => { cancelLlamado = true; };
      mockSpeechSynthesis.speak = (utterance: any) => { utteranceReproducido = utterance; };

      component.reproducirAudio('Ñaño');

      expect(cancelLlamado).toBe(true);
      expect(component.fraseReproduciendo).toBe('Ñaño');
      
      // Verificamos que se configuró con los valores correctos
      expect(utteranceReproducido).toBeTruthy();
      expect(utteranceReproducido.text).toBe('Ñaño');
      expect(utteranceReproducido.lang).toBe('es-EC');
      expect(utteranceReproducido.voice.lang).toBe('es-EC'); // Encontró la voz en español
    });

    it('debería limpiar la variable fraseReproduciendo cuando el audio termina (onend)', () => {
      let utteranceReproducido: any = null;
      mockSpeechSynthesis.speak = (utterance: any) => { utteranceReproducido = utterance; };

      component.reproducirAudio('Chiro');
      expect(component.fraseReproduciendo).toBe('Chiro');

      // Simulamos que el navegador terminó de hablar
      utteranceReproducido.onend();
      expect(component.fraseReproduciendo).toBeNull();
    });

    it('debería limpiar la variable fraseReproduciendo si ocurre un error (onerror)', () => {
      let utteranceReproducido: any = null;
      mockSpeechSynthesis.speak = (utterance: any) => { utteranceReproducido = utterance; };

      component.reproducirAudio('Pana');
      
      // Simulamos que el audio falló
      utteranceReproducido.onerror();
      expect(component.fraseReproduciendo).toBeNull();
    });

    it('debería reproducir audio incluso si no encuentra una voz en español', () => {
      // Forzamos a que solo devuelva voces en inglés
      mockSpeechSynthesis.getVoices = () => [{ lang: 'en-US', name: 'Inglés' }];
      
      let utteranceReproducido: any = null;
      mockSpeechSynthesis.speak = (utterance: any) => { utteranceReproducido = utterance; };

      component.reproducirAudio('Biela');
      
      // La propiedad voice se queda en null (el navegador usa la voz por defecto)
      expect(utteranceReproducido.voice).toBeNull(); 
    });

    it('debería mostrar un alert si el navegador no soporta speechSynthesis', () => {
      // Eliminamos el speechSynthesis para simular un navegador viejo
      delete (window as any).speechSynthesis;
      
      let alertMostrado = '';
      window.alert = (mensaje: string) => { alertMostrado = mensaje; };

      component.reproducirAudio('De ley');
      
      expect(alertMostrado).toBe('Tu navegador no soporta la reproducción de audio.');
      expect(component.fraseReproduciendo).toBeNull();
    });
  });
});