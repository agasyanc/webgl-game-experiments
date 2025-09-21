import Geometry from "./geometry";

function parseOBJ(text: string) {
  const objPositions = [[0, 0, 0]];
  const objTexcoords = [[0, 0]];
  const objNormals = [[0, 0, 0]];
  const objVertexData = [objPositions, objTexcoords, objNormals];

  const webglVertexData: number[][] = [[], [], []];

  function addVertex(vert: string) {
    const ptn = vert.split('/');
    ptn.forEach((objIndexStr, i) => {
      if (!objIndexStr) return;
      const objIndex = parseInt(objIndexStr);
      const index = objIndex + (objIndex >= 0 ? 0 : objVertexData[i].length);
      webglVertexData[i].push(...objVertexData[i][index]);
    });
  }

  const keywords: Record<string, (parts: string[]) => void> = {
    v(parts) {
      objPositions.push(parts.map(parseFloat));
    },
    vn(parts) {
      objNormals.push(parts.map(parseFloat));
    },
    vt(parts) {
      objTexcoords.push(parts.map(parseFloat));
    },
    f(parts) {
      const numTriangles = parts.length - 2;
      for (let tri = 0; tri < numTriangles; ++tri) {
        addVertex(parts[0]);
        addVertex(parts[tri + 1]);
        addVertex(parts[tri + 2]);
      }
    },
  };

  const keywordRE = /(\w*)(?: )*(.*)/;
  const lines = text.split('\n');
  for (const line of lines) {
    const m = keywordRE.exec(line.trim());
    if (!m || line === '' || line.startsWith('#')) continue;
    const [, keyword] = m;
    const parts = line.trim().split(/\s+/).slice(1);
    const handler = keywords[keyword];
    if (handler) {
      handler(parts);
    }
  }

  return {
    position: new Float32Array(webglVertexData[0]),
    texcoord: webglVertexData[1].length ? new Float32Array(webglVertexData[1]) : undefined,
    normal: webglVertexData[2].length ? new Float32Array(webglVertexData[2]) : undefined,
  };
}

export default class OBJLoader {
  static async load(url: string): Promise<Geometry> {
    const res = await fetch(url);
    const text = await res.text();

    const data = parseOBJ(text);

    return new Geometry(data.position, data.texcoord, data.normal);
  }
}
