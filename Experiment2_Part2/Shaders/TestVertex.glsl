#version 300 es
layout (location = 0) in vec3 aPos;
uniform float u_rotationAngle;

void main()
{
    float cosA = cos(u_rotationAngle);
    float sinA = sin(u_rotationAngle);

    mat4 rotationMatrix = mat4(
    cosA, -sinA, 0.0, 0.0,
    sinA, cosA, 0.0, 0.0,
    0.0, 0.0, 1.0, 0.0,
    0.0, 0.0, 0.0, 1.0
    );

    gl_Position = rotationMatrix * vec4(aPos.x, aPos.y, aPos.z, 1.0f);
    gl_PointSize = 2.0;
}
