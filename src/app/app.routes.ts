import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: 'inicio', loadComponent: () => import('./pages/inicio/inicio').then(m => m.InicioComponent) },
  { path: 'simulador', loadComponent: () => import('./pages/simulador/simulador').then(m => m.SimuladorComponent) },
  { path: 'respeto', loadComponent: () => import('./pages/normativas/normativas').then(m => m.NormativasComponent) },
  { path: 'galeria', loadComponent: () => import('./pages/galeria/galeria').then(m => m.GaleriaComponent) },
  { path: 'mapa', loadComponent: () => import('./pages/mapa/mapa').then(m => m.MapaComponent) },
  { path: 'ruta', loadComponent: () => import('./pages/ruta/ruta').then(m => m.RutaComponent) },
  { path: 'chatbot', loadComponent: () => import('./pages/chatbot/chatbot').then(m => m.ChatbotComponent) },
  { path: 'frases', loadComponent: () => import('./pages/frases/frases').then(m => m.FrasesComponent) },
  { path: 'reviews', loadComponent: () => import('./pages/reviews/reviews').then(m => m.ReviewsComponent) },
  { path: '', redirectTo: '/inicio', pathMatch: 'full' },
  { path: '**', redirectTo: '/inicio' }
];
