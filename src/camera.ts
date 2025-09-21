import { mat4, vec3 } from "gl-matrix";
import Object3D from "./object_3d";

export default class Camera extends Object3D {
  private front: vec3 = vec3.fromValues(0, 0, 1);
  private right: vec3 = vec3.create();
  private up: vec3 = vec3.create();
  private worldUp: vec3 = vec3.fromValues(0, 1, 0);

  private viewMatrix: mat4 = mat4.create();
  private projectionMatrix: mat4 = mat4.create();

  private fov: number = 90;
  private aspect: number = 1.3;
  private near: number = 0.1;
  private far: number = 100;

  private pitch: number = 0;
  private yaw: number = -90; // смотрим вдоль -Z по умолчанию

  constructor() {
    super();
    this.updateCameraVectors();
    this.updateProjectionMatrix();
    this.updateViewMatrix();
  }

  private updateCameraVectors(): void {
    const yawRad = this.yaw * Math.PI / 180;
    const pitchRad = this.pitch * Math.PI / 180;

    // вычисляем фронт по углам
    this.front = vec3.fromValues(
      Math.cos(yawRad) * Math.cos(pitchRad),
      Math.sin(pitchRad),
      Math.sin(yawRad) * Math.cos(pitchRad)
    );
    vec3.normalize(this.front, this.front);

    // пересчитываем right и up
    vec3.cross(this.right, this.front, this.worldUp);
    vec3.normalize(this.right, this.right);

    vec3.cross(this.up, this.right, this.front);
    vec3.normalize(this.up, this.up);
  }

  private updateViewMatrix(): void {
    const target = vec3.create();
    vec3.add(target, this.position, this.front);
    mat4.lookAt(this.viewMatrix, this.position, target, this.up);
  }

  private updateProjectionMatrix(): void {
    mat4.perspective(
      this.projectionMatrix,
      this.fov * Math.PI / 180,
      this.aspect,
      this.near,
      this.far
    );
  }

  public moveForward(distance: number): void {
    vec3.scaleAndAdd(this.position, this.position, this.front, distance);
    this.updateViewMatrix();
  }

  public moveRight(distance: number): void {
    vec3.scaleAndAdd(this.position, this.position, this.right, distance);
    this.updateViewMatrix();
  }

  public moveUp(distance: number): void {
    vec3.scaleAndAdd(this.position, this.position, this.worldUp, distance);
    this.updateViewMatrix();
  }

  public rotate(deltaPitch: number, deltaYaw: number): void {
    this.pitch += deltaPitch;
    this.yaw += deltaYaw;

    // clamp pitch чтобы не перевернуться
    this.pitch = Math.max(-89, Math.min(89, this.pitch));

    this.updateCameraVectors();
    this.updateViewMatrix();
  }

  public setAspect(aspect: number): void {
    this.aspect = aspect;
    this.updateProjectionMatrix();
  }

  public getViewMatrix(): mat4 {
    return this.viewMatrix;
  }

  public getProjectionMatrix(): mat4 {
    return this.projectionMatrix;
  }

  public getPosition(): vec3 {
    return this.position;
  }

  public setPosition(position: vec3): void {
    this.position = position;
    this.updateViewMatrix();
  }
}
