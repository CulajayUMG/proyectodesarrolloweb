import { Routes } from '@angular/router';
import { GameComponent } from './components/game/game.component';
import { TrackConfigComponent } from './components/track-config/track-config.component';
import { LoginComponent } from './login/login.component';  // 👈 Importamos el nuevo componente de login
import { AuthGuard } from './guards/auth.guard';                      // 👈 Importamos el guard de autenticación

export const routes: Routes = [
  // Redirecciona la raíz al juego
  { path: '', redirectTo: '/game', pathMatch: 'full' },

  // Ruta del juego (pública)
  { path: 'game', component: GameComponent },

  // Ruta de login (pública)
  { path: 'login', component: LoginComponent },

  // Ruta del panel de administración (protegida)
  {
    path: 'admin/tracks',
    component: TrackConfigComponent,
    canActivate: [AuthGuard]   // 👈 Protegemos con el guard
  },

  // Ruta comodín (404 → redirige al juego)
  { path: '**', redirectTo: '/game' }
];
