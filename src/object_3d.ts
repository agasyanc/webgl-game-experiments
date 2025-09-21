import { mat4, vec3, quat } from "gl-matrix";
import Light from "./light";

export default class Object3D {
  position: vec3 = vec3.create();
  rotation: quat = quat.create();
  scale: vec3 = vec3.fromValues(1, 1, 1);
  children: Object3D[] = [];
  parent: Object3D | null = null;
  
  add(child: Object3D) {
    this.children.push(child);
    child.parent = this;
  }

  getModelMatrix(): mat4 {
    const model = mat4.create();
    mat4.fromRotationTranslationScale(model, this.rotation, this.position, this.scale);
    if (this.parent) {
      mat4.mul(model, this.parent.getModelMatrix(), model);
    }
    return model;
  }

  render(gl: WebGLRenderingContext, projection: mat4, view: mat4, ligths:Light[]) {
    for (const child of this.children) {
      child.render(gl, projection, view, ligths);
    }
  }
}
