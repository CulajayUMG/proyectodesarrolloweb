import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(private router: Router) {}

  login(): void {
    // Credenciales simples de ejemplo
    const validUser = 'administrador';
    const validPass = 'AdminWeb25*';

    if (this.username === validUser && this.password === validPass) {
      sessionStorage.setItem('auth', 'true');
      this.router.navigate(['/admin/tracks']);
    } else {
      this.errorMessage = 'Usuario o contraseña incorrectos.';
    }
  }

    goToGame(): void {
    this.router.navigate(['/game']);
  }
}
