import { Injectable, signal } from '@angular/core';
import {
  Firestore,
  getFirestore,
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import { firebaseApp } from '../firebase';

export interface Review {
  id: string;
  nombre: string;
  categoria: string;
  sector: string;
  calificacion: number;
  comentario: string;
  fecha: string;
}

export interface NuevaReview {
  nombre: string;
  categoria: string;
  sector: string;
  calificacion: number;
  comentario: string;
}

@Injectable({ providedIn: 'root' })
export class ReviewsService {
  /** ¿Las reseñas se guardan en la nube (Firestore) o solo localmente? */
  readonly enLaNube = !!firebaseApp;

  /** Lista reactiva de reseñas (signal: se actualiza sola en zoneless). */
  readonly reviews = signal<Review[]>([]);

  private readonly storageKey = 'galapago_reviews';
  private db: Firestore | null = null;

  constructor() {
    if (firebaseApp) {
      this.db = getFirestore(firebaseApp);
      this.escucharFirestore();
    } else {
      this.reviews.set(this.cargarLocal());
    }
  }

  async agregar(data: NuevaReview): Promise<void> {
    const base = {
      nombre: data.nombre.trim() || 'Visitante',
      categoria: data.categoria,
      sector: data.sector,
      calificacion: data.calificacion,
      comentario: data.comentario.trim()
    };

    if (this.db) {
      await addDoc(collection(this.db, 'reviews'), {
        ...base,
        createdAt: serverTimestamp()
      });
      // La lista se actualiza sola vía onSnapshot.
      return;
    }

    // Respaldo local (sin backend configurado).
    const review: Review = { ...base, id: `${Date.now()}`, fecha: this.hoy() };
    const actualizadas = [review, ...this.reviews()];
    this.reviews.set(actualizadas);
    this.persistirLocal(actualizadas);
  }

  private escucharFirestore(): void {
    if (!this.db) return;
    const q = query(collection(this.db, 'reviews'), orderBy('createdAt', 'desc'));
    onSnapshot(
      q,
      snap => {
        const items = snap.docs.map(doc => {
          const d = doc.data() as Record<string, unknown>;
          const createdAt = d['createdAt'] as { toDate?: () => Date } | undefined;
          const fecha = createdAt?.toDate ? this.formatear(createdAt.toDate()) : '';
          return {
            id: doc.id,
            nombre: String(d['nombre'] ?? 'Visitante'),
            categoria: String(d['categoria'] ?? ''),
            sector: String(d['sector'] ?? ''),
            calificacion: Number(d['calificacion'] ?? 0),
            comentario: String(d['comentario'] ?? ''),
            fecha
          } as Review;
        });
        this.reviews.set(items);
      },
      error => console.error('Error escuchando reseñas de Firestore:', error)
    );
  }

  private cargarLocal(): Review[] {
    try {
      const guardadas = localStorage.getItem(this.storageKey);
      if (!guardadas) return this.reviewsIniciales();
      const parseadas = JSON.parse(guardadas);
      if (!Array.isArray(parseadas)) return this.reviewsIniciales();
      return parseadas as Review[];
    } catch {
      return this.reviewsIniciales();
    }
  }

  private persistirLocal(reviews: Review[]): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(reviews));
    } catch (error) {
      console.warn('No se pudieron guardar las reseñas localmente:', error);
    }
  }

  private hoy(): string {
    return this.formatear(new Date());
  }

  private formatear(fecha: Date): string {
    return fecha.toLocaleDateString('es-EC', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  private reviewsIniciales(): Review[] {
    return [
      {
        id: '1',
        nombre: 'María Fernanda',
        categoria: 'Comida',
        sector: 'San Cristóbal',
        calificacion: 5,
        comentario: 'Los mariscos en Puerto Baquerizo Moreno fueron frescos y la atención local muy amable. Recomiendo preguntar por platos del día.',
        fecha: '12 jun 2026'
      },
      {
        id: '2',
        nombre: 'Andrés',
        categoria: 'Actividades',
        sector: 'San Cristóbal',
        calificacion: 4,
        comentario: 'El tour a León Dormido vale muchísimo la pena. Conviene reservar con tiempo y llevar protección solar biodegradable.',
        fecha: '08 jun 2026'
      },
      {
        id: '3',
        nombre: 'Camila',
        categoria: 'Hotelería',
        sector: 'Santa Cruz',
        calificacion: 4,
        comentario: 'Me alojé cerca del malecón y fue práctico para caminar, comer y tomar tours temprano. Revisen si incluye agua filtrada.',
        fecha: '02 jun 2026'
      }
    ];
  }
}
