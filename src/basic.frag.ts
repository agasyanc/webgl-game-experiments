export const fragmentShaderSrc = `
precision mediump float;
#define NUM_LIGHTS 4

uniform vec3 u_color;
uniform float u_opacity;
uniform vec3 u_lightPos[NUM_LIGHTS];

varying vec3 v_worldPos;

void main() {
  vec3 normal = normalize(vec3(0.0, 0.0, 1.0));
  vec3 color = vec3(0.0);

  for (int i = 0; i < NUM_LIGHTS; i++) {
    vec3 lightDir = normalize(u_lightPos[i] - v_worldPos);
    float diff = max(dot(normal, lightDir), 0.0);
    color += diff * u_color;
  }

  gl_FragColor = vec4(color, u_opacity);
}
`;