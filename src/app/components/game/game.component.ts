// game.component.ts
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Track } from '../../models/track.model';
import { TrackService } from '../../services/track.service';

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './game.component.html',
  styleUrls: ['./game.component.css']
})
export class GameComponent implements OnInit {
  currentTrack: Track | null = null;
  userTracks: Track[] = [];
  movements: string[] = [];
  isExecuting: boolean = false;
  robot = { x: 0, y: 0, direction: 0 }; // 0=Arriba, 1=Derecha, 2=Abajo, 3=Izquierda
  currentMovementIndex: number = -1;
  executionStopped: boolean = false;
  message: string = 'Programa los movimientos del robot';
  showSuccessMessage: boolean = false;

  // Direcciones: 0=Arriba, 1=Derecha, 2=Abajo, 3=Izquierda
  directions = [
    { x: 0, y: -1 },  // Arriba (0)
    { x: 1, y: 0 },   // Derecha (1)
    { x: 0, y: 1 },   // Abajo (2)
    { x: -1, y: 0 }   // Izquierda (3)
  ];

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
    private trackService: TrackService
  ) {}

  ngOnInit(): void {
      if (typeof localStorage !== 'undefined' && !localStorage.getItem('tracks')) {
    this.trackService.getAll(); // esto ejecuta el constructor del servicio y crea las pistas iniciales
  }
    this.loadTracks();
    this.loadRandomTrack();
  }

  // loadTracks(): void {
  //   try {
  //     const savedTracks = localStorage.getItem('userTracks');
  //     if (savedTracks) {
  //       this.userTracks = JSON.parse(savedTracks);
  //     }
  //   } catch (error) {
  //     console.error('Error loading tracks:', error);
  //     this.userTracks = [];
  //   }
  // }

loadTracks(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      //const savedTracks = localStorage.getItem('userTracks');
      const savedTracks = localStorage.getItem('tracks');
      if (savedTracks) {
        this.userTracks = JSON.parse(savedTracks);
      }
    } else {
      console.warn('localStorage no está disponible');
      this.userTracks = [];
    }
  } catch (error) {
    console.error('Error loading tracks:', error);
    this.userTracks = [];
  }
}


  loadRandomTrack(): void {
    this.stopExecution();

    if (this.userTracks.length > 0) {
      const tracks4x5 = this.userTracks.filter(track =>
        track.board && track.board.length === 4 && track.board[0] && track.board[0].length === 5
      );

      if (tracks4x5.length > 0) {
        const randomIndex = Math.floor(Math.random() * tracks4x5.length);
        this.currentTrack = {...tracks4x5[randomIndex]};
        this.resetRobot();
        this.message = 'Programa los movimientos del robot';
      } else {
        this.currentTrack = null;
        this.message = 'No hay pistas 4x5 disponibles';
      }
    } else {
      this.currentTrack = null;
      this.message = 'No hay pistas disponibles';
    }
    this.cdr.detectChanges();
  }

  resetRobot(): void {
    if (!this.currentTrack) return;

    this.robot = {
      x: this.currentTrack.start.x,
      y: this.currentTrack.start.y,
      direction: 0  // Siempre comenzar mirando hacia arriba
    };
    this.movements = [];
    this.currentMovementIndex = -1;
    this.executionStopped = false;
    this.showSuccessMessage = false;
    this.message = 'Robot reiniciado. Programa los movimientos';
    this.cdr.detectChanges();
  }

  addMovement(type: string): void {
    if (this.isExecuting || !this.currentTrack) return;
    this.movements.push(type);
    this.message = `Movimiento añadido: ${this.getMovementName(type)}`;
  }

  async executeMovements(): Promise<void> {
    if (this.isExecuting || this.movements.length === 0 || !this.currentTrack) return;

    this.isExecuting = true;
    this.executionStopped = false;
    this.currentMovementIndex = -1;
    this.showSuccessMessage = false;
    this.message = 'Ejecutando movimientos...';
    this.cdr.detectChanges();

    try {
      for (let i = 0; i < this.movements.length; i++) {
        if (this.executionStopped) break;

        this.currentMovementIndex = i;
        const movement = this.movements[i];

        // Mostrar información del movimiento actual
        this.message = `Ejecutando: ${this.getMovementName(movement)} (${i + 1}/${this.movements.length})`;
        this.cdr.detectChanges();

        // Ejecutar el movimiento
        const movementValid = this.performMovement(movement);

        if (!movementValid) {
          this.message = `¡Movimiento bloqueado! No se puede avanzar hacia ${this.getDirectionName()}`;
        }

        // Forzar actualización de la UI
        this.cdr.detectChanges();

        // Pequeña pausa para visualizar el movimiento
        await this.delay(600);

        // Verificar si llegó al final
        if (this.robot.x === this.currentTrack!.end.x &&
            this.robot.y === this.currentTrack!.end.y) {
          this.showSuccess();
          break;
        }

        // Si es el último movimiento y no llegó al final
        if (i === this.movements.length - 1) {
          this.message = 'Secuencia completada pero no se llegó al destino';
        }
      }
    } catch (error) {
      console.error('Error ejecutando movimientos:', error);
      this.message = 'Error ejecutando movimientos';
    } finally {
      this.isExecuting = false;
      this.currentMovementIndex = -1;
      this.cdr.detectChanges();
    }
  }

  performMovement(movement: string): boolean {
    if (!this.currentTrack) return false;

    switch(movement) {
      case 'forward':
        const newX = this.robot.x + this.directions[this.robot.direction].x;
        const newY = this.robot.y + this.directions[this.robot.direction].y;

        // Verificar límites del tablero y camino válido
        if (newY >= 0 && newY < this.currentTrack.board.length &&
            newX >= 0 && newX < this.currentTrack.board[0].length &&
            this.currentTrack.board[newY][newX] === 1) {
          this.robot.x = newX;
          this.robot.y = newY;
          return true;
        } else {
          return false;
        }

      case 'left':
        this.robot.direction = (this.robot.direction + 3) % 4; // Girar izquierda
        return true;

      case 'right':
        this.robot.direction = (this.robot.direction + 1) % 4; // Girar derecha
        return true;

      default:
        return false;
    }
  }

  getMovementName(movement: string): string {
    switch(movement) {
      case 'forward': return 'Adelante';
      case 'left': return 'Girar Izquierda';
      case 'right': return 'Girar Derecha';
      default: return movement;
    }
  }

  getDirectionName(): string {
    const directions = ['Arriba', 'Derecha', 'Abajo', 'Izquierda'];
    return directions[this.robot.direction];
  }

  delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  showSuccess(): void {
    this.showSuccessMessage = true;
    this.message = '¡Felicitaciones, misión cumplida! 🎉';
    this.cdr.detectChanges();

    setTimeout(() => {
      alert('¡Felicitaciones, misión cumplida! 🎉');
    }, 300);
  }

  stopExecution(): void {
    this.executionStopped = true;
    this.isExecuting = false;
    this.currentMovementIndex = -1;
    this.message = 'Ejecución detenida';
    this.cdr.detectChanges();
  }

  resetGame(): void {
    this.stopExecution();
    if (this.currentTrack) {
      this.resetRobot();
    }
  }

  goToAdmin(): void {
    this.router.navigate(['/admin/tracks']);
  }

  loadNewTrack(): void {
    this.stopExecution();
    this.loadRandomTrack();
  }

  get totalTracks4x5(): number {
    return this.userTracks
      ? this.userTracks.filter(t => t.board && t.board.length === 4 && t.board[0].length === 5).length
      : 0;
  }

  removeMovement(index: number): void {
    if (this.isExecuting || !this.currentTrack) return;
    this.movements.splice(index, 1);
    this.message = 'Movimiento eliminado';
    this.cdr.detectChanges();
  }

  clearMovements(): void {
    if (this.isExecuting || !this.currentTrack) return;
    this.movements = [];
    this.message = 'Secuencia limpiada';
    this.cdr.detectChanges();
  }
}
