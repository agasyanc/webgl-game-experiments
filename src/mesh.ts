import { mat4, vec3 } from "gl-matrix";
import Object3D from "./object_3d";
import Geometry from "./geometry";
import Material from "./material";
import Light from "./light";

export default class Mesh extends Object3D {
  geometry: Geometry | null = null;
  material?: Material;

  color: vec3 = vec3.fromValues(0.1, 0.1, 0.1);
  opacity: number = 1;

  constructor() {
    super();
  }

  render(gl: WebGLRenderingContext, projection: mat4, view: mat4, lights: Light[] = [], modelMatrix: mat4 = mat4.create()) {
    if (!this.geometry || !this.material) return;
    this.material.use(gl, lights, this.color, this.opacity);

    const uModelMatrix = gl.getUniformLocation(this.material.program, "uModelMatrix");
    gl.uniformMatrix4fv(uModelMatrix, false, modelMatrix);

    // передача буфера вершин
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.geometry.vertices, gl.STATIC_DRAW);

    const aPosition = gl.getAttribLocation(this.material.program, "a_position");
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);

    // projection / view
    gl.uniformMatrix4fv(
      gl.getUniformLocation(this.material.program, "uProjectionMatrix"),
      false,
      projection,
    );
    gl.uniformMatrix4fv(
      gl.getUniformLocation(this.material.program, "uViewMatrix"),
      false,
      view,
    );

    gl.drawArrays(gl.TRIANGLES, 0, this.geometry.vertices.length / 3);

    super.render(gl, projection, view, lights);
  }
}
