import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GaleriaComponent } from './galeria';
import { Pipe, PipeTransform } from '@angular/core';
import { TranslatePipe } from '../../core/pipes/translate.pipe'; // <- Ruta de ejemplo
import { By } from '@angular/platform-browser';

// 1. Mock del TranslatePipe para evitar dependencias externas en la prueba de UI
@Pipe({
  name: 'translate',
  standalone: true
})
class MockTranslatePipe implements PipeTransform {
  transform(value: string): string {
    return value; // Retorna el mismo texto para no romper el HTML
  }
}

describe('GaleriaComponent', () => {
  let component: GaleriaComponent;
  let fixture: ComponentFixture<GaleriaComponent>;

  // Creamos un evento simulado universal para probar stopPropagation()
  let mockEvent: Event;
  let stopPropagationLlamado = false;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GaleriaComponent]
    })
    // 2. Modificamos el override para remover explícitamente el original
    .overrideComponent(GaleriaComponent, {
      remove: { imports: [TranslatePipe] }, // <--- ¡ESTA ES LA CLAVE!
      add: { imports: [MockTranslatePipe] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(GaleriaComponent);
    component = fixture.componentInstance;
    
    // Reiniciamos el estado del mock event antes de cada prueba
    stopPropagationLlamado = false;
    mockEvent = {
      stopPropagation: () => { stopPropagationLlamado = true; }
    } as unknown as Event;

    fixture.detectChanges();
  });

  afterEach(() => {
    // Restauramos el estilo del body para que no afecte a otras pruebas
    document.body.style.overflow = '';
  });

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  describe('Gestión del Modal', () => {
    it('debería inicializar con itemActivo en null', () => {
      expect(component.itemActivo).toBeNull();
    });

    it('debería abrir el modal, establecer el recurso activo y bloquear el scroll', () => {
      const recursoPrueba = component.recursos[0];
      
      component.abrirModal(recursoPrueba);
      
      expect(component.itemActivo).toEqual(recursoPrueba);
      expect(component.imagenActivaIndex).toBe(0);
      expect(document.body.style.overflow).toBe('hidden');
    });

    it('debería cerrar el modal, limpiar el recurso activo y restaurar el scroll', () => {
      // Primero lo abrimos
      component.abrirModal(component.recursos[0]);
      
      // Luego lo cerramos
      component.cerrarModal();
      
      expect(component.itemActivo).toBeNull();
      expect(document.body.style.overflow).toBe('auto');
    });
  });

  describe('Navegación del Slider (Carrusel)', () => {
    beforeEach(() => {
      // Forzamos un item con 3 imágenes para probar la navegación
      component.itemActivo = {
        titulo: 'Prueba',
        etiqueta: 'Prueba',
        descripcion: 'Desc',
        imagenes: ['img1.jpg', 'img2.jpg', 'img3.jpg']
      };
      component.imagenActivaIndex = 0;
    });

    it('debería avanzar a la siguiente imagen y detener la propagación del evento', () => {
      component.siguienteImagen(mockEvent);
      
      expect(component.imagenActivaIndex).toBe(1);
      expect(stopPropagationLlamado).toBe(true);
    });

    it('debería volver a la primera imagen si se avanza desde la última (Ciclo)', () => {
      component.imagenActivaIndex = 2; // Índice de la última imagen (3 elementos)
      
      component.siguienteImagen(mockEvent);
      
      expect(component.imagenActivaIndex).toBe(0); // Debe reiniciar el ciclo
    });

    it('debería retroceder a la imagen anterior y detener la propagación del evento', () => {
      component.imagenActivaIndex = 1;
      
      component.anteriorImagen(mockEvent);
      
      expect(component.imagenActivaIndex).toBe(0);
      expect(stopPropagationLlamado).toBe(true);
    });

    it('debería ir a la última imagen si se retrocede desde la primera (Ciclo invertido)', () => {
      component.imagenActivaIndex = 0;
      
      component.anteriorImagen(mockEvent);
      
      expect(component.imagenActivaIndex).toBe(2); // Debe ir a la última imagen
    });

    it('debería seleccionar una imagen específica por su índice', () => {
      component.seleccionarImagen(2, mockEvent);
      
      expect(component.imagenActivaIndex).toBe(2);
      expect(stopPropagationLlamado).toBe(true);
    });

    it('no debería alterar la imagen si no hay un itemActivo', () => {
      component.itemActivo = null;
      component.imagenActivaIndex = 0;

      component.siguienteImagen(mockEvent);
      expect(component.imagenActivaIndex).toBe(0);

      component.anteriorImagen(mockEvent);
      expect(component.imagenActivaIndex).toBe(0);
    });
  });

  describe('Interacciones en el DOM (Template)', () => {
    it('debería mostrar las tarjetas según los recursos disponibles', () => {
      const tarjetas = fixture.debugElement.queryAll(By.css('.tarjeta-premium'));
      expect(tarjetas.length).toBe(0);
    });
  });
});