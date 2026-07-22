import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SimuladorComponent } from './simulador';
import { Pipe, PipeTransform } from '@angular/core';
import { By } from '@angular/platform-browser';

// Mock del TranslatePipe para evitar inyecciones del servicio real
@Pipe({
  name: 'translate',
  standalone: true
})
class MockTranslatePipe implements PipeTransform {
  transform(value: string): string {
    return value;
  }
}

describe('SimuladorComponent', () => {
  let component: SimuladorComponent;
  let fixture: ComponentFixture<SimuladorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SimuladorComponent]
    })
    .overrideComponent(SimuladorComponent, {
      add: { imports: [MockTranslatePipe] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(SimuladorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  describe('Estado Inicial y Progreso', () => {
    it('debería iniciar en el estado "inicio" con progreso 0', () => {
      expect(component.estado).toBe('inicio');
      expect(component.porcentajeProgreso).toBe(0);
    });

    it('debería calcular el porcentajeProgreso correctamente cuando está "jugando"', () => {
      component.iniciarSimulador(); // Pasa a estado 'jugando'
      component.indiceActual = 4; // Simulamos estar en la pregunta 5 (de 10)
      
      expect(component.porcentajeProgreso).toBe(40);
    });

    it('debería retornar la pregunta actual basándose en indiceActual', () => {
      component.iniciarSimulador();
      component.indiceActual = 1;
      
      expect(component.preguntaActual).toEqual(component.preguntas[1]);
    });
  });

  describe('Flujo de Juego e Interacción', () => {
    beforeEach(() => {
      component.iniciarSimulador();
    });

    it('debería seleccionar una opción si no se está mostrando el feedback', () => {
      component.seleccionarOpcion(1);
      expect(component.indiceOpcionSeleccionada).toBe(1);
    });

    it('no debería cambiar la opción seleccionada si se está mostrando el feedback', () => {
      component.seleccionarOpcion(0);
      component.mostrandoFeedback = true; // Simulamos que ya se comprobó la respuesta
      
      component.seleccionarOpcion(2); // Intentamos cambiar la opción
      
      expect(component.indiceOpcionSeleccionada).toBe(0); // Debe mantener la primera selección
    });

    it('manejarAccionBoton no debería hacer nada si no hay opción seleccionada', () => {
      component.indiceOpcionSeleccionada = null;
      component.manejarAccionBoton();
      
      // El estado no debe cambiar
      expect(component.mostrandoFeedback).toBe(false);
    });

    it('manejarAccionBoton debería mostrar el feedback y sumar puntos en el primer clic', () => {
      // Pregunta 1: La opción correcta (10 puntos) está en el índice 1
      component.seleccionarOpcion(1); 
      component.manejarAccionBoton();
      
      expect(component.mostrandoFeedback).toBe(true);
      expect(component.puntajeTotal).toBe(10);
      expect(component.respuestasUsuario.length).toBe(1);
      expect(component.respuestasUsuario[0]).toBe(1);
    });

    it('manejarAccionBoton debería avanzar a la siguiente pregunta en el segundo clic', () => {
      component.seleccionarOpcion(1); 
      component.manejarAccionBoton(); // Primer clic: Comprobar
      expect(component.mostrandoFeedback).toBe(true);
      
      component.manejarAccionBoton(); // Segundo clic: Siguiente Escenario
      
      expect(component.indiceActual).toBe(1);
      expect(component.indiceOpcionSeleccionada).toBeNull();
      expect(component.mostrandoFeedback).toBe(false);
    });

    it('manejarAccionBoton debería cambiar al estado "resultados" al terminar la última pregunta', () => {
      // Forzamos llegar a la última pregunta
      component.indiceActual = component.preguntas.length - 1; 
      
      component.seleccionarOpcion(0);
      component.manejarAccionBoton(); // Comprobar última respuesta
      component.manejarAccionBoton(); // Clic en "Ver Resultados"
      
      expect(component.estado).toBe('resultados');
    });
  });

  describe('Estilos Visuales de las Opciones (obtenerClaseOpcion)', () => {
    beforeEach(() => {
      component.iniciarSimulador();
    });

    it('debería retornar "seleccionada" o vacío mientras se elige una opción', () => {
      component.seleccionarOpcion(1);
      
      expect(component.obtenerClaseOpcion(1, 10)).toBe('seleccionada');
      expect(component.obtenerClaseOpcion(0, 0)).toBe('');
    });

    it('debería retornar clases de feedback ("es-correcta", "es-incorrecta", "opacada") al comprobar', () => {
      component.seleccionarOpcion(0); // Seleccionamos una incorrecta
      component.mostrandoFeedback = true;
      
      // La opción elegida pero incorrecta
      expect(component.obtenerClaseOpcion(0, 0)).toBe('es-incorrecta');
      // La opción que era la correcta (aunque no la elegimos)
      expect(component.obtenerClaseOpcion(1, 10)).toBe('es-correcta');
      // Las demás opciones
      expect(component.obtenerClaseOpcion(2, 0)).toBe('opacada');
    });
  });

  describe('Evaluación de Respuestas y Resultados', () => {
    beforeEach(() => {
      component.iniciarSimulador();
    });

    it('esRespuestaCorrecta debería devolver falso si no hay opción seleccionada', () => {
      expect(component.esRespuestaCorrecta()).toBe(false);
    });

    it('esRespuestaCorrecta debería evaluar correctamente la opción actual', () => {
      component.seleccionarOpcion(1); // Correcta en el primer escenario
      expect(component.esRespuestaCorrecta()).toBe(true);
      
      component.seleccionarOpcion(0); // Incorrecta
      expect(component.esRespuestaCorrecta()).toBe(false);
    });

    it('esRespuestaCorrectaEnIndice debería devolver falso si el índice está fuera de rango', () => {
      expect(component.esRespuestaCorrectaEnIndice(5)).toBe(false);
    });

    it('esRespuestaCorrectaEnIndice debería evaluar respuestas previas del historial', () => {
      // Simulamos que el usuario respondió correctamente la pregunta 0 y erró la 1
      component.respuestasUsuario = [1, 0]; 
      
      expect(component.esRespuestaCorrectaEnIndice(0)).toBe(true); // P1 Correcta
      expect(component.esRespuestaCorrectaEnIndice(1)).toBe(false); // P2 Incorrecta
    });

    it('debería calcular el porcentajeFinal, el nivel y el feedback correctamente (Nivel Alto)', () => {
      component.puntajeTotal = 80; // 8 preguntas correctas de 10
      
      expect(component.porcentajeFinal).toBe(80);
      expect(component.esNivelAlto).toBe(true);
      expect(component.feedbackFinal).toContain('¡Felicitaciones!');
    });

    it('debería calcular el porcentajeFinal, el nivel y el feedback correctamente (Nivel Bajo)', () => {
      component.puntajeTotal = 50; // 5 preguntas correctas de 10
      
      expect(component.porcentajeFinal).toBe(50);
      expect(component.esNivelAlto).toBe(false);
      expect(component.feedbackFinal).toContain('Te recomendamos repasar');
    });
  });

  describe('Reinicio e Interacción del DOM', () => {
    it('debería volver al estado inicial al llamar a reiniciar()', () => {
      component.estado = 'resultados';
      component.reiniciar();
      expect(component.estado).toBe('inicio');
    });

    it('debería ejecutar iniciarSimulador() al hacer clic en el botón de inicio del DOM', () => {
      // Estado inicio renderiza el botón de comenzar
      const btnComenzar = fixture.debugElement.query(By.css('.btn-premium.btn-block'));
      btnComenzar.triggerEventHandler('click', null);
      
      expect(component.estado).toBe('jugando');
    });
  });

  describe('Interacciones completas en el DOM (Template Coverage)', () => {
    it('debería renderizar y navegar por todas las pantallas del template (Inicio > Juego > Resultados)', () => {
      expect(fixture.debugElement.query(By.css('.simulador-wrapper'))).toBeTruthy();

      const btnComenzar = fixture.debugElement.query(By.css('[data-testid="btn-comenzar"]'));
      btnComenzar.triggerEventHandler('click', null);
      fixture.detectChanges();

      expect(component.estado).toBe('jugando');
      expect(fixture.debugElement.query(By.css('[data-testid="pantalla-juego"]'))).toBeTruthy();

      for (let i = 0; i < component.preguntas.length; i++) {
        const opcionesDOM = fixture.debugElement.queryAll(By.css('.opcion-card'));
        opcionesDOM[0].triggerEventHandler('click', null);
        fixture.detectChanges();

        const btnAccion = fixture.debugElement.query(By.css('[data-testid="btn-accion"]'));
        btnAccion.triggerEventHandler('click', null);
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.css('.feedback-in-game'))).toBeTruthy();

        const btnSiguiente = fixture.debugElement.query(By.css('[data-testid="btn-accion"]'));
        btnSiguiente.triggerEventHandler('click', null);
        fixture.detectChanges();
      }

      expect(component.estado).toBe('resultados');
      expect(fixture.debugElement.query(By.css('[data-testid="pantalla-resultados"]'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('.circular-chart'))).toBeTruthy();
      expect(fixture.debugElement.queryAll(By.css('.resumen-item')).length).toBe(component.preguntas.length);

      const btnReiniciar = fixture.debugElement.query(By.css('[data-testid="btn-reiniciar"]'));
      btnReiniciar.triggerEventHandler('click', null);
      fixture.detectChanges();

      expect(component.estado).toBe('inicio');
    });
  });
});