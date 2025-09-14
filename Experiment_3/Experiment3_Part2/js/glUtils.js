async function LoadShaderFile(filePath) {
    const response = await fetch(filePath);
    return await response.text();
}

async function initShader(vertexShaderPath, fragmentShaderPath, gl) {
    const vertexCode = await LoadShaderFile(vertexShaderPath);
    const fragmentCode = await LoadShaderFile(fragmentShaderPath);

    return new Shader(vertexCode, fragmentCode,gl);
}

function createAndBindVAO(gl){
    let vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    return vao
}

function updateBufferData(gl,bufferType,bufferObject,data,drawType){
    gl.bindBuffer(bufferType,bufferObject);
    gl.bufferData(bufferType,data,drawType);
}

function createBindBufferObject(gl,bufferType ,typeCastedArray, drawType, attribLocation, numOfComponents, elementType = gl.FLOAT, normalized = false, stride = 0,offset = 0){
    let bufferObject = gl.createBuffer();
    gl.bindBuffer(bufferType, bufferObject);
    gl.bufferData(bufferType, typeCastedArray, drawType);
    gl.vertexAttribPointer(attribLocation, numOfComponents, elementType,normalized,stride,offset);
    gl.enableVertexAttribArray(attribLocation);
    return bufferObject;
}

function createVAOwithVBO(gl, typeCastedArray, drawType, attribLocation, numOfComponents, elementType = gl.FLOAT, normalized = false, stride = 0,offset = 0) {
    let vao = createAndBindVAO(gl);
    let vbo = gl.createBuffer();
    createBindBufferObject(gl,gl.ARRAY_BUFFER,typeCastedArray,drawType,attribLocation,numOfComponents,elementType,normalized,stride,offset)
    gl.bindVertexArray(null);
    return {vao,vbo};
}

function createVAOwithEBO(gl, typeCastedVBOArray, typeCastedEBOindicies , drawType, attribLocation, numOfComponents, elementType = gl.FLOAT, normalized = false, stride = 0, offset = 0) {
    const vao = createAndBindVAO(gl);

    let vbo = createBindBufferObject(gl,gl.ARRAY_BUFFER,typeCastedVBOArray,drawType,attribLocation,numOfComponents,elementType,normalized,stride,offset);

    let ebo = createBindBufferObject(gl,gl.ELEMENT_ARRAY_BUFFER,typeCastedEBOindicies,drawType,attribLocation,numOfComponents, elementType,normalized,stride,offset);

    gl.bindVertexArray(null);

    return {vao,vbo,ebo};
}

function drawVAOwithElements(gl,shader, vao, drawType,elementCount, elementType, offset){
    shader.useProgram();
    gl.bindVertexArray(vao);
    gl.drawElements(drawType,elementCount,elementType,offset);
    gl.bindVertexArray(null);
}

function drawVAOwithArray(gl,shader, vao,drawType,startIndex,numOfIndicies){
    shader.useProgram();
    gl.bindVertexArray(vao);
    gl.drawArrays(drawType,startIndex,numOfIndicies);
    gl.bindVertexArray(null);
}

class Color {
    r;
    g;
    b;
    a;
    constructor(r, g, b, a = 1.0) {
        this.r = r;
        this.g = g;
        this.b = b;
        this.a = a;
    }


    static hexToNormalizedColor(hex){
        hex = hex.replace(/^#/, '');

        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);


        return new Color(r/255,g/255,b/255);
    }

    static getColorFlattenArray(colors){
        let returnArray = []
        for(let i=0; i<colors.length; i++){
            returnArray.push(colors[i].r, colors[i].g, colors[i].b, colors[i].a);
        }
        return returnArray;
    }
}