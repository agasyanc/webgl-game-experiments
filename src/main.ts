import Engine from './engine.ts';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <div>
    <div id="fps-display"></div>
    <canvas width="1600" height="1200" style="width:800px; height:600px"></canvas>
  </div>
`

const engine = new Engine(document.querySelector<HTMLCanvasElement>('canvas')!, document.getElementById('fps-display')!);
engine.start()
