import { Injectable } from '@angular/core';
import { Track } from '../models/track.model';

@Injectable({
  providedIn: 'root'
})
export class FileImportExportService {

  constructor() { }

  exportToFile(track: Track): void {
    const dataStr = JSON.stringify(track);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

    const exportFileDefaultName = `pista_${track.name}_${new Date().getTime()}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  }

  // importFromFile(event: any): Promise<Track> {
  //   return new Promise((resolve, reject) => {
  //     const file = event.target.files[0];
  //     if (!file) {
  //       reject('No se seleccionó ningún archivo');
  //       return;
  //     }

  //     const reader = new FileReader();
  //     reader.onload = (e: any) => {
  //       try {
  //         const trackData = JSON.parse(e.target.result);
  //         resolve(trackData);
  //       } catch (error) {
  //         reject('Error al parsear el archivo: ' + error);
  //       }
  //     };
  //     reader.onerror = () => {
  //       reject('Error al leer el archivo');
  //     };
  //     reader.readAsText(file);
  //   });
  // }

importFromFile(event: any): Promise<Track> {
  return new Promise((resolve, reject) => {
    const file = event.target.files[0];
    if (!file) {
      reject('No se seleccionó ningún archivo');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      try {
        const trackData = JSON.parse(e.target.result);

        // Validar que sea 4x5
        if (trackData.board.length !== 4 || trackData.board[0].length !== 5) {
          reject('Solo se permiten pistas de tamaño 4x5');
          return;
        }

        resolve(trackData);
      } catch (error) {
        reject('Error al parsear el archivo: ' + error);
      }
    };
    reader.onerror = () => {
      reject('Error al leer el archivo');
    };
    reader.readAsText(file);
  });
}

}
