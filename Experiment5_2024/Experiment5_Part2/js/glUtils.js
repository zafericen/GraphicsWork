async function ReadFile(filePath) {
    const response = await fetch(filePath);
    return await response.text();
}

async function initShader(vertexShaderPath, fragmentShaderPath, gl) {
    const vertexCode = await ReadFile(vertexShaderPath);
    const fragmentCode = await ReadFile(fragmentShaderPath);

    return new Shader(vertexCode, fragmentCode,gl);
}

function createAndBindVAO(gl){
    let vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    return vao
}

async function createModelObject(objPath, mtlPath, shader, gl) {
    const mesh = await loadModel(objPath, mtlPath, gl);
    return new SceneObject(mesh, shader);
}

async function loadModel(objPath, mtlPath, gl) {
    const objContent = await ReadFile(objPath);
    const mtlContent = await ReadFile(mtlPath);
    return await loadMeshData(objContent, mtlContent, gl);
}

async function loadMeshData(objString, mtlContent, gl) {
    let lines = objString.split("\n");
    let vertices = [];
    let normals = [];
    let texCoords = [];
    let currentMaterial = null;
    let materials = new Map();
    let currentIndices = [];

    if (mtlContent) {
        const mtlParser = new MTLParser();
        const parsedMaterials = mtlParser.parse(mtlContent);

        for (const [name, parsedMaterial] of parsedMaterials) {
            const material = new Material(gl);
            material.name = name;
            material.ambient = parsedMaterial.ambient;
            material.diffuse = parsedMaterial.diffuse;
            material.specular = parsedMaterial.specular;
            material.emissive = parsedMaterial.emissive;
            material.shininess = parsedMaterial.shininess;
            material.opacity = parsedMaterial.opacity;
            material.illumination = parsedMaterial.illumination;
            material.diffuseMap = parsedMaterial.diffuseMap;
            material.normalMap = parsedMaterial.normalMap;
            material.specularMap = parsedMaterial.specularMap;

            await material.loadTextures("resources/");
            materials.set(name, material);
        }
    }

    // First pass: collect vertices, normals, texcoords
    for (let i = 0; i < lines.length; i++) {
        let parts = lines[i].trimEnd().split(' ');
        if (parts.length <= 0) continue;

        switch(parts[0]) {
            case "v":
                let v = new Vertex();
                v.position = vec3(
                    parseFloat(parts[1]),
                    parseFloat(parts[2]),
                    parseFloat(parts[3])
                );
                vertices.push(v);
                break;
            case "vn":
                normals.push(vec3(
                    parseFloat(parts[1]),
                    parseFloat(parts[2]),
                    parseFloat(parts[3])
                ));
                break;
            case "vt":
                let uv = vec2(parseFloat(parts[1]), 1.0 - parseFloat(parts[2])); // Flip V coordinate
                texCoords.push(uv);
                break;
        }
    }

    // Create mesh with vertices
    const mesh = new Mesh(vertices, gl);

    // Second pass: handle faces and materials
    currentMaterial = null;
    currentIndices = [];

    for (let i = 0; i < lines.length; i++) {
        let parts = lines[i].trimEnd().split(' ');
        if (parts.length <= 0) continue;

        switch(parts[0]) {
            case "usemtl":
                // When material changes, store current indices if we have any
                if (currentIndices.length > 0 && currentMaterial) {
                    mesh.addSubMesh(currentIndices, materials.get(currentMaterial));
                    currentIndices = [];
                }
                currentMaterial = parts[1];
                break;
            case "f":
                let faceIndices = parts.slice(1).map(vertexData => vertexData.split('/'));

                let triangles = [];
                if(faceIndices.length === 4) {
                    triangles = [
                        [faceIndices[0], faceIndices[1], faceIndices[2]],
                        [faceIndices[0], faceIndices[2], faceIndices[3]]
                    ];
                } else {
                    triangles = [[faceIndices[0], faceIndices[1], faceIndices[2]]];
                }

                for(let triangle of triangles) {
                    for(let vertex of triangle) {
                        let vertexIndex = parseInt(vertex[0]) - 1;
                        let texCoordIndex = vertex[1] ? parseInt(vertex[1]) - 1 : undefined;
                        let normalIndex = vertex[2] ? parseInt(vertex[2]) - 1 : undefined;

                        if(texCoordIndex !== undefined && texCoords[texCoordIndex]) {
                            vertices[vertexIndex].texCoord = texCoords[texCoordIndex];
                        }
                        if(normalIndex !== undefined && normals[normalIndex]) {
                            vertices[vertexIndex].normal = normals[normalIndex];
                        }

                        currentIndices.push(vertexIndex);
                    }
                }
                break;


        }
    }

    // Add final submesh if we have indices
    if (currentIndices.length > 0 && currentMaterial) {
        mesh.addSubMesh(currentIndices, materials.get(currentMaterial));
    }

    return mesh;
}



class SceneObjectScript{
    sceneObject;

    constructor(sceneObject) {
        this.sceneObject = sceneObject;
        addEventListener(this.sceneObject.getStartEventName(),(e)=>{
            this.Start()
        })
        addEventListener(this.sceneObject.getUpdateEventName(),(e)=>{
            this.Update()
        })
    }

    Start(){}

    Update(){}
}

class Scene {
    camera;
    listOfSceneObjects;
    canvas;

    constructor(listOfSceneObjects,camera,canvas) {
        this.listOfSceneObjects = listOfSceneObjects;
        this.camera = camera;
        this.canvas = canvas;
    }


    Start(){
        for(let i=0; i<this.listOfSceneObjects.length;i++){
            dispatchEvent(this.listOfSceneObjects[i].startEvents);
        }
    }

    Update(){
        for(let i=0; i<this.listOfSceneObjects.length;i++){
            let sceneObject = this.listOfSceneObjects[i];
            let projectionMatrix = this.getProjectionMatrix();

            this.updateMatrices(sceneObject.getModelMatrix(),this.camera.getViewMatrix(),projectionMatrix, sceneObject.shader)

            dispatchEvent(sceneObject.updateEvents);
        }
    }

    getProjectionMatrix(){
        let projectionMatrix = perspective(radians(this.camera.zoom),
            this.canvas.width/this.canvas.height,30.0,10000.0);
        return projectionMatrix;
    }

    updateMatrices(model,view,projection,shader) {
        shader.setUniform4fMatrix("model",model);
        shader.setUniform4fMatrix("view",view);
        shader.setUniform4fMatrix("projection",projection);

        shader.setUniform3FVector("viewPos", flatten(this.camera.position));
    }


}



class SceneObject {
    ID;
    Mesh;
    transform;
    shader;
    startEvents;
    updateEvents;

    constructor(mesh, shader, transform = new Transform()) {
        this.ID = Math.floor(Math.random() * 2**8);
        this.Mesh = mesh;
        this.shader = shader;
        this.transform = transform;
        this.startEvents = new Event(this.getStartEventName());
        this.updateEvents = new Event(this.getUpdateEventName());

        addEventListener(this.getStartEventName(),(e)=>{
            this.Mesh.setupMesh();
        })
        addEventListener(this.getUpdateEventName(), (e)=>{
            this.Mesh.draw(this.shader);
        });
    }

    getStartEventName(){
        return "Start" + this.ID.toString();
    }

    getUpdateEventName(){
        return "Update" + this.ID.toString();
    }


    getModelMatrix(){
        return this.transform.getModelMatrix();
    }
}

class Transform {
    position;
    rotation;
    scale;

    constructor(position = vec3(0,0,0), rotation = vec3(0,0,0), scale = vec3(1,1,1)) {
        this.position = position;
        this.rotation = rotation;
        this.scale = scale;
    }

    getModelMatrix(){
        let rotateMatrixX = rotateX(this.rotation[0]);
        let rotateMatrixY = rotateY(this.rotation[1]);
        let rotateMatrixZ = rotateZ(this.rotation[2]);
        let translationMatrix = translate(this.position[0], this.position[1], this.position[2]);
        let scalingMatrix = scale(this.scale[0],this.scale[1],this.scale[2]);
        let modelMatrix = mult(translationMatrix,mult(rotateMatrixZ,mult(rotateMatrixY,mult(rotateMatrixX,scalingMatrix))));
        return modelMatrix;
    }
}

class Mesh {
    vertices;
    gl;
    vao;
    vbo;
    subMeshes;

    constructor(vertices, gl) {
        this.vertices = vertices;
        this.gl = gl;
        this.subMeshes = [];
        this.setupMesh();
    }

    addSubMesh(indices, material) {
        const subMesh = new SubMesh(indices, material);
        // Create and setup index buffer for this submesh
        subMesh.indexBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, subMesh.indexBuffer);
        this.gl.bufferData(this.gl.ELEMENT_ARRAY_BUFFER, new Int32Array(indices), this.gl.STATIC_DRAW);
        this.subMeshes.push(subMesh);
    }

    draw(shader) {
        shader.useProgram();
        this.gl.bindVertexArray(this.vao);

        // Draw each submesh with its material
        for (const subMesh of this.subMeshes) {
            if (subMesh.material) {
                subMesh.material.apply(shader);
            }
            this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, subMesh.indexBuffer);
            this.gl.drawElements(this.gl.TRIANGLES, subMesh.indices.length, this.gl.UNSIGNED_INT, 0);
        }

        this.gl.bindVertexArray(null);
    }

    setupMesh() {
        let gl = this.gl;
        this.vao = createAndBindVAO(gl);
        this.vbo = gl.createBuffer();

        let positions = Vertex.getFlattenMemberFromArray(this.vertices, "position");
        let normals = Vertex.getFlattenMemberFromArray(this.vertices, "normal");
        let texCoords = Vertex.getFlattenMemberFromArray(this.vertices, "texCoord");

        gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
        gl.bufferData(gl.ARRAY_BUFFER,
            4 * (positions.length + normals.length + texCoords.length),
            gl.STATIC_DRAW);

        gl.bufferSubData(gl.ARRAY_BUFFER, 0, positions);
        gl.bufferSubData(gl.ARRAY_BUFFER, positions.length * 4, normals);
        gl.bufferSubData(gl.ARRAY_BUFFER, (positions.length + normals.length) * 4, texCoords);

        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, positions.length * 4);

        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, (positions.length + normals.length) * 4);
    }
}


class Vertex {
    position = vec3(0,0,0);
    normal = vec3(0,0,0);
    texCoord = vec2(0,0);

    static getFlattenMemberFromArray(vertices, type = "position") {
        let returnArray = [];
        for(let i = 0; i < vertices.length; i++) {
            let pushElement;
            switch(type) {
                case "position":
                    pushElement = vertices[i].position;
                    break;
                case "normal":
                    pushElement = vertices[i].normal;
                    break;
                case "texCoord":
                    pushElement = vertices[i].texCoord;
                    break;
            }
            returnArray.push(pushElement);
        }
        return flatten(returnArray);
    }
}

