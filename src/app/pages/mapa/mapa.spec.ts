import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapaComponent } from './mapa';
import { Pipe, PipeTransform } from '@angular/core';
import { By } from '@angular/platform-browser';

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

// 2. Utilidad para simular el SDK de Google Maps en el entorno de pruebas
const mockGoogleMaps = () => {
  (window as any).google = {
    maps: {
      Map: class {
        setOptions() {}
        setCenter() {}
        setZoom() {}
      },
      Marker: class {
        setMap() {}
        setPosition() {}
        setTitle() {}
        addListener() {}
      }
    }
  };
};

describe('MapaComponent', () => {
  let component: MapaComponent;
  let fixture: ComponentFixture<MapaComponent>;

  beforeAll(() => {
    // Inicializamos el objeto falso de Google Maps antes de correr las pruebas
    mockGoogleMaps();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapaComponent]
    })
    .overrideComponent(MapaComponent, {
      add: { imports: [MockTranslatePipe] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(MapaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  describe('Lógica del Modal', () => {
    it('debería inicializar con islaSeleccionada en null', () => {
      expect(component.islaSeleccionada).toBeNull();
    });

    it('debería abrir el modal y actualizar islaSeleccionada al llamar a abrirModal()', () => {
      const islaPrueba = component.puntosDeInteres[0]; // Santa Cruz
      
      component.abrirModal(islaPrueba);
      
      expect(component.islaSeleccionada).toEqual(islaPrueba);
      
      // Verificamos que el modal se renderice en el DOM tras la detección de cambios forzada en abrirModal
      const modalElement = fixture.debugElement.query(By.css('.modal-overlay'));
      expect(modalElement).toBeTruthy();
    });

    it('debería limpiar islaSeleccionada al llamar a cerrarModal()', () => {
      component.abrirModal(component.puntosDeInteres[0]); // Abrimos
      expect(component.islaSeleccionada).not.toBeNull();
      
      component.cerrarModal(); // Cerramos
      expect(component.islaSeleccionada).toBeNull();
    });
  });

  describe('Eventos de Teclado (@HostListener)', () => {
    it('debería cerrar el modal si se presiona la tecla Escape y el modal está abierto', () => {
      component.abrirModal(component.puntosDeInteres[0]);
      
      // Ejecutamos la función que está atada al @HostListener
      component.onEscapeKey();
      
      expect(component.islaSeleccionada).toBeNull();
    });

    it('no debería arrojar errores si se presiona la tecla Escape y el modal ya estaba cerrado', () => {
      component.islaSeleccionada = null;
      
      // No esperamos que falle ni que cambie nada
      expect(() => component.onEscapeKey()).not.toThrow();
      expect(component.islaSeleccionada).toBeNull();
    });
  });

  describe('Interacciones y Renderizado del Template (DOM)', () => {
    it('debería cerrar el modal al hacer clic en el botón (X)', () => {
      component.abrirModal(component.puntosDeInteres[1]); // Isabela
      fixture.detectChanges();

      const btnCerrar = fixture.debugElement.query(By.css('.btn-cerrar'));
      btnCerrar.triggerEventHandler('click', null);
      
      expect(component.islaSeleccionada).toBeNull();
    });

    it('debería cerrar el modal al hacer clic en el fondo oscuro (overlay)', () => {
      component.abrirModal(component.puntosDeInteres[2]); // San Cristóbal
      fixture.detectChanges();

      const overlay = fixture.debugElement.query(By.css('.modal-overlay'));
      overlay.triggerEventHandler('click', null);
      
      expect(component.islaSeleccionada).toBeNull();
    });

    it('debería detener la propagación del clic dentro del contenido del modal para que no se cierre', () => {
      component.abrirModal(component.puntosDeInteres[0]);
      fixture.detectChanges();

      let stopPropagationLlamado = false;
      const eventoFalso = {
        stopPropagation: () => { stopPropagationLlamado = true; }
      };

      const contenidoModal = fixture.debugElement.query(By.css('.modal-content'));
      // Simulamos el clic dentro del contenido
      contenidoModal.triggerEventHandler('click', eventoFalso);
      
      expect(stopPropagationLlamado).toBe(true);
      // El modal debe seguir abierto porque detuvimos la propagación hacia el overlay
      expect(component.islaSeleccionada).not.toBeNull(); 
    });

    it('debería ocultar las secciones dinámicas (comida, frases, festividades) si el arreglo está vacío', () => {
      // Fernandina (índice 4) es una isla prístina que no tiene comida ni festividades ni frases en tus datos
      const islaFernandina = component.puntosDeInteres.find(i => i.nombre === 'Fernandina')!;
      
      component.abrirModal(islaFernandina);
      fixture.detectChanges();

      const secciones = fixture.debugElement.queryAll(By.css('.seccion'));
      
      // Fernandina solo tiene: Costumbres, Fauna, Reglas, Monumentos (4 secciones activas)
      expect(secciones.length).toBe(4);
      
      // Verificamos explícitamente que el header del modal sea correcto
      const titulo = fixture.debugElement.query(By.css('.modal-header h2')).nativeElement;
      expect(titulo.textContent).toContain('Fernandina');
    });

    it('debería mostrar todas las secciones si la isla contiene datos completos', () => {
      // Santa Cruz (índice 0) tiene absolutamente todas las categorías llenas
      component.abrirModal(component.puntosDeInteres[0]);
      fixture.detectChanges();

      const secciones = fixture.debugElement.queryAll(By.css('.seccion'));
      
      // Santa Cruz tiene: Costumbres, Comida, Fauna, Frases, Reglas, Monumentos, Festividades (7 secciones activas)
      expect(secciones.length).toBe(7);
    });
  });
});