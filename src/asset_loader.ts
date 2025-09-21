// asset_loader.ts
import Material from "./material";
import Geometry from "./geometry";
import { vertexShaderSrc } from "./basic.vert";
import { fragmentShaderSrc } from "./basic.frag";
import OBJLoader from "./obj_loader";

export default class AssetLoader {
  private gl: WebGLRenderingContext;
  private materials: Map<string, Material> = new Map();
  private geometries: Map<string, Geometry> = new Map();

  constructor(gl: WebGLRenderingContext) {
    this.gl = gl;
  }

  // ─── Шейдеры ───────────────────────────────────────────────
  async loadShader(url: string): Promise<string> {
    const res = await fetch(url);
    return res.text();
  }

  // ─── Материалы ─────────────────────────────────────────────
  async loadMaterial(name: string, vertexUrl?: string, fragmentUrl?: string): Promise<Material> {
    let vertexSrc = vertexShaderSrc;
    let fragmentSrc = fragmentShaderSrc;

    if (vertexUrl) vertexSrc = await this.loadShader(vertexUrl);
    if (fragmentUrl) fragmentSrc = await this.loadShader(fragmentUrl);

    const material = new Material(this.gl, vertexSrc, fragmentSrc);
    this.materials.set(name, material);
    return material;
  }

  getMaterial(name: string): Material | undefined {
    return this.materials.get(name);
  }

  // ─── Геометрия (OBJ) ───────────────────────────────────────
  async loadOBJ(name: string, url: string): Promise<Geometry> {
    const geometry = await OBJLoader.load(url);
    this.geometries.set(name, geometry);
    return geometry;
  }

  getGeometry(name: string): Geometry | undefined {
    return this.geometries.get(name);
  }
}
