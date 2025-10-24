import { Injectable } from '@angular/core';
import { Track } from '../models/track.model';

@Injectable({
  providedIn: 'root'
})
export class TrackService {
  private storageKey = 'tracks';
  private isBrowser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';

  constructor() {
    if (this.isBrowser) {
      if (!localStorage.getItem(this.storageKey)) {
        const defaultTracks: Track[] = [
          // 🟩 Track 5 (tu pista original)
          {
            id: 1,
            name: 'Track 5',
            board: [
              [1, 0, 0, 0, 0],
              [1, 0, 0, 0, 0],
              [1, 0, 0, 0, 0],
              [1, 1, 1, 1, 1]
            ],
            start: { x: 0, y: 0 },
            end: { x: 4, y: 3 },
            createdBy: 'system',
            createdAt: new Date('2025-10-23T05:07:33.787Z')
          },
          // 🟦 Track 2
          {
  id: 2,
  name: 'Track 2',
  board: [
    [1, 1, 1, 1, 1],
    [0, 0, 0, 0, 1],
    [1, 1, 1, 0, 1],
    [1, 0, 0, 0, 1]
  ],
  start: { x: 0, y: 3 }, // esquina inferior izquierda
  end: { x: 4, y: 0 },   // esquina superior derecha
  createdBy: 'system',
  createdAt: new Date('2025-10-23T05:07:33.787Z')
},
          // 🟥 Track 3 (camino en forma de “L”)
          {
            id: 3,
            name: 'Track 3',
            board: [
              [1, 1, 1, 1, 1],
              [0, 0, 0, 0, 1],
              [0, 0, 0, 0, 1],
              [0, 0, 0, 0, 1]
            ],
            start: { x: 0, y: 0 },
            end: { x: 4, y: 3 },
            createdBy: 'system',
            createdAt: new Date('2025-10-23T05:07:33.787Z')
          },
          // 🟨 Track 4 (camino en “S”)
          {
            id: 4,
            name: 'Track 4',
            board: [
              [1, 1, 1, 1, 1],
              [1, 0, 0, 0, 0],
              [1, 1, 1, 1, 1],
              [0, 0, 0, 0, 1]
            ],
            start: { x: 0, y: 0 },
            end: { x: 4, y: 3 },
            createdBy: 'system',
            createdAt: new Date('2025-10-23T05:07:33.787Z')
          }
        ];

        localStorage.setItem(this.storageKey, JSON.stringify(defaultTracks));
        console.log('✅ Pistas iniciales cargadas en localStorage (4 disponibles)');
      }
    } else {
      console.warn('⚠️ localStorage no está disponible (probablemente en SSR o Vite build).');
    }
  }

  private createEmptyBoard(rows: number, cols: number): number[][] {
    return Array.from({ length: rows }, () => Array(cols).fill(0));
  }

  getAll(): Track[] {
    if (!this.isBrowser) return [];
    return JSON.parse(localStorage.getItem(this.storageKey) || '[]');
  }

  save(track: Track): void {
    if (!this.isBrowser) return;
    const tracks = this.getAll();
    const index = tracks.findIndex(t => t.id === track.id);
    if (index >= 0) {
      tracks[index] = track;
    } else {
      track.id = tracks.length ? Math.max(...tracks.map(t => t.id)) + 1 : 1;
      tracks.push(track);
    }
    localStorage.setItem(this.storageKey, JSON.stringify(tracks));
  }

  delete(id: number): void {
    if (!this.isBrowser) return;
    const tracks = this.getAll().filter(t => t.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(tracks));
  }

  clearAll(): void {
    if (!this.isBrowser) return;
    localStorage.removeItem(this.storageKey);
  }
}
