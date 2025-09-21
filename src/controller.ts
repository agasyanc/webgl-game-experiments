import { vec2, vec3, quat, mat4 } from 'gl-matrix';

export default class Controller {
    // Input states
    private keys = new Map<string, boolean>();
    private mouseDelta = vec2.create();
    private mouseButtons = new Map<number, boolean>();
    private gamepads = new Map<number, Gamepad>();

    // Camera & movement vectors
    private movement = vec3.create();
    private rotation = quat.create();
    private viewDir = vec3.fromValues(0, 0, -1);
    private right = vec3.create();
    private up = vec3.fromValues(0, 1, 0);

    // Camera & movement settings
    public mouseSensitivity = 0.002;
    public gamepadDeadzone = 0.1;
    public moveSpeed = 5;

    constructor() {
        this.setupEvents();
    }

    private setupEvents() {
        window.addEventListener('keydown', e => this.keys.set(e.code, true));
        window.addEventListener('keyup', e => this.keys.set(e.code, false));
        

        window.addEventListener('mousemove', e => {
            // if (document.pointerLockElement) {
                vec2.set(this.mouseDelta, e.movementX * this.mouseSensitivity, e.movementY * this.mouseSensitivity);
            // }
        });

        window.addEventListener('mousedown', e => this.mouseButtons.set(e.button, true));
        window.addEventListener('mouseup', e => this.mouseButtons.set(e.button, false));

        window.addEventListener('gamepadconnected', e => this.gamepads.set(e.gamepad.index, e.gamepad));
        window.addEventListener('gamepaddisconnected', e => this.gamepads.delete(e.gamepad.index));
    }

    /** --- Update per frame --- */
    public update(deltaTime: number) {
        this.updateGamepads();
        this.updateMovement(deltaTime);
        this.updateRotation();
        vec2.zero(this.mouseDelta);
    }

    private updateGamepads() {
        const pads = navigator.getGamepads();
        for (const pad of pads) if (pad) this.gamepads.set(pad.index, pad);
    }

    /** --- Movement input combined from keyboard & gamepad --- */
    private updateMovement(deltaTime: number) {
        vec3.zero(this.movement);

        if (this.isKeyDown('KeyW')) vec3.add(this.movement, this.movement, this.viewDir);
        if (this.isKeyDown('KeyS')) vec3.subtract(this.movement, this.movement, this.viewDir);
        if (this.isKeyDown('KeyD')) vec3.add(this.movement, this.movement, this.right);
        if (this.isKeyDown('KeyA')) vec3.subtract(this.movement, this.movement, this.right);

        // Gamepad left stick
        for (const pad of this.gamepads.values()) {
            const lx = Math.abs(pad.axes[0]) > this.gamepadDeadzone ? pad.axes[0] : 0;
            const ly = Math.abs(pad.axes[1]) > this.gamepadDeadzone ? pad.axes[1] : 0;
            vec3.scaleAndAdd(this.movement, this.movement, this.right, lx);
            vec3.scaleAndAdd(this.movement, this.movement, this.viewDir, -ly);
        }

        if (vec3.length(this.movement) > 0) {
            vec3.normalize(this.movement, this.movement);
            vec3.scale(this.movement, this.movement, this.moveSpeed * deltaTime);
        }
    }

    /** --- Rotation input combined from mouse & gamepad --- */
    private updateRotation() {
        let dx = this.mouseDelta[0];
        let dy = this.mouseDelta[1];

        // Right stick from gamepads
        for (const pad of this.gamepads.values()) {
            const rx = Math.abs(pad.axes[2]) > this.gamepadDeadzone ? pad.axes[2] : 0;
            const ry = Math.abs(pad.axes[3]) > this.gamepadDeadzone ? pad.axes[3] : 0;
            dx += rx * this.mouseSensitivity * 20;
            dy += ry * this.mouseSensitivity * 20;
        }

        // Apply rotation
        const pitchQuat = quat.setAxisAngle(quat.create(), this.right, -dy);
        const yawQuat = quat.setAxisAngle(quat.create(), this.up, -dx);

        quat.multiply(this.rotation, yawQuat, this.rotation);
        quat.multiply(this.rotation, this.rotation, pitchQuat);
        quat.normalize(this.rotation, this.rotation);

        vec3.transformQuat(this.viewDir, vec3.fromValues(0, 0, -1), this.rotation);
        vec3.cross(this.right, this.viewDir, this.up);
        vec3.normalize(this.right, this.right);
    }

    /** --- Helpers --- */
    public getMovement(): vec3 { return this.movement; }
    public getViewDirection(): vec3 { return this.viewDir; }
    public getRight(): vec3 { return this.right; }
    public getRotation(): quat { return this.rotation; }

    public isKeyDown(key: string) { return this.keys.get(key) ?? false; }
    public isMouseButtonDown(button: number) { return this.mouseButtons.get(button) ?? false; }
}
