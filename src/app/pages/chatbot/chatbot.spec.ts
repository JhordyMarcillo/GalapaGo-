import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { ChatbotComponent } from './chatbot';

describe('Chatbot', () => {
  let component: ChatbotComponent;
  let fixture: ComponentFixture<ChatbotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatbotComponent]
    })
    .overrideComponent(ChatbotComponent, {
      set: {
        // Agregamos CommonModule para que reconozca el *ngFor sin romper tu estructura
        imports: [CommonModule],
        template: `
          <div #scrollMe>
            <div *ngFor="let msg of mensajes"></div>
          </div>
        `
      }
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChatbotComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('no debería enviar un mensaje si está vacío o solo contiene espacios', () => {
    component.mensajeActual = '   ';
    component.enviarMensaje();
    expect(component.mensajes.length).toBe(1);
  });

  it('no debería enviar un mensaje si isTyping es verdadero', () => {
    component.isTyping = true;
    component.mensajeActual = 'Hola';
    component.enviarMensaje();
    expect(component.mensajes.length).toBe(1);
    component.isTyping = false;
  });

  it('debería enviar un mensaje de usuario y recibir respuesta del bot', () => {
    vi.useFakeTimers();
    component.enviarOpcion('🐾 Fauna Mágica');
    
    expect(component.mensajes.length).toBe(2);
    expect(component.isTyping).toBe(true);

    vi.advanceTimersByTime(600);

    expect(component.isTyping).toBe(false);
    expect(component.mensajes.length).toBe(3);
    vi.useRealTimers();
  });

  it('no debería arrojar errores si el scroll no está disponible', () => {
    (component as any).myScrollContainer = { nativeElement: null };
    expect(() => component.scrollToBottom()).not.toThrow();
  });
});