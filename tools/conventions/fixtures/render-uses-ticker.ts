export function start(app: { ticker: { add(fn: () => void): void } }): void {
  app.ticker.add(() => undefined);
}
