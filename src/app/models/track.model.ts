export interface Track {
  id: number;
  name: string;
  board: number[][];
  start: { x: number, y: number };
  end: { x: number, y: number };
  createdBy: string;
  createdAt: Date;
}
