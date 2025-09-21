// player.ts
import { mat4, vec3 } from "gl-matrix";
import Object3D from "./object_3d";
import Mesh from "./mesh";
import Light from "./light";

export default class Player extends Object3D {
  private velocity: vec3 = vec3.create();
  private isGrounded: boolean = true;

  private readonly GRAVITY: number = 9.8;
  private readonly BOUNCE: number = 0.5;
  private readonly GROUND_LEVEL: number = 0;
  private readonly FRICTION: number = 0.9;

  private mass: number;
  private jumpForce: number;

  private mesh?: Mesh;

  constructor() {
    super();
    this.mass = 2;
    this.jumpForce = 15 / this.mass;
  }

  setMesh(mesh:Mesh) {
    this.mesh = mesh;
  }

  setPosition(newPosition: vec3): void {
    vec3.copy(this.position, newPosition);
  }

  jump(): void {
    if (this.isGrounded) {
      this.velocity[1] = this.jumpForce;
      this.isGrounded = false;
    }
  }

  move(delta: vec3): void {
    this.velocity[0] = delta[0];
    this.velocity[2] = delta[2];
  }

  update(deltaTime: number): void {
    
    if (!this.isGrounded) {
      this.velocity[1] -= (this.GRAVITY * this.mass) * deltaTime;
    }

    // движение по XZ с трением
    this.position[0] += this.velocity[0] * deltaTime;
    this.position[2] += this.velocity[2] * deltaTime;
    this.velocity[0] *= this.FRICTION;
    this.velocity[2] *= this.FRICTION;

    // вертикаль
    this.position[1] += this.velocity[1] * deltaTime;

    // столкновение с землёй
    if (this.position[1] <= this.GROUND_LEVEL) {
      this.position[1] = this.GROUND_LEVEL;
      if (Math.abs(this.velocity[1]) > 1) {
        this.velocity[1] = -this.velocity[1] * this.BOUNCE;
        this.isGrounded = false;
      } else {
        this.velocity[1] = 0;
        this.isGrounded = true;
      }
    }
  }

  render(gl: WebGLRenderingContext, projectionMatrix: mat4, viewMatrix: mat4, lights: Light[] = []) {
    if (!this.mesh) return;
    const modelMatrix = mat4.create();
    mat4.translate(modelMatrix, modelMatrix, this.position);
    this.mesh.render(gl, projectionMatrix, viewMatrix, lights, modelMatrix);

    super.render(gl, projectionMatrix, viewMatrix, lights);
  }
}
