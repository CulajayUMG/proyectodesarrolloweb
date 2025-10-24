import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TrackConfigComponent } from './components/track-config/track-config.component';

const routes: Routes = [
  { path: 'admin/tracks', component: TrackConfigComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
