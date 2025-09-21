// material.ts
import { vec3 } from "gl-matrix";
import Light from "./light";

export default class Material {

  private vertexShader: WebGLShader;
  private fragmentShader: WebGLShader;
  program: WebGLProgram;

  constructor(
    gl: WebGLRenderingContext,
    vertexSource: string,
    fragmentSource: string
  ) {
    this.vertexShader = this.createShader(gl, gl.VERTEX_SHADER, vertexSource);
    this.fragmentShader = this.createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
    this.program = this.createProgram(gl, this.vertexShader, this.fragmentShader);
  }

  private createShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Could not create shader");

    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error("Shader compile error: " + gl.getShaderInfoLog(shader));
    }
    return shader;
  }

  private createProgram(gl: WebGLRenderingContext, vs: WebGLShader, fs: WebGLShader): WebGLProgram {
    const program = gl.createProgram();
    if (!program) throw new Error("Could not create program");

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error("Program link error: " + gl.getProgramInfoLog(program));
    }
    return program;
  }

  use(gl: WebGLRenderingContext, lights: Light[] = [], color:vec3 = vec3.create(), opacity:number = 1) {
    gl.useProgram(this.program);

    // цвет
    const uColorLoc = gl.getUniformLocation(this.program, "u_color");
    if (uColorLoc) gl.uniform3fv(uColorLoc, color);

    // свет
    const uLightPosLoc = gl.getUniformLocation(this.program, "u_lightPos");
    if (uLightPosLoc) {
      const flattened = new Float32Array(3 * 4); // NUM_LIGHTS = 4
      lights.forEach((light, i) => {
        flattened.set(light.position, i * 3);
      });
      gl.uniform3fv(uLightPosLoc, flattened);
    }

    // прозрачность
    const uOpacityLoc = gl.getUniformLocation(this.program, "u_opacity");
    if (uOpacityLoc) gl.uniform1f(uOpacityLoc, opacity);
  }

  getProgram() {
    return this.program;
  }
}
