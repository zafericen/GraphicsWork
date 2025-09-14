async function LoadShaderFile(filePath) {
    const response = await fetch(filePath);
    return await response.text();
}

async function initShader(vertexShaderPath, fragmentShaderPath, gl) {

    const vertexCode = await LoadShaderFile(vertexShaderPath);
    const fragmentCode = await LoadShaderFile(fragmentShaderPath);

    return new Shader(vertexCode, fragmentCode,gl);
}

function createAndBindVAO(gl, typeCastedArray, drawType, attribLocation, numOfComponents, elementType, normalized, stride,offset) {
    let vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    let vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, typeCastedArray, drawType);
    gl.vertexAttribPointer(attribLocation, numOfComponents, elementType,normalized,stride,offset);
    gl.enableVertexAttribArray(attribLocation);
    gl.bindVertexArray(null);
    return vao;
}

function createAndBindVAOwithEBO(gl, typeCastedVBOArray, typeCastedEBOindicies ,drawType, attribLocation, numOfComponents, elementType, normalized, stride,offset) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    let vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, typeCastedVBOArray, drawType);

    let ebo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, typeCastedEBOindicies, drawType);

    gl.vertexAttribPointer(attribLocation, numOfComponents, elementType,normalized,stride,offset);
    gl.enableVertexAttribArray(attribLocation);
    gl.bindVertexArray(null);
    return vao;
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