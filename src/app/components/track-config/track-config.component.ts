import { routes } from './../../app.routes';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Track } from '../../models/track.model';
import { FileImportExportService } from '../../services/file-import-export.service';
import { TrackService } from '../../services/track.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-track-config',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './track-config.component.html',
  styleUrls: ['./track-config.component.css']
})
export class TrackConfigComponent implements OnInit {
  currentTrack!: Track;
  userTracks: Track[] = [];
  isEditing: boolean = false;
  boardSize: string = '4x5';
  selectingStart: boolean = false;
  selectingEnd: boolean = false;

  constructor(
    public fileService: FileImportExportService,
    public trackService: TrackService,
    private router: Router
  ) {
    this.initializeNewTrack();
  }

  ngOnInit(): void {
    this.loadUserTracks();
  }

  goToGame(): void {
    this.router.navigate(['/game']);
  }

  initializeNewTrack(): void {
    const rows = 4;
    const cols = 5;
    const emptyBoard = Array(rows).fill(0).map(() => Array(cols).fill(0));

    this.currentTrack = {
      id: Date.now(),
      name: 'Nueva Pista 4x5',
      board: emptyBoard,
      start: { x: 0, y: 0 },
      end: { x: cols - 1, y: rows - 1 },
      createdBy: 'admin',
      createdAt: new Date()
    };
    this.selectingStart = false;
    this.selectingEnd = false;
  }

  loadUserTracks(): void {
    this.userTracks = this.trackService.getAll();
  }

  onCellAction(x: number, y: number): void {
    if (this.selectingStart) {
      this.setStartPoint(x, y);
      this.selectingStart = false;
      return;
    }

    if (this.selectingEnd) {
      this.setEndPoint(x, y);
      this.selectingEnd = false;
      return;
    }

    this.onCellClick(x, y);
  }

  onCellClick(x: number, y: number): void {
    this.currentTrack.board[y][x] = this.currentTrack.board[y][x] === 0 ? 1 : 0;
  }

  setStartPoint(x: number, y: number): void {
    this.currentTrack.start = { x, y };
  }

  setEndPoint(x: number, y: number): void {
    this.currentTrack.end = { x, y };
  }

  saveTrack(): void {
    if (!this.currentTrack.name.trim()) {
      alert('Por favor, ingresa un nombre para la pista');
      return;
    }

    if (this.currentTrack.board.length !== 4 || this.currentTrack.board[0].length !== 5) {
      alert('Solo se permiten pistas de tamaño 4x5');
      return;
    }

    if (!this.validateTrack()) {
      alert('La pista debe tener un camino válido desde el inicio hasta el final');
      return;
    }

    this.trackService.save({ ...this.currentTrack });
    this.userTracks = this.trackService.getAll();

    alert(`Pista "${this.currentTrack.name}" guardada correctamente ✅`);
    this.isEditing = false;
    this.initializeNewTrack();
  }

  validateTrack(): boolean {
    const start = this.currentTrack.start;
    const end = this.currentTrack.end;

    if (this.currentTrack.board[start.y][start.x] === 0 ||
        this.currentTrack.board[end.y][end.x] === 0) {
      return false;
    }

    return true;
  }

  deleteTrack(): void {
    if (confirm('¿Estás seguro de que deseas eliminar esta pista? Esta acción no se puede deshacer.')) {
      this.trackService.delete(this.currentTrack.id);
      this.userTracks = this.trackService.getAll();
      this.initializeNewTrack();
      this.isEditing = false;
    }
  }

  loadTrack(track: Track): void {
    this.currentTrack = { ...track };
    this.boardSize = '4x5';
    this.isEditing = true;
    this.selectingStart = false;
    this.selectingEnd = false;
  }

  async importFromFile(event: any): Promise<void> {
    try {
      const importedTrack = await this.fileService.importFromFile(event);

      if (this.validateImportedTrack(importedTrack)) {
        this.boardSize = '4x5';
        this.currentTrack = importedTrack;
        this.trackService.save(importedTrack);
        this.userTracks = this.trackService.getAll();
        this.isEditing = false;
        this.selectingStart = false;
        this.selectingEnd = false;

        alert(`Pista "${importedTrack.name}" importada y guardada correctamente ✅`);
      } else {
        alert('El archivo importado no tiene un formato válido');
      }
    } catch (error) {
      alert('Error al importar: ' + error);
    }
  }

  validateImportedTrack(track: any): boolean {
    const isValid4x5 = track &&
      track.name &&
      track.board &&
      track.board.length === 4 &&
      track.board[0] &&
      track.board[0].length === 5 &&
      track.start &&
      track.end;

    if (!isValid4x5) {
      alert('Solo se permiten pistas de tamaño 4x5');
      return false;
    }

    return isValid4x5;
  }

  exportToFile(): void {
    if (!this.currentTrack.name.trim()) {
      alert('La pista debe tener un nombre antes de exportar');
      return;
    }

    this.fileService.exportToFile(this.currentTrack);
  }

logout(): void {
  sessionStorage.removeItem('auth');
  this.router.navigate(['/login']);
}


}
