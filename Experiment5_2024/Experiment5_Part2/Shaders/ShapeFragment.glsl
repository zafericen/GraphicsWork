#version 300 es
precision highp float;

in vec3 Normal;
in vec3 FragPos;
in vec2 TexCoord;

out vec4 FragColor;

uniform vec3 lightDir;  // Changed from lightPos to lightDir
uniform vec3 lightColor;
uniform vec3 viewPos;

uniform vec3 materialAmbient;
uniform vec3 materialDiffuse;
uniform vec3 materialSpecular;
uniform float materialShininess;
uniform float materialOpacity;

uniform sampler2D diffuseMap;
uniform sampler2D normalMap;
uniform sampler2D specularMap;
uniform float hasDiffuseMap;
uniform float hasNormalMap;
uniform float hasSpecularMap;

void main()
{
    // Ambient
    vec3 ambient = 0.1 * materialAmbient * lightColor;

    // Diffuse
    vec3 norm = normalize(Normal);
    vec3 lightDirNorm = normalize(-lightDir);  // Negate because light direction points from surface to light
    float diff = max(dot(norm, lightDirNorm), 0.0);
    vec3 diffuseColor = hasDiffuseMap > 0.5 ?
    texture(diffuseMap, TexCoord).rgb :
    materialDiffuse;
    vec3 diffuse = diff * lightColor * diffuseColor;

    // Specular
    vec3 viewDir = normalize(viewPos - FragPos);
    vec3 reflectDir = reflect(-lightDirNorm, norm);
    float spec = pow(max(dot(viewDir, reflectDir), 0.0), materialShininess);
    vec3 specularColor = hasSpecularMap > 0.5 ?
    texture(specularMap, TexCoord).rgb :
    materialSpecular;
    vec3 specular = spec * lightColor * specularColor;

    // Combine results
    vec3 result = ambient + diffuse + specular;

    // Final color
    FragColor = vec4(result, materialOpacity);
}
