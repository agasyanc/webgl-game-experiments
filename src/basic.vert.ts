export const vertexShaderSrc = `
attribute vec3 a_position;

uniform mat4 uProjectionMatrix;
uniform mat4 uViewMatrix;
uniform mat4 uModelMatrix;

varying vec3 v_worldPos;

void main() {
  vec4 worldPos = uModelMatrix * vec4(a_position, 1.0);
  gl_Position = uProjectionMatrix * uViewMatrix * worldPos;
  v_worldPos = worldPos.xyz;
}
`;
