import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

interface Opcion {
  texto: string;
  puntos: number;
}

interface Pregunta {
  titulo: string;
  contexto: string;
  opciones: Opcion[];
  explicacion: string; // Nueva propiedad para la retroalimentación
}

@Component({
  selector: 'app-simulador',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './simulador.html', // <--- Apunta a tu nuevo archivo HTML
  styleUrl: './simulador.css'
})
export class SimuladorComponent {
  estado: string = 'inicio';
  
  indiceActual = 0;
  puntajeTotal = 0;
  indiceOpcionSeleccionada: number | null = null;
  mostrandoFeedback: boolean = false;
  respuestasUsuario: number[] = [];

  preguntas: Pregunta[] = [
    {
      titulo: 'Encuentro con Tortugas Marinas',
      contexto: 'Estás haciendo snorkeling en Isabela y encuentras una tortuga marina nadando hacia ti.',
      opciones: [
        { texto: 'Nadar hacia ella para tocarla y tomar una selfie.', puntos: 0 },
        { texto: 'Mantenerte estático, guardar 2 metros de distancia y observar.', puntos: 10 },
        { texto: 'Darle un poco de pan o comida para que se acerque más.', puntos: 0 }
      ],
      explicacion: 'Debes mantener una distancia mínima de 2 metros para no generar estrés en la fauna ni alterar su comportamiento natural.'
    },
    {
      titulo: 'Descanso de Lobos Marinos',
      contexto: 'Caminas por el malecón de San Cristóbal y encuentras un lobo marino durmiendo en una banca.',
      opciones: [
        { texto: 'Hacer ruidos para que se despierte y deje la banca libre.', puntos: 0 },
        { texto: 'Acercarte a acariciarlo mientras duerme.', puntos: 0 },
        { texto: 'Cederle el espacio y tomar fotografías desde una distancia prudente.', puntos: 10 }
      ],
      explicacion: 'Los lobos marinos necesitan descansar en las costas. Acercarse demasiado o molestarlos puede provocar reacciones agresivas o alterar su ciclo de descanso.'
    },
    {
      titulo: 'Fotografías a la Comunidad',
      contexto: 'Visitas una comunidad local en Puerto Ayora y ves a un pescador haciendo un trabajo tradicional muy pintoresco.',
      opciones: [
        { texto: 'Tomarle varias fotos con flash inmediatamente antes de que termine.', puntos: 0 },
        { texto: 'Saludar cordialmente y pedirle permiso antes de interactuar o tomar fotos.', puntos: 10 },
        { texto: 'Tomar las fotos de lejos a escondidas para que no se dé cuenta.', puntos: 5 }
      ],
      explicacion: 'El respeto por la cultura local implica no tratar a los residentes como atracciones turísticas. Siempre pide permiso antes de fotografiar a las personas o sus actividades.'
    },
    {
      titulo: 'Manejo de Residuos',
      contexto: 'Terminas tu botella de agua en un sendero donde no hay basureros a la vista.',
      opciones: [
        { texto: 'Guardar la botella en tu mochila y llevarla contigo hasta un punto de reciclaje poblado.', puntos: 10 },
        { texto: 'Dejarla debajo de una roca para no alterar la belleza del paisaje.', puntos: 0 },
        { texto: 'Dejarla en el sendero para que el guía del parque la recoja.', puntos: 0 }
      ],
      explicacion: 'Existe una política estricta de "No dejar rastro". Toda basura que ingreses a un área protegida debe regresar contigo.'
    },
    {
      titulo: 'Uso de los Senderos',
      contexto: 'Estás caminando por un sendero marcado, pero ves un ave muy rara posada sobre un cactus a unos 5 metros fuera del camino.',
      opciones: [
        { texto: 'Salir del sendero unos pasos para verla mejor y volver rápidamente.', puntos: 0 },
        { texto: 'Caminar solo por los senderos autorizados, respetando la flora y fauna desde tu posición.', puntos: 10 },
        { texto: 'Llamar al ave silbando para que vuele hacia el sendero.', puntos: 0 }
      ],
      explicacion: 'Salir de los senderos destruye vegetación sensible, nidos ocultos y fomenta la erosión del suelo volcánico.'
    },
    {
      titulo: 'Recuerdos de la Naturaleza',
      contexto: 'Encuentras una hermosa concha marina y un pequeño fragmento de roca volcánica brillante en la playa.',
      opciones: [
        { texto: 'Llevarte solo la roca pequeña como recuerdo de tu viaje.', puntos: 0 },
        { texto: 'Tomar la concha, ya que hay muchas otras en la playa.', puntos: 0 },
        { texto: 'Dejar todo en su lugar; está estrictamente prohibido extraer cualquier elemento natural.', puntos: 10 }
      ],
      explicacion: 'Extraer conchas, arena, rocas, plantas o partes de animales está penado por la ley para preservar el ecosistema intacto.'
    },
    {
      titulo: 'Comprando Souvenirs',
      contexto: 'Estás buscando recuerdos en un mercado local y un vendedor te ofrece un collar de "coral negro genuino".',
      opciones: [
        { texto: 'Rechazar la compra, ya que el comercio de partes de animales o corales está prohibido.', puntos: 10 },
        { texto: 'Comprarlo pero esconderlo en la maleta al salir del aeropuerto.', puntos: 0 },
        { texto: 'Comprarlo solo si el vendedor te asegura que lo encontró ya muerto en la playa.', puntos: 0 }
      ],
      explicacion: 'Comprar artesanías hechas de coral negro, caparazones o fauna endémica fomenta el tráfico de especies e impacta directamente la biodiversidad.'
    },
    {
      titulo: 'Uso del Flash en Fotografías',
      contexto: 'Es el atardecer y encuentras a una iguana terrestre camuflada. Hay poca luz y tu cámara te sugiere usar flash.',
      opciones: [
        { texto: 'Usar el flash rápidamente para una sola foto y luego apagarlo.', puntos: 0 },
        { texto: 'Desactivar el flash y tratar de tomar la foto con luz natural, sin molestar al animal.', puntos: 10 },
        { texto: 'Usar una linterna directa a los ojos del animal para que la cámara enfoque.', puntos: 0 }
      ],
      explicacion: 'El uso del flash ciega temporalmente a los animales y les causa un gran nivel de estrés, alterando su comportamiento natural.'
    },
    {
      titulo: 'Observación de Aves Anidando',
      contexto: 'Durante tu recorrido observas a un piquero de patas azules anidando en el suelo, justo a un lado del sendero.',
      opciones: [
        { texto: 'Acercarte a centímetros del nido para grabar a los polluelos.', puntos: 0 },
        { texto: 'Pasar caminando en silencio y con cuidado para no interrumpir el proceso de anidación.', puntos: 10 },
        { texto: 'Lanzarle migas de pan para que la madre se mueva y ver mejor los huevos.', puntos: 0 }
      ],
      explicacion: 'Las aves marinas de Galápagos anidan en el suelo y no le temen al humano. Perturbarlas puede hacer que abandonen el nido y a sus crías.'
    },
    {
      titulo: 'Buceo y Corales',
      contexto: 'Estás buceando y la corriente te empuja hacia una formación de coral frágil.',
      opciones: [
        { texto: 'Sujetarte del coral más fuerte para estabilizarte.', puntos: 0 },
        { texto: 'Mantener una flotabilidad neutral y maniobrar con tus aletas sin tocar absolutamente nada.', puntos: 10 },
        { texto: 'Empujarte con los pies apoyándote en las rocas llenas de corales.', puntos: 0 }
      ],
      explicacion: 'Los corales son seres vivos extremadamente delicados. Un solo toque con las manos o aletas puede destruir décadas de crecimiento coralino.'
    }
  ];

  get porcentajeProgreso(): number {
    if (this.estado === 'inicio') return 0;
    return Math.round((this.indiceActual / this.preguntas.length) * 100);
  }

  get preguntaActual(): Pregunta {
    return this.preguntas[this.indiceActual];
  }

  iniciarSimulador() {
    this.estado = 'jugando';
    this.indiceActual = 0;
    this.puntajeTotal = 0;
    this.indiceOpcionSeleccionada = null;
    this.mostrandoFeedback = false;
    this.respuestasUsuario = [];
  }

  seleccionarOpcion(index: number) {
    if (this.mostrandoFeedback) return;
    this.indiceOpcionSeleccionada = index;
  }

  manejarAccionBoton() {
    if (this.indiceOpcionSeleccionada === null) return;

    if (!this.mostrandoFeedback) {
      this.mostrandoFeedback = true;
      const puntos = this.preguntaActual.opciones[this.indiceOpcionSeleccionada].puntos;
      this.puntajeTotal += puntos;
      this.respuestasUsuario.push(this.indiceOpcionSeleccionada);
    } else {
      if (this.indiceActual < this.preguntas.length - 1) {
        this.indiceActual++;
        this.indiceOpcionSeleccionada = null;
        this.mostrandoFeedback = false;
      } else {
        this.estado = 'resultados';
      }
    }
  }

  obtenerClaseOpcion(indice: number, puntos: number): string {
    if (!this.mostrandoFeedback) {
      return this.indiceOpcionSeleccionada === indice ? 'seleccionada' : '';
    }
    
    if (puntos === 10) return 'es-correcta';
    if (this.indiceOpcionSeleccionada === indice && puntos !== 10) return 'es-incorrecta';
    return 'opacada';
  }

  esRespuestaCorrecta(): boolean {
    if (this.indiceOpcionSeleccionada === null) return false;
    return this.preguntaActual.opciones[this.indiceOpcionSeleccionada].puntos === 10;
  }

  esRespuestaCorrectaEnIndice(indice: number): boolean {
    if (indice >= this.respuestasUsuario.length) return false;
    return this.preguntas[indice].opciones[this.respuestasUsuario[indice]].puntos === 10;
  }

  get porcentajeFinal(): number {
    const maxPuntos = this.preguntas.length * 10;
    return Math.round((this.puntajeTotal / maxPuntos) * 100);
  }

  get esNivelAlto(): boolean {
    return this.porcentajeFinal >= 80;
  }

  get feedbackFinal(): string {
    if (this.esNivelAlto) {
      return '¡Felicitaciones! Comprendes a la perfección las normas de convivencia del archipiélago. Tus acciones garantizan que Galápagos siga siendo un paraíso natural.';
    } else {
      return 'Te recomendamos repasar nuestra sección de normativas. Recuerda que cada pequeña decisión impacta fuertemente en este frágil ecosistema. ¡Inténtalo de nuevo!';
    }
  }

  reiniciar() {
    this.estado = 'inicio';
  }
}