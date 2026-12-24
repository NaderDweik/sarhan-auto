// Parts diagram: where each part sits on the drawing (viewBox 600 x 320) and where its leader line points. Pure data.

export const VIEW_W = 600;
export const VIEW_H = 320;

export interface Part {
  id: string;
  x: number; // tap target centre
  y: number;
  tx: number; // leader line end on the car
  ty: number;
  link?: 'tyre-tool' | 'warning-lights' | 'book';
}

export const PARTS: Part[] = [
  { id: 'air-filter', x: 120, y: 40, tx: 150, ty: 100 },
  { id: 'cabin-filter', x: 250, y: 40, tx: 300, ty: 100 },
  { id: 'wiper-blades', x: 400, y: 40, tx: 400, ty: 100 },
  { id: 'coolant', x: 50, y: 95, tx: 110, ty: 150 },
  { id: 'engine', x: 130, y: 125, tx: 150, ty: 130 },
  { id: 'battery', x: 70, y: 195, tx: 80, ty: 180, link: 'warning-lights' },
  { id: 'oil-filter', x: 100, y: 270, tx: 110, ty: 230 },
  { id: 'brake-pads', x: 230, y: 290, tx: 160, ty: 215, link: 'book' },
  { id: 'shock-absorbers', x: 330, y: 275, tx: 310, ty: 200 },
  { id: 'tyres', x: 520, y: 290, tx: 460, ty: 220, link: 'tyre-tool' },
];

// Position as a percentage of the drawing, for placing the tap targets.
export const place = (p: Part): { left: number; top: number } => ({
  left: Math.round((p.x / VIEW_W) * 1000) / 10,
  top: Math.round((p.y / VIEW_H) * 1000) / 10,
});
