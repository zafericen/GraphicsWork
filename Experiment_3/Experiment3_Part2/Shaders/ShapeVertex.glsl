#version 300 es
in vec3 vPos;
in vec4 vColor;
out vec4 fColor;

uniform float u_rotationAngle;
uniform vec2 u_translationAmount;
uniform vec2 u_scale;
uniform vec3 u_center;



mat4 translationMatrix(vec3 translationAmount)
{
    return transpose(mat4(
1, 0, 0, translationAmount.x,
0, 1, 0, translationAmount.y,
0, 0, 1, translationAmount.z,
0, 0, 0, 1));
}

mat4 rotationZ(float rotationAngle){
    float cosA = cos(u_rotationAngle);
    float sinA = sin(u_rotationAngle);

    mat4 rotationMatrix = mat4(
    cosA, -sinA, 0.0, 0.0,
    sinA, cosA, 0.0, 0.0,
    0.0, 0.0, 1.0, 0.0,
    0.0, 0.0, 0.0, 1.0
    );
    return transpose(rotationMatrix);
}


mat4 rotateAroundCenter(float rotationAngle, vec4 centerPoint){
    vec3 inverseOfCenter = -1.0 * centerPoint.xyz;
    mat4 M = translationMatrix(centerPoint.xyz) * rotationZ(rotationAngle) * translationMatrix(inverseOfCenter);
    return M;
}


mat4 scalingMatrix(vec3 scaleAmount)
{
    mat4 scalingMatrix = mat4(
    scaleAmount.x, 0, 0, 0,
    0, scaleAmount.y, 0, 0,
    0, 0, scaleAmount.z, 0,
    0, 0, 0, 1);
    return scalingMatrix;
}


void main()
{

    mat4 scalingMat = scalingMatrix(vec3(u_scale,1));

    vec4 scaledCenter = scalingMat * vec4(u_center,0);

    mat4 rotationMatrix = rotateAroundCenter(u_rotationAngle, scaledCenter);

    mat4 transMatrix = scalingMat * translationMatrix(vec3(u_translationAmount,0));


    mat4 instanceMatrix = transMatrix * rotationMatrix * scalingMat;

    gl_Position = instanceMatrix * vec4(vPos, 1.0f);
    gl_PointSize = 2.0;

    fColor = vColor;
}
