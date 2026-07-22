import { Component, ChangeDetectorRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GoogleMapsModule } from '@angular/google-maps';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

// Definimos la estructura exacta para llenar el modal según tu diseño
interface InfoIsla {
  nombre: string;
  lat: number;
  lng: number;
  desc: string;
  costumbres: string[];
  comida: string[];
  fauna: { icono: string; texto: string }[];
  frases: { frase: string; significado: string }[];
  reglas: string[];
  monumentos: string[];
  festividades: string[];
}

@Component({
  selector: 'app-mapa',
  standalone: true,
  imports: [CommonModule, GoogleMapsModule, TranslatePipe],
  templateUrl: './mapa.html',
  styleUrl: './mapa.css'
})
export class MapaComponent {
  islaSeleccionada: InfoIsla | null = null;

  mapOptions: google.maps.MapOptions = {
    center: { lat: -0.5, lng: -90.5 },
    zoom: 7,
    mapTypeId: 'hybrid', // Vista satelital con etiquetas
    disableDefaultUI: false,
    zoomControl: true,
    streetViewControl: false
  };

  puntosDeInteres: InfoIsla[] = [
    { 
      nombre: 'Santa Cruz', 
      lat: -0.6301, 
      lng: -90.3638, 
      desc: '',
      costumbres: ['Centro cultural y comercial del archipiélago', 'Comunidad pesquera tradicional', 'Puerto Ayora: punto de encuentro multicultural'],
      comida: ['Encebollado de pescado', 'Ceviche de langosta', 'Bolones de verde', 'Tigrillo'],
      fauna: [{icono: '🐢', texto: 'Tortugas gigantes en El Chato'}, {icono: '🦎', texto: 'Iguanas terrestres'}, {icono: '🦭', texto: 'Lobos marinos en la bahía'}],
      frases: [{frase: '¡Qué chévere!', significado: '¡Qué genial!'}, {frase: 'Ñaño/ñaña', significado: 'Hermano/hermana (cariñoso)'}],
      reglas: ['Mantén distancia de 2 metros con la fauna', 'No alimentes a los animales', 'Camina solo por senderos marcados'],
      monumentos: ['Estación Científica Charles Darwin', 'Las Grietas - formación volcánica'],
      festividades: ['Fiestas de Puerto Ayora (Febrero)', 'Día de Galápagos (12 de Febrero)']
    },
    { 
      nombre: 'Isabela', 
      lat: -0.8293, 
      lng: -91.1000, 
      desc: '',
      costumbres: ['Vida tranquila y conectada a la naturaleza', 'Tradición cafetalera en las partes altas'],
      comida: ['Mariscos al carbón', 'Corviche'],
      fauna: [{icono: '🐧', texto: 'Pingüinos de Galápagos'}, {icono: '🦅', texto: 'Halcones de Galápagos'}],
      frases: [{frase: 'Caleta', significado: 'Casa u hogar'}],
      reglas: ['Prohibido extraer arena o conchas', 'Usa protector solar biodegradable'],
      monumentos: ['Muro de las Lágrimas', 'Volcán Sierra Negra'],
      festividades: ['Cantonización de Isabela (Marzo)']
    },
    { 
      nombre: 'San Cristóbal', 
      lat: -0.8995, 
      lng: -89.4900, 
      desc: '',
      costumbres: ['Capital provincial administrativa', 'Cultura surfera y pesquera'],
      comida: ['Empanadas de mariscos', 'Ceviche canchalagua'],
      fauna: [{icono: '🦭', texto: 'Colonia extensa de Lobos Marinos'}, {icono: '🐦', texto: 'Piqueros de patas azules'}],
      frases: [{frase: 'Chiro', significado: 'Sin dinero'}],
      reglas: ['Mantén la limpieza en el malecón', 'No uses flash al tomar fotografías'],
      monumentos: ['León Dormido (Kicker Rock)', 'Centro de Interpretación'],
      festividades: ['Cantonización de San Cristóbal (Febrero)']
    },
    { 
      nombre: 'Floreana', 
      lat: -1.2988, 
      lng: -90.4352, 
      desc: '',
      costumbres: ['Historias de los primeros colonos', 'Intercambio de correo tradicional'],
      comida: ['Pescado encocado'],
      fauna: [{icono: '🦩', texto: 'Flamencos rosados'}, {icono: '🐢', texto: 'Tortugas marinas'}],
      frases: [{frase: 'De ley', significado: 'Por supuesto / Claro que sí'}],
      reglas: ['Respeta las áreas de anidación', 'No introduzcas alimentos externos'],
      monumentos: ['Post Office Bay', 'Asilo de la Paz'],
      festividades: ['Descubrimiento de las islas (Marzo)']
    },
    { 
      nombre: 'Fernandina', 
      lat: -0.3725, 
      lng: -91.5517, 
      desc: '',
      costumbres: ['Isla prístina sin asentamientos humanos fijos', 'Conservación estricta'],
      comida: [], 
      fauna: [{icono: '🦎', texto: 'Grandes colonias de Iguanas Marinas'}, {icono: '🐦', texto: 'Cormoranes no voladores'}],
      frases: [],
      reglas: ['Visita permitida solo con guía certificado', 'Control estricto de cuarentena'],
      monumentos: ['Punta Espinosa'],
      festividades: []
    }
  ];

  constructor(private cdr: ChangeDetectorRef) {}

  abrirModal(isla: InfoIsla) {
    this.islaSeleccionada = isla;
    this.cdr.detectChanges();
  }

  cerrarModal() {
    this.islaSeleccionada = null;
  }

  @HostListener('document:keydown.escape')
  onEscapeKey() {
    if (this.islaSeleccionada) {
      this.cerrarModal();
    }
  }
}