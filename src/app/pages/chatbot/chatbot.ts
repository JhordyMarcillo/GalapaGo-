import { ChangeDetectorRef, Component, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { GeminiService } from '../../core/services/gemini.service';

interface Mensaje {
  emisor: 'bot' | 'user';
  texto: string;
  hora: string;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  providers: [DatePipe],
  template: 'chatbot.html',
  styleUrl: 'chatbot.css'
})
export class ChatbotComponent implements AfterViewChecked {
  @ViewChild('scrollMe') private myScrollContainer!: ElementRef;

  opciones = ['🐾 Fauna Mágica', '📜 Reglas del Parque', '🍽️ Comida Típica', '🏛️ Monumentos', '🎭 Cultura Local', '🌐 Traductor'];
  
  mensajes: Mensaje[] = [];
  mensajeActual = '';
  isTyping = false; 

  constructor(
    private datePipe: DatePipe,
    private geminiService: GeminiService,
    private cdr: ChangeDetectorRef
  ) {
    this.mensajes.push({ 
      emisor: 'bot', 
      texto: '¡Hola! Soy GalapaBot 🐢. Estoy aquí para guiarte en tu aventura promoviendo el Buen Vivir. ¿Sobre qué te gustaría aprender hoy?', 
      hora: this.obtenerHoraActual() 
    });
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  scrollToBottom(): void {
    try {
      this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
    } catch(err) { }
  }

  obtenerHoraActual(): string {
    return this.datePipe.transform(new Date(), 'HH:mm') || '';
  }

  enviarOpcion(opcion: string) {
    this.mensajeActual = opcion;
    this.enviarMensaje();
  }

  enviarMensaje() {
    if (this.isTyping || !this.mensajeActual.trim()) return;

    const consultaUsuario = this.mensajeActual;
    this.mensajes.push({ emisor: 'user', texto: consultaUsuario, hora: this.obtenerHoraActual() });
    this.mensajeActual = '';
    this.isTyping = true;
    this.scrollToBottom();

    globalThis.setTimeout(() => {
      const respuesta = this.geminiService.generarRespuestaLocal(consultaUsuario);
      this.mensajes.push({
        emisor: 'bot',
        texto: respuesta,
        hora: this.obtenerHoraActual()
      });
      this.isTyping = false;
      this.cdr.detectChanges();
      this.scrollToBottom();
    }, 600);
  }
}
