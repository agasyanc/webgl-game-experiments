import Object3D from "./object_3d";

export default class Light extends Object3D {
  intensity: number = 1;
  color: [number, number, number] = [1, 1, 1];
}