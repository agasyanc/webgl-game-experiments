import { vec3 } from "gl-matrix";
import Camera from "./camera";
import Player from "./player";
import Scene from "./scene";
import Controller from "./controller";
import Light from "./light.ts";
import AssetLoader from "./asset_loader.ts";
import Mesh from "./mesh.ts";

export default class Engine {
  private gl: WebGLRenderingContext;
  private is_running: boolean = false;
  private animation_frame_id: number | null = null;
  private last_frame_time: number = 0;
  private scene: Scene;
  private camera: Camera;
  private player: Player;
  private controller: Controller;

  // For FPS calculation
  private frames_count: number = 0;
  private fps_update_interval: number = 500; // Update FPS display every 500ms
  private last_fps_update: number = 0;
  private current_fps: number = 0;

  // Fixed timestep for physics/logic updates
  private readonly FIXED_TIME_STEP: number = 1000 / 60; // 60 FPS
  private accumulated_time: number = 0;

  constructor(
    canvas: HTMLCanvasElement,
    private fps_display_element: HTMLElement,
  ) {
    const gl = canvas.getContext("webgl");


    if (!gl) {
      throw new Error("WebGL not supported");
    }
    this.gl = gl;

    this.setup();

    // Configure controls
    this.controller = new Controller();
    this.controller.mouseSensitivity = 0.002;
    this.controller.moveSpeed = 5.0;

    const camera = new Camera();
    this.camera = camera;
    camera.setAspect(canvas.width / canvas.height);
    camera.setPosition(vec3.fromValues(0, 1, 10));
    const scene = new Scene(camera);

    const loader = new AssetLoader(gl);
    
    const playerMesh = new Mesh();
    playerMesh.color = vec3.fromValues(1, 1, 0)

    const player = new Player();
    player.setMesh(playerMesh)
    this.player = player;
    scene.add(this.player);
    const l = new Light();
    l.position = vec3.fromValues(1, 1, 1)
    scene.add(l);

    this.scene = scene;

    const obj = new Mesh()
    obj.color = vec3.fromValues(1, 0, 0)
    loader.loadOBJ("sphere", 'models/test2.obj').then(
      (geometry) => {
        obj.geometry = geometry;
      },
    );
    scene.add(obj);
    

    loader.loadOBJ("cube", "/models/test.obj").then(
      (geometry) => {
        playerMesh.geometry = geometry;
      },
    );

    loader.loadMaterial("basic").then(
      (material) => {
        playerMesh.material = material;
        obj.material = material;
      },
    );
  }

  private setup() {
    const gl = this.gl;
    gl.clearColor(0.1, 0.1, 0.1, 1.0); // Set background color
    gl.enable(gl.DEPTH_TEST); // Enable depth testing
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
  }

  private clear() {
    const gl = this.gl;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }

  public start(): void {
    if (this.is_running) return;
    this.is_running = true;
    this.last_frame_time = performance.now();
    this.accumulated_time = 0;
    this.animation_frame_id = requestAnimationFrame((time) =>
      this.gameLoop(time),
    );
  }
  private gameLoop(currentTime: number): void {
    // Calculate frame time
    const frameTime =
      this.last_frame_time === 0
        ? this.FIXED_TIME_STEP
        : currentTime - this.last_frame_time;
    this.last_frame_time = currentTime;

    const maxFrameTime = 250;
    const clampedFrameTime = Math.min(frameTime, maxFrameTime);

    this.accumulated_time += clampedFrameTime;

    // Update controller
    this.controller.update(clampedFrameTime / 1000);

    // Fixed timestep updates
    while (this.accumulated_time >= this.FIXED_TIME_STEP) {
      this.updateLogic(this.FIXED_TIME_STEP / 1000);
      this.accumulated_time -= this.FIXED_TIME_STEP;
    }

    // Clear and render
    this.clear();
    this.scene.render(this.gl);

    // Update FPS counter
    this.updateFPS(currentTime);

    // Continue loop
    if (this.is_running) {
      this.animation_frame_id = requestAnimationFrame((time) =>
        this.gameLoop(time),
      );
    }
  }
  private updateLogic(deltaTime: number): void {
    // Create movement vector based on input
    const moveVector = vec3.create();

    vec3.add(
      moveVector,
      this.controller.getMovement(),
      vec3.fromValues(0, 0, 0),
    );

    // Normalize movement vector if there's movement
    if (vec3.length(moveVector) > 0) {
      vec3.normalize(moveVector, moveVector);
      // Scale by speed and delta time
      vec3.scale(moveVector, moveVector, this.controller.moveSpeed * deltaTime);
      this.player.move(moveVector);
    }

    // Handle jump
    if (this.controller.isKeyDown("Space")) {
      this.player.jump();
    }
    if (this.controller.isKeyDown('ArrowLeft')){
      this.player.move(vec3.fromValues(-10, 0, 0))
    }
    if (this.controller.isKeyDown('ArrowRight')){
      this.player.move(vec3.fromValues(10, 0, 0))
    }
    if (this.controller.isKeyDown('ArrowUp')){
      this.player.move(vec3.fromValues(0, 0, -10))
    }
    if (this.controller.isKeyDown('ArrowDown')){
      this.player.move(vec3.fromValues(0, 0, 10))
    }

    const pos = vec3.create()
    vec3.add(
      pos,
      this.camera.getPosition(),
      this.controller.getMovement(),
    )
    this.camera.setPosition(pos)

    // Update player physics
    this.player.update(deltaTime);
  }

  private updateFPS(currentTime: number): void {
    // Increment frame counter
    this.frames_count++;

    // Check if it's time to update the FPS display
    const elapsed = currentTime - this.last_fps_update;

    if (elapsed >= this.fps_update_interval) {
      // Calculate FPS
      this.current_fps = Math.round((this.frames_count / elapsed) * 1000);

      // Update FPS display
      if (this.fps_display_element) {
        this.fps_display_element.textContent = `FPS: ${this.current_fps}`;
      }

      // Reset counters
      this.frames_count = 0;
      this.last_fps_update = currentTime;
    }
  }

  stop(): void {
    if (!this.is_running) return; // If already stopped, do nothing
    this.is_running = false;

    if (this.animation_frame_id !== null) {
      cancelAnimationFrame(this.animation_frame_id); // Cancel the loop
      this.animation_frame_id = null;
    }
  }
}
