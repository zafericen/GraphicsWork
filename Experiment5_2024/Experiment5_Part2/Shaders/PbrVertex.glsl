#version 300 es

layout (location = 0) in vec3 aPosition;
layout (location = 1) in vec3 aNormal;
layout (location = 2) in vec2 aTexCoord;

uniform mat4 model;
uniform mat4 view;
uniform mat4 projection;
uniform vec3 lightDir;
uniform vec3 viewPos;

out vec2 vTexCoord;
out vec3 vFragPos;
out vec3 vNormal;
out mat3 vTBN;
void main() {
    vTexCoord = aTexCoord;
    vFragPos = vec3(model * vec4(aPosition, 1.0));

    mat3 normalMatrix = transpose(inverse(mat3(model)));
    vec3 N = normalize(normalMatrix * aNormal);

    vec3 T = normalize(normalMatrix * vec3(1.0, 0.0, 0.0));  // Tangent
    T = normalize(T - dot(T, N) * N);  // Gram-Schmidt orthogonalization
    vec3 B = cross(N, T);  // Bitangent

    vTBN = mat3(T, B, N);
    vNormal = N;

    gl_Position = projection * view * model * vec4(aPosition, 1.0);
}
