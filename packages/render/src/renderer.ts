import { autoDetectRenderer, Container } from 'pixi.js';
import type { Renderer } from 'pixi.js';

/** A PixiJS renderer without ticker plus its stage; the app loop decides when to render. */
export interface RenderSurface {
  readonly renderer: Renderer;
  readonly stage: Container;
  /** Size in CSS pixels. */
  readonly width: number;
  readonly height: number;
  resize(width: number, height: number): void;
  render(): void;
  destroy(): void;
}

export async function createRenderSurface(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
): Promise<RenderSurface> {
  const renderer = await autoDetectRenderer({
    canvas,
    width,
    height,
    background: '#1b1b1b',
    antialias: true,
    autoDensity: true,
    resolution: globalThis.devicePixelRatio || 1,
    preference: 'webgl',
  });
  const stage = new Container();
  return {
    renderer,
    stage,
    get width() {
      return renderer.screen.width;
    },
    get height() {
      return renderer.screen.height;
    },
    resize: (w, h) => renderer.resize(w, h),
    render: () => renderer.render({ container: stage }),
    destroy: () => {
      stage.destroy({ children: true });
      renderer.destroy();
    },
  };
}
