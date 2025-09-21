import Camera from "./camera";
import Light from "./light";
import Object3D from "./object_3d";

export default class Scene extends Object3D {

  constructor(private camera: Camera) {
    super();
  }

  getLights():Light[]{
    return this.children.filter(c => c instanceof Light) as Light[];
  }

  render(gl: WebGLRenderingContext) {
    if (!this.camera) {
      console.error("No camera set for the scene.");
      return;
    }

    const projectionMatrix = this.camera.getProjectionMatrix();
    const viewMatrix = this.camera.getViewMatrix();

    for (const child of this.children) {
      child.render(gl, projectionMatrix, viewMatrix, this.getLights());
    }
  }
}
