/** Whether the browser lets a worker draw on a canvas of the page. In one that doesn't, what a worker would draw doesn't show. */
export const canDrawInWorker = () =>
  typeof Worker !== 'undefined' &&
  'transferControlToOffscreen' in HTMLCanvasElement.prototype;
