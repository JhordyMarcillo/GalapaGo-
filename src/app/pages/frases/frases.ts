import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

interface Frase {
  local: string;
  significado: string;
  ingles: string;
  ejemplo: string;
  categoria: string;
}

@Component({
  selector: 'app-frases',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: 'frases.html',
  styleUrl: 'frases.css'
})
export class FrasesComponent {
  
  categorias: string[] = ['Todas', 'Saludos', 'Cotidianas', 'Turismo', 'Comida'];
  categoriaActual: string = 'Todas';
  fraseReproduciendo: string | null = null;

  frases: Frase[] = [
    { local: '¡Qué bacán!', significado: '¡Qué genial! o ¡Qué increíble!', ingles: 'How awesome!', ejemplo: '¡Qué bacán está el clima hoy para ir a la playa!', categoria: 'Cotidianas' },
    { local: 'Ñaño / Ñaña', significado: 'Hermano o hermana (usado para amigos muy cercanos).', ingles: 'Brother / Sister', ejemplo: 'Vamos a comer algo, ñaño.', categoria: 'Saludos' },
    { local: 'Mande', significado: '¿Qué pasó?, ¿Dime?, o ¿Perdón? (Muestra de respeto).', ingles: 'Pardon? / Yes?', ejemplo: '—¡Jhordy! —¡Mande, dígame!', categoria: 'Saludos' },
    { local: 'Chiro', significado: 'Estar sin dinero, quebrado.', ingles: 'Broke / Penniless', ejemplo: 'No puedo ir al tour hoy, estoy chiro.', categoria: 'Cotidianas' },
    { local: 'De ley', significado: 'Por supuesto, claro que sí, obligatoriamente.', ingles: 'Of course / Definitely', ejemplo: '—¿Vamos a ver a las tortugas? —¡De ley!', categoria: 'Cotidianas' },
    { local: 'Caleta', significado: 'Casa u hogar.', ingles: 'Home / House', ejemplo: 'Ya estoy cansado, me voy a mi caleta.', categoria: 'Cotidianas' },
    { local: 'Pite', significado: 'Un poquito, una pequeña cantidad.', ingles: 'A little bit', ejemplo: 'Ponle solo un pite de ají a mi comida.', categoria: 'Comida' },
    { local: 'Biela', significado: 'Cerveza.', ingles: 'Beer', ejemplo: 'Hace mucho calor, compremos unas bielas heladas.', categoria: 'Comida' },
    { local: 'Chuchaqui', significado: 'Resaca después de haber bebido alcohol.', ingles: 'Hangover', ejemplo: 'Tengo un chuchaqui terrible, necesito un encebollado.', categoria: 'Comida' },
    { local: 'Sorbete', significado: 'Pajilla o popote (Importante: están prohibidos en Galápagos).', ingles: 'Drinking straw', ejemplo: 'Por favor, un jugo pero sin sorbete.', categoria: 'Turismo' },
    { local: 'Paco', significado: 'Policía o guardia.', ingles: 'Police officer', ejemplo: 'Pregúntale a ese paco dónde queda el muelle.', categoria: 'Turismo' },
    { local: 'Chuta', significado: 'Expresión de sorpresa, lamento o frustración leve.', ingles: 'Shoot! / Wow!', ejemplo: '¡Chuta! Me olvidé el protector solar en el hotel.', categoria: 'Cotidianas' },
    { local: 'Pelado', significado: 'Niño/a, o también se usa para referirse al novio/a.', ingles: 'Kid / Boyfriend / Girlfriend', ejemplo: 'Esos pelados están jugando en la arena.', categoria: 'Cotidianas' },
    { local: 'Pana', significado: 'Amigo cercano.', ingles: 'Buddy / Pal', ejemplo: 'Él es mi pana, hicimos juntos el tour de buceo.', categoria: 'Saludos' }
  ];

  get frasesFiltradas(): Frase[] {
    if (this.categoriaActual === 'Todas') {
      return this.frases;
    }
    return this.frases.filter(frase => frase.categoria === this.categoriaActual);
  }

  filtrarPorCategoria(categoria: string) {
    this.categoriaActual = categoria;
  }

  reproducirAudio(texto: string) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(texto);
      
      utterance.lang = 'es-EC';
      utterance.rate = 0.9;
      utterance.pitch = 1;

      const voices = window.speechSynthesis.getVoices();
      const spanishVoice = voices.find(voice => voice.lang.startsWith('es'));
      if (spanishVoice) {
        utterance.voice = spanishVoice;
      }

      this.fraseReproduciendo = texto;
      utterance.onend = () => {
        this.fraseReproduciendo = null;
      };
      utterance.onerror = () => {
        this.fraseReproduciendo = null;
      };

      window.speechSynthesis.speak(utterance);
    } else {
      alert("Tu navegador no soporta la reproducción de audio.");
    }
  }
}