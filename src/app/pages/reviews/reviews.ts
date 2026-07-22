import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { AuthService } from '../../core/services/auth.service';
import { ReviewsService, Review } from '../../core/services/reviews.service';
import { ContentFilterService } from '../../core/services/content-filter.service';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  template: `
    <div class="reviews-wrapper">
      <section class="header-section">
        <span class="eyebrow">{{ 'Comunidad GalapaGo!' | translate }}</span>
        <h2>{{ 'Opiniones de visitantes' | translate }}</h2>
        <p>{{ 'Comparte y consulta experiencias reales sobre comida, sectores, hotelería, transporte y actividades en Galápagos.' | translate }}</p>
      </section>

      <section class="summary-band">
        <div>
          <strong>{{ promedioGeneral }}</strong>
          <span>{{ 'Promedio general' | translate }}</span>
        </div>
        <div>
          <strong>{{ totalReviews }}</strong>
          <span>{{ 'Opiniones registradas' | translate }}</span>
        </div>
        <div>
          <strong>{{ categoriaMasComentada }}</strong>
          <span>{{ 'Tema más comentado' | translate }}</span>
        </div>
      </section>

      <div class="reviews-layout">
        <div class="left-col">
          @if (auth.habilitado && !auth.listo()) {
            <div class="review-form estado-cargando">
              <div class="spinner"></div>
              <p>{{ 'Cargando…' | translate }}</p>
            </div>
          } @else if (auth.habilitado && !auth.estaAutenticado) {
            <!-- Barrera de login: hay que iniciar sesión para comentar -->
            <form class="review-form auth-card" (ngSubmit)="enviarAuth()">
              <h3>{{ (modoAuth() === 'login' ? 'Inicia sesión para opinar' : 'Crea tu cuenta') | translate }}</h3>
              <p class="auth-sub">{{ 'Publicar una opinión requiere una cuenta. Es rápido y gratuito.' | translate }}</p>

              <div class="auth-tabs">
                <button type="button" [class.activo]="modoAuth() === 'login'" (click)="cambiarModo('login')">{{ 'Iniciar sesión' | translate }}</button>
                <button type="button" [class.activo]="modoAuth() === 'registro'" (click)="cambiarModo('registro')">{{ 'Registrarse' | translate }}</button>
              </div>

              @if (modoAuth() === 'registro') {
                <label>
                  {{ 'Nombre' | translate }}
                  <input type="text" name="authNombre" [(ngModel)]="authNombre" maxlength="40" [placeholder]="'Ej. Pamela' | translate">
                </label>
              }

              <label>
                {{ 'Correo electrónico' | translate }}
                <input type="email" name="authEmail" [(ngModel)]="authEmail" required autocomplete="email" placeholder="tucorreo@ejemplo.com">
              </label>

              <label>
                {{ 'Contraseña' | translate }}
                <input type="password" name="authPassword" [(ngModel)]="authPassword" required minlength="6" [autocomplete]="modoAuth() === 'login' ? 'current-password' : 'new-password'" placeholder="••••••••">
              </label>

              @if (errorAuth()) {
                <p class="auth-error">{{ errorAuth() | translate }}</p>
              }

              <button class="btn-primary" type="submit" [disabled]="cargandoAuth()">
                {{ (cargandoAuth() ? 'Procesando…' : (modoAuth() === 'login' ? 'Entrar' : 'Crear cuenta')) | translate }}
              </button>
            </form>
          } @else {
            <!-- Usuario autenticado (o modo local sin backend): formulario de opinión -->
            <form class="review-form" (ngSubmit)="guardarReview()">
              <div class="form-top">
                <h3>{{ 'Escribe tu opinión' | translate }}</h3>
                @if (auth.habilitado) {
                  <span class="sesion-chip">👤 {{ auth.nombreUsuario }} · <button type="button" (click)="cerrarSesion()">{{ 'Salir' | translate }}</button></span>
                }
              </div>

              @if (!auth.habilitado) {
                <label>
                  {{ 'Nombre' | translate }}
                  <input type="text" name="nombre" [(ngModel)]="nuevoReview.nombre" maxlength="40" [placeholder]="'Ej. Pamela' | translate">
                </label>
              }

              <div class="form-row">
                <label>
                  {{ 'Categoría' | translate }}
                  <select name="categoria" [(ngModel)]="nuevoReview.categoria" required>
                    @for (categoria of categorias; track categoria) {
                      <option [value]="categoria">{{ categoria | translate }}</option>
                    }
                  </select>
                </label>

                <label>
                  {{ 'Isla o sector' | translate }}
                  <select name="sector" [(ngModel)]="nuevoReview.sector" required>
                    @for (sector of sectores; track sector) {
                      <option [value]="sector">{{ sector | translate }}</option>
                    }
                  </select>
                </label>
              </div>

              <div class="rating-field">
                <span>{{ 'Calificación' | translate }}</span>
                <div class="stars" role="radiogroup" aria-label="Calificación">
                  @for (estrella of estrellas; track estrella) {
                    <button
                      type="button"
                      [class.activa]="estrella <= nuevoReview.calificacion"
                      (click)="nuevoReview.calificacion = estrella"
                      [attr.aria-label]="estrella + ' estrellas'">
                      ★
                    </button>
                  }
                </div>
              </div>

              <label>
                {{ 'Comentario' | translate }}
                <textarea
                  name="comentario"
                  [(ngModel)]="nuevoReview.comentario"
                  required
                  minlength="8"
                  maxlength="280"
                  [placeholder]="'Cuenta qué recomiendas, qué mejorarías o qué deben saber otros viajeros.' | translate"></textarea>
              </label>

              @if (errorEnvio()) {
                <p class="auth-error">{{ errorEnvio() | translate }}</p>
              }

              <button class="btn-primary" type="submit" [disabled]="!formularioValido || enviando()">
                {{ (enviando() ? 'Publicando…' : 'Publicar opinión') | translate }}
              </button>
            </form>
          }
        </div>

        <section class="reviews-panel">
          <div class="panel-header">
            <h3>{{ 'Reseñas' | translate }}</h3>
            <div class="filters">
              <select [(ngModel)]="filtroCategoria" name="filtroCategoria">
                <option value="Todas">{{ 'Todas' | translate }}</option>
                @for (categoria of categorias; track categoria) {
                  <option [value]="categoria">{{ categoria | translate }}</option>
                }
              </select>
              <select [(ngModel)]="filtroSector" name="filtroSector">
                <option value="Todos">{{ 'Todos los sectores' | translate }}</option>
                @for (sector of sectores; track sector) {
                  <option [value]="sector">{{ sector | translate }}</option>
                }
              </select>
            </div>
          </div>

          @if (reviewsFiltrados.length === 0) {
            <div class="empty-state">{{ 'Aún no hay opiniones para estos filtros.' | translate }}</div>
          }

          @for (review of reviewsFiltrados; track review.id) {
            <article class="review-card">
              <div class="review-top">
                <div>
                  <h4>{{ review.nombre }}</h4>
                  <p>{{ review.categoria }} · {{ review.sector }}</p>
                </div>
                <span class="rating">{{ pintarEstrellas(review.calificacion) }}</span>
              </div>
              <p class="comment">{{ review.comentario }}</p>
              <time>{{ review.fecha }}</time>
            </article>
          }
        </section>
      </div>
    </div>
  `,
  styles: [`
    .reviews-wrapper { max-width: 1180px; margin: 0 auto; padding: 2rem 1rem; font-family: 'Segoe UI', system-ui, sans-serif; color: #1e293b; }
    .header-section { text-align: center; margin-bottom: 1.5rem; }
    .eyebrow { display: inline-block; color: #0f766e; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.8rem; margin-bottom: 0.5rem; }
    .header-section h2 { font-size: 2.4rem; margin: 0 0 0.75rem 0; color: #102a43; }
    .header-section p { max-width: 760px; margin: 0 auto; color: #64748b; line-height: 1.6; font-size: 1.05rem; }

    .summary-band { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; background: #cbd5e1; border: 1px solid #cbd5e1; border-radius: 8px; overflow: hidden; margin: 2rem 0; }
    .summary-band div { background: white; padding: 1.25rem; text-align: center; }
    .summary-band strong { display: block; font-size: 1.8rem; color: #0f766e; line-height: 1; margin-bottom: 0.35rem; }
    .summary-band span { color: #64748b; font-weight: 600; font-size: 0.9rem; }

    .reviews-layout { display: grid; grid-template-columns: 380px 1fr; gap: 1.5rem; align-items: start; }
    .left-col { position: sticky; top: 92px; }
    .review-form, .reviews-panel { background: white; border: 1px solid #e2e8f0; border-radius: 8px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06); }
    .review-form { padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
    .review-form h3, .reviews-panel h3 { margin: 0; color: #0f172a; }
    label { display: flex; flex-direction: column; gap: 0.45rem; color: #334155; font-weight: 700; font-size: 0.92rem; }
    input, select, textarea { width: 100%; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0.8rem 0.9rem; font: inherit; background: #f8fafc; color: #1e293b; outline: none; box-sizing: border-box; }
    input:focus, select:focus, textarea:focus { border-color: #0d9488; background: white; box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.12); }
    textarea { min-height: 120px; resize: vertical; line-height: 1.5; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem; }

    .rating-field { display: flex; justify-content: space-between; align-items: center; gap: 1rem; color: #334155; font-weight: 700; }
    .stars { display: flex; gap: 0.2rem; }
    .stars button { width: 34px; height: 34px; border: none; background: transparent; color: #cbd5e1; font-size: 1.6rem; line-height: 1; cursor: pointer; transition: color 0.2s, transform 0.2s; }
    .stars button:hover, .stars button.activa { color: #f59e0b; transform: translateY(-1px); }
    .btn-primary { border: none; border-radius: 8px; background: #0d9488; color: white; padding: 0.9rem 1.2rem; font-weight: 800; cursor: pointer; transition: background 0.2s, transform 0.2s; }
    .btn-primary:hover:not(:disabled) { background: #0f766e; transform: translateY(-1px); }
    .btn-primary:disabled { background: #cbd5e1; cursor: not-allowed; }

    /* Autenticación */
    .form-top { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
    .sesion-chip { font-size: 0.8rem; font-weight: 600; color: #0f766e; background: #f0fdfa; border: 1px solid #99f6e4; padding: 0.3rem 0.6rem; border-radius: 20px; white-space: nowrap; }
    .sesion-chip button { background: none; border: none; color: #b91c1c; font-weight: 700; cursor: pointer; padding: 0; font-size: 0.8rem; }
    .auth-card .auth-sub { margin: 0; color: #64748b; font-size: 0.9rem; line-height: 1.4; }
    .auth-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 0.25rem; background: #f1f5f9; padding: 0.25rem; border-radius: 10px; }
    .auth-tabs button { border: none; background: transparent; padding: 0.6rem; border-radius: 8px; font-weight: 700; color: #64748b; cursor: pointer; transition: all 0.2s; }
    .auth-tabs button.activo { background: white; color: #0f766e; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .auth-error { margin: 0; color: #b91c1c; background: #fef2f2; border: 1px solid #fecaca; padding: 0.6rem 0.8rem; border-radius: 8px; font-size: 0.88rem; font-weight: 600; }
    .estado-cargando { align-items: center; text-align: center; color: #64748b; }
    .spinner { width: 34px; height: 34px; border: 4px solid #cbd5e1; border-top-color: #0d9488; border-radius: 50%; animation: girar 0.8s linear infinite; }
    @keyframes girar { to { transform: rotate(360deg); } }

    .reviews-panel { padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem; }
    .panel-header { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }
    .filters { display: flex; gap: 0.75rem; }
    .filters select { min-width: 170px; padding: 0.65rem 0.8rem; }
    .empty-state { border: 1px dashed #cbd5e1; border-radius: 8px; padding: 2rem; text-align: center; color: #64748b; background: #f8fafc; }

    .review-card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 1rem; background: #ffffff; }
    .review-top { display: flex; justify-content: space-between; gap: 1rem; align-items: start; margin-bottom: 0.75rem; }
    .review-top h4 { margin: 0 0 0.25rem 0; color: #0f172a; }
    .review-top p { margin: 0; color: #64748b; font-size: 0.9rem; }
    .rating { color: #f59e0b; white-space: nowrap; letter-spacing: 0.05em; }
    .comment { margin: 0 0 0.8rem 0; color: #334155; line-height: 1.55; }
    time { color: #94a3b8; font-size: 0.82rem; font-weight: 600; }

    @media (max-width: 860px) {
      .reviews-layout { grid-template-columns: 1fr; }
      .left-col { position: static; }
      .summary-band { grid-template-columns: 1fr; }
    }

    @media (max-width: 560px) {
      .header-section h2 { font-size: 1.9rem; }
      .form-row, .filters { grid-template-columns: 1fr; display: grid; width: 100%; }
      .panel-header { align-items: stretch; }
    }
  `]
})
export class ReviewsComponent {
  categorias = ['Comida', 'Hotelería', 'Sectores', 'Transporte', 'Actividades', 'Cultura local'];
  sectores = ['San Cristóbal', 'Santa Cruz', 'Isabela', 'Floreana', 'Puerto Ayora', 'Puerto Baquerizo Moreno'];
  estrellas = [1, 2, 3, 4, 5];
  filtroCategoria = 'Todas';
  filtroSector = 'Todos';

  nuevoReview = {
    nombre: '',
    categoria: 'Comida',
    sector: 'San Cristóbal',
    calificacion: 5,
    comentario: ''
  };

  // Estado de UI (signals: reactivos en modo zoneless)
  readonly enviando = signal(false);
  readonly errorEnvio = signal('');

  // Estado del panel de autenticación
  readonly modoAuth = signal<'login' | 'registro'>('login');
  readonly cargandoAuth = signal(false);
  readonly errorAuth = signal('');
  authEmail = '';
  authPassword = '';
  authNombre = '';

  constructor(
    public auth: AuthService,
    private reviewsService: ReviewsService,
    private contentFilter: ContentFilterService
  ) {}

  get formularioValido(): boolean {
    return this.nuevoReview.comentario.trim().length >= 8 && this.nuevoReview.calificacion > 0;
  }

  get totalReviews(): number {
    return this.reviewsService.reviews().length;
  }

  get reviewsFiltrados(): Review[] {
    return this.reviewsService.reviews().filter(review => {
      const categoriaOk = this.filtroCategoria === 'Todas' || review.categoria === this.filtroCategoria;
      const sectorOk = this.filtroSector === 'Todos' || review.sector === this.filtroSector;
      return categoriaOk && sectorOk;
    });
  }

  get promedioGeneral(): string {
    const reviews = this.reviewsService.reviews();
    if (reviews.length === 0) return '0.0';
    const total = reviews.reduce((suma, review) => suma + review.calificacion, 0);
    return (total / reviews.length).toFixed(1);
  }

  get categoriaMasComentada(): string {
    const reviews = this.reviewsService.reviews();
    if (reviews.length === 0) return 'N/A';
    const conteo = reviews.reduce<Record<string, number>>((acc, review) => {
      acc[review.categoria] = (acc[review.categoria] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(conteo).sort((a, b) => b[1] - a[1])[0][0];
  }

  async guardarReview() {
    if (!this.formularioValido || this.enviando()) return;
    // Barrera: si hay backend, exigir sesión iniciada.
    if (this.auth.habilitado && !this.auth.estaAutenticado) return;

    // Filtro de lenguaje ofensivo: bloquear y pedir reformular.
    if (this.contentFilter.esOfensivo(this.nuevoReview.comentario) ||
        this.contentFilter.esOfensivo(this.nuevoReview.nombre)) {
      this.errorEnvio.set('Tu opinión contiene lenguaje ofensivo. Por favor, reescríbela de forma respetuosa.');
      return;
    }

    this.enviando.set(true);
    this.errorEnvio.set('');
    try {
      await this.reviewsService.agregar({
        nombre: this.auth.habilitado ? this.auth.nombreUsuario : this.nuevoReview.nombre,
        categoria: this.nuevoReview.categoria,
        sector: this.nuevoReview.sector,
        calificacion: this.nuevoReview.calificacion,
        comentario: this.nuevoReview.comentario
      });
      this.nuevoReview = { nombre: '', categoria: 'Comida', sector: 'San Cristóbal', calificacion: 5, comentario: '' };
    } catch (error) {
      console.error('Error publicando reseña:', error);
      this.errorEnvio.set('No se pudo publicar tu opinión. Inténtalo de nuevo.');
    } finally {
      this.enviando.set(false);
    }
  }

  cambiarModo(modo: 'login' | 'registro') {
    this.modoAuth.set(modo);
    this.errorAuth.set('');
  }

  async enviarAuth() {
    const email = this.authEmail.trim();
    if (!email || this.authPassword.length < 6) {
      this.errorAuth.set('Ingresa un correo válido y una contraseña de al menos 6 caracteres.');
      return;
    }

    this.cargandoAuth.set(true);
    this.errorAuth.set('');
    try {
      if (this.modoAuth() === 'registro') {
        await this.auth.registrar(email, this.authPassword, this.authNombre);
      } else {
        await this.auth.iniciarSesion(email, this.authPassword);
      }
      this.authEmail = '';
      this.authPassword = '';
      this.authNombre = '';
    } catch (error) {
      this.errorAuth.set(this.auth.traducirError(error));
    } finally {
      this.cargandoAuth.set(false);
    }
  }

  async cerrarSesion() {
    await this.auth.cerrarSesion();
  }

  pintarEstrellas(calificacion: number): string {
    return '★'.repeat(calificacion) + '☆'.repeat(5 - calificacion);
  }
}
