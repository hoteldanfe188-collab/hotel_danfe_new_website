/**
 * Flies the painted danfe across a canvas. The picture only shows folded wings, so the open wing
 * (wing.webp) was built from the picture's own feathers. Here it is drawn in thin strips along a
 * bending curve, which gives each beat a soft, feathery flex.
 *
 * All positions on the bird use the picture's own coordinates: 1455 x 2001.
 */
export const PICTURE = { w: 1455, h: 2001 };
export type Parts = { body: HTMLImageElement; head: HTMLImageElement; wing: HTMLImageElement; perched: HTMLImageElement };
export type Pose = {
  x: number; y: number;      // where the middle of the bird is, in canvas pixels
  size: number;              // width of the whole picture in canvas pixels
  mirror?: boolean;          // true to fly to the right
  tilt: number;              // extra lean in radians
  beat: number;              // position in the wing beat, in radians
  power: number;             // 0 glides, 1 beats fully
  land: number;              // 0 in flight, 1 perched exactly like the picture
};

const MIDDLE = { x: 700, y: 820 }, NECK = { x: 440, y: 385 };
const NEAR = { x: 590, y: 660 }, FAR = { x: 770, y: 610 };
const CHORD = norm(0.56, 0.83), UP = norm(0.83, -0.56);
const WING = { w: 1500, h: 820, span: 1490, scale: 0.8 };

function norm(x: number, y: number) { const l = Math.hypot(x, y); return { x: x / l, y: y / l }; }
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

export function loadParts(): Promise<Parts> {
  const names = ["body", "head", "wing", "perched"] as const;
  return Promise.all(names.map(async (n) => {
    const image = new Image();
    image.src = `/danfe/${n === "perched" && innerWidth < 700 ? "perched-small" : n}.webp`;
    await image.decode();
    return [n, image] as const;
  })).then((all) => Object.fromEntries(all) as Parts);
}

/** A darker copy, for the far wing and for the underside. */
export function shaded(image: HTMLImageElement, amount: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = image.naturalWidth; c.height = image.naturalHeight;
  const pen = c.getContext("2d")!;
  pen.drawImage(image, 0, 0);
  pen.globalCompositeOperation = "source-atop";
  pen.fillStyle = `rgba(16, 18, 48, ${amount})`;
  pen.fillRect(0, 0, c.width, c.height);
  return c;
}

function drawWing(pen: CanvasRenderingContext2D, top: CanvasImageSource, under: CanvasImageSource, imageWidth: number, imageHeight: number,
  root: { x: number; y: number }, near: boolean, pose: Pose, strips: number) {
  const open = 1 - ease(Math.min(1, pose.land * 1.15));
  if (open <= 0.02) return;
  const step = WING.span / strips, depth = near ? 0.62 : -0.62;
  let { x, y } = root;
  for (let i = 0; i < strips; i++) {
    const s = i / strips;
    // The tip follows the shoulder a little late, which is what makes the wing bend.
    const angle = mix(0.16, 0.12 + 1.02 * Math.sin(pose.beat - s * 1.15), pose.power) + s * 0.12;
    const lift = Math.sin(angle), out = Math.cos(angle) * depth;
    const ux = UP.x * lift - UP.x * out + CHORD.x * (0.10 + s * 0.20), uy = UP.y * lift - UP.y * out + CHORD.y * (0.10 + s * 0.20);
    const k = WING.scale * open;
    // Seen from above when the strip leans one way, from below when it leans the other.
    const facing = (ux * CHORD.y - uy * CHORD.x) * (near ? -1 : 1);
    const chord = mix(0.5, 1, open);
    pen.save();
    pen.transform(ux * k, uy * k, CHORD.x * chord, CHORD.y * chord, x, y);
    const sx = (i * step * imageWidth) / WING.w, sw = (step * imageWidth) / WING.w;
    pen.drawImage(facing > 0 ? top : under, sx, 0, Math.min(sw + 1.2, imageWidth - sx), imageHeight, 0, -70, step + 3, WING.h);
    pen.restore();
    x += ux * k * step; y += uy * k * step;
  }
}

export function createBird(parts: Parts, strips: number) {
  const far = shaded(parts.wing, 0.42), under = shaded(parts.wing, 0.6), w = parts.wing.naturalWidth, h = parts.wing.naturalHeight;
  return (pen: CanvasRenderingContext2D, pose: Pose) => {
    const scale = pose.size / PICTURE.w, sit = ease(pose.land);
    pen.save();
    pen.translate(pose.x, pose.y);
    pen.scale(pose.mirror ? -scale : scale, scale);
    // The body rises and falls against the beat.
    pen.translate(0, -Math.cos(pose.beat - 0.5) * 34 * pose.power * (1 - sit));
    pen.rotate(mix(-0.68 + pose.tilt, 0, sit));
    pen.translate(-MIDDLE.x, -MIDDLE.y);
    const picture = (image: HTMLImageElement) => pen.drawImage(image, 0, 0, PICTURE.w, PICTURE.h);
    const wings = 1 - Math.max(0, (pose.land - 0.72) / 0.28);
    pen.globalAlpha = wings;
    drawWing(pen, far, far, w, h, FAR, false, pose, strips);
    pen.globalAlpha = 1;
    if (pose.land < 1) {
      picture(parts.body);
      pen.save();
      pen.translate(NECK.x, NECK.y); pen.rotate(mix(0.42 - pose.tilt * 0.5, 0, sit)); pen.translate(-NECK.x, -NECK.y);
      picture(parts.head);
      pen.restore();
    }
    if (pose.land > 0.55) { pen.globalAlpha = Math.min(1, (pose.land - 0.55) / 0.4); picture(parts.perched); }
    pen.globalAlpha = wings;
    drawWing(pen, parts.wing, under, w, h, NEAR, true, pose, strips);
    pen.restore();
  };
}
