function generateSphere(radius = 15, latitudeBands = 30, longitudeBands = 30) {
    const vertices = [];

    for (let latNumber = 0; latNumber <= latitudeBands; latNumber++) {
        const theta = latNumber * Math.PI / latitudeBands;
        const sinTheta = Math.sin(theta);
        const cosTheta = Math.cos(theta);

        for (let longNumber = 0; longNumber <= longitudeBands; longNumber++) {
            const phi = longNumber * 2 * Math.PI / longitudeBands;
            const sinPhi = Math.sin(phi);
            const cosPhi = Math.cos(phi);

            const x = cosPhi * sinTheta;
            const y = cosTheta;
            const z = sinPhi * sinTheta;

            const vertex = new Vertex();

            // Position (scaled by radius)
            vertex.position = vec3(radius * x, radius * y, radius * z);

            // Normal (normalized position vector)
            vertex.normal = vec3(x, y, z);

            // Spherical UV projection
            // Calculate phi angle (around Y-axis) and theta angle (from Y-axis)
            // phi ranges from 0 to 2π, u ranges from 0 to 1
            const u = longNumber / longitudeBands;  // Normalize to [0,1]
            // theta ranges from 0 to π, v ranges from 0 to 1
            const v = latNumber / latitudeBands;    // Normalize to [0,1]
                vertex.texCoord = vec2(u, v);

            vertices.push(vertex);
        }
    }

    return {
        vertices: vertices,
        getIndices: function() {
            const indices = [];
            for (let latNumber = 0; latNumber < latitudeBands; latNumber++) {
                for (let longNumber = 0; longNumber < longitudeBands; longNumber++) {
                    const first = (latNumber * (longitudeBands + 1)) + longNumber;
                    const second = first + longitudeBands + 1;

                    // First triangle - counter-clockwise winding
                    indices.push(first);
                    indices.push(first + 1);
                    indices.push(second);

                    // Second triangle - counter-clockwise winding
                    indices.push(second);
                    indices.push(first + 1);
                    indices.push(second + 1);
                }
            }
            return indices;
        }

    };
}

// Helper function to create a sphere mesh with material
async function createSphere(gl, shader, radius = 15) {
    const sphereData = generateSphere(radius);
    const mesh = new Mesh(sphereData.vertices, gl);

    // Create a material for the sphere
    const material = new Material(gl);
    material.name = "sphereMaterial";

    // Set PBR material properties
    material.diffuseMap = "textures/sand-dunes1_albedo.png";
    material.normalMap = "textures/sand-dunes1_normal-dx.png";
    material.specularMap = "textures/sand-dunes1_metallic.png";
    material.aoMap = "textures/sand-dunes1_ao.png";
    material.roughnessMap = "textures/sand-dunes1_roughness.png";
    material.heightMap = "textures/sand-dunes1_height.png";

    await material.loadTextures("resources/");

    // Add indices with the material
    mesh.addSubMesh(sphereData.getIndices(), material);

    return mesh;
}