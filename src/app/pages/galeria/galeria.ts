import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

interface RecursoGaleria {
  titulo: string;
  descripcion: string;
  etiqueta: string;
  imagenes: string[]; // Ahora es un arreglo para soportar el slider
}

@Component({
  selector: 'app-galeria',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: './galeria.html',
  styleUrl: './galeria.css'
})
export class GaleriaComponent {
  recursos: RecursoGaleria[] = [
    {
      titulo: 'Tortugas Gigantes',
      etiqueta: 'Vida Silvestre',
      descripcion: 'Símbolo indiscutible de las islas. Estas majestuosas criaturas pueden vivir más de 100 años y pesan hasta 400 kg. Se las puede observar caminando lentamente en las zonas altas de Santa Cruz e Isabela.',
      imagenes: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSp3rqkz2pBP8XOzD_7KiPRzMQ8BFjm7xslXA&s',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSBnRYdTEZYQ5NMDCTKPxMZFDXydxOogtvkKA&s'
      ]
    },
    {
      titulo: 'Iguanas Marinas',
      etiqueta: 'Especies Únicas',
      descripcion: 'La única especie de iguana en el mundo que ha aprendido a nadar y bucear para alimentarse de algas marinas. Su color oscuro les ayuda a absorber el calor del sol después de bucear en aguas frías.',
      imagenes: [
        'https://upload.wikimedia.org/wikipedia/commons/f/ff/Marine-Iguana-Espanola.jpg',
        'https://cdn0.ecologiaverde.com/es/posts/6/0/1/iguana_marina_caracteristicas_alimentacion_y_donde_vive_4106_1200.jpg'
      ]
    },
    {
      titulo: 'Piqueros de Patas Azules',
      etiqueta: 'Aves',
      descripcion: 'Famosos por sus vibrantes patas azules, las cuales juegan un papel crucial en su danza de apareamiento. Son excelentes pescadores y suelen anidar directamente en el suelo.',
      imagenes: [
        'https://multimedia20stg.blob.core.windows.net/especiesreduced/20090616_07780.jpg',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSyGibpOlpDhxlcosfiV6dWf_CeqNKw4EV51g&s'
      ]
    },
    {
      titulo: 'Lobos Marinos',
      etiqueta: 'Vida Silvestre',
      descripcion: 'Animales extremadamente sociales, juguetones y curiosos. Es muy común encontrarlos descansando en las playas, malecones y muelles compartiendo el espacio con los locales.',
      imagenes: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqzUD4KIQFTkol8ZrEhyzNNCeAJ13sfvw-qg&s',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRspgFdZMh1yqKaF5lUKgJT4R_WSMYci9VZ6w&s'
      ]
    },
    {
      titulo: 'Paisajes Volcánicos',
      etiqueta: 'Naturaleza',
      descripcion: 'El archipiélago es de origen volcánico. Islas como Bartolomé ofrecen paisajes lunares espectaculares, con conos de lava negra, roja y verde que contrastan con el océano azul.',
      imagenes: [
        'https://happygringo.com/wp-content/uploads/2021/01/volcan-chico.jpg',
        'https://i0.wp.com/ecuadorgalapagosinfo.com/wp-content/uploads/2020/01/leon-dormido-2.jpg?resize=800%2C600&ssl=1'
      ]
    },
    {
      titulo: 'Piqueros de Nazca',
      etiqueta: 'Vida Silvestre',
      descripcion: 'Aves marinas de gran tamaño con plumaje blanco y negro. Se distinguen por su pico naranja y su antifaz oscuro. Anidan en colonias en los acantilados de las islas más remotas del archipiélago.',
      imagenes: [
        'https://datazone.darwinfoundation.org/images/checklist/NazcaBoobyHembraMachoDAnchundiaIslaDaphneMajor.jpg',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS3I8Tq91oWQAF3YULd0AAAOMA0XZl6TKgjWw&s'
      ]
    },
    {
      titulo: 'Albatros Ondeante',
      etiqueta: 'Vida Silvestre',
      descripcion: 'El ave más grande de Galápagos, con una envergadura de hasta 2.5 metros. Famoso por su elaborada danza de cortejo, anida exclusivamente en la Isla Española entre abril y diciembre.',
      imagenes: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJFeqAT9qovtStBclV7TnRg-LFmbieuwGufg&s',
        'https://thumbs.dreamstime.com/b/albatross-phoebastria-irrorata-ondeando-en-las-gal%C3%A1pagos-un-ondeado-volando-208543476.jpg'
      ]
    },
  ];

  itemActivo: RecursoGaleria | null = null;
  imagenActivaIndex: number = 0;

  abrirModal(item: RecursoGaleria) {
    this.itemActivo = item;
    this.imagenActivaIndex = 0;
    document.body.style.overflow = 'hidden';
  }

  cerrarModal() {
    this.itemActivo = null;
    document.body.style.overflow = 'auto';
  }

  siguienteImagen(event: Event) {
    event.stopPropagation();
    if (this.itemActivo) {
      this.imagenActivaIndex = (this.imagenActivaIndex + 1) % this.itemActivo.imagenes.length;
    }
  }

  anteriorImagen(event: Event) {
    event.stopPropagation();
    if (this.itemActivo) {
      this.imagenActivaIndex = (this.imagenActivaIndex - 1 + this.itemActivo.imagenes.length) % this.itemActivo.imagenes.length;
    }
  }

  seleccionarImagen(index: number, event: Event) {
    event.stopPropagation();
    this.imagenActivaIndex = index;
  }
}