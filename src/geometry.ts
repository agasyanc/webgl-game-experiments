export default class Geometry {
  vertices: Float32Array;
  texcoords?: Float32Array;
  normals?: Float32Array;

  constructor(vertices: Float32Array, texcoords?: Float32Array, normals?: Float32Array) {
    this.vertices = vertices;
    this.texcoords = texcoords;
    this.normals = normals;
  }
}