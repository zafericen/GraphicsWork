"use strict";

//my unit arc. All of my arcs is defined by this unit
function getArc(numOfVertices,offset, scale){
    let p0 = Point.addByPoint(Point.multiplyByPoint(new Point(12,4),scale),offset);
    let p1 = Point.addByPoint(Point.multiplyByPoint(new Point(10,3),scale),offset);
    let p2 = Point.addByPoint(Point.multiplyByPoint(new Point(6,3),scale),offset);
    let p3 = Point.addByPoint(Point.multiplyByPoint(new Point(4,4),scale),offset);

    return getBezierCurvePointsArray(numOfVertices,p0,p1,p2,p3);
}

//function to create cloth. Offset is helping me to process the location after the initialization
function createUmbrellaCloth(numberOfVertices, offset){
    let scale = new Point(-0.05,-0.05);
    let smallArc1 = getArc(numberOfVertices, offset, scale);
    let smallArc2 = getArc(numberOfVertices, Point.addByPoint(offset, new Point(0.4,0)), scale);
    let smallArc3 = getArc(numberOfVertices, Point.addByPoint(offset, new Point(0.8,0)), scale);
    let bigArc = getArc(numberOfVertices*3,Point.addByPoint(offset,new Point(1.2,2.2)),Point.multiplyByPoint(scale, new Point(3,12)));
    bigArc.reverse();
    let finalArray = smallArc1.concat(smallArc2);
    finalArray = finalArray.concat(smallArc3);
    finalArray = finalArray.concat(bigArc);
    checkAndRemoveDuplicatePoints(finalArray);

    let vertexArray = pointArrayToVertexArray(finalArray);
    let elementArrayTest = triangulation(finalArray);


    return [vertexArray, elementArrayTest];
}

//same thing as cloth but for the stick part
function createUmbrellaStick(numberOfVertices, offset){
    let topArc = getArc(numberOfVertices/2, Point.addByPoint(offset,new Point(-0.04,0.5)), new Point(0.005,-0.02));
    let bottomHighArc = getArc(numberOfVertices,Point.addByPoint(offset,new Point(-0.32,-1)), new Point(0.025,0.1));
    let bottomLowArc = getArc(numberOfVertices, Point.addByPoint(offset,new Point(0.16,-1.2)), new Point(-0.035,0.15));
    let finalArray = topArc.concat(bottomHighArc);
    finalArray = finalArray.concat(bottomLowArc);

    checkAndRemoveDuplicatePoints(finalArray);
    let vertexArray = pointArrayToVertexArray(finalArray);
    let elementArrayTest   = triangulation(finalArray);

    return [vertexArray, elementArrayTest];
}

//function to load glsl files
async function loadShaders(){
    const canvas = document.querySelector("#glCanvas");
    const gl = canvas.getContext("webgl2");

    if (!gl) {
        alert("WebGL not supported!");
        return;
    }
    const umbrellaShader =
        await initShader("Shaders/TestVertex.glsl", "Shaders/TestFragment.glsl",gl);
    return [umbrellaShader]
}


function clearGlBuffer(gl){
    gl.clearColor(1.0,1.0,1.0,1.0);
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
}


//after the loading of the shader the main function is called and executed with said shaders
loadShaders().then(shaders => main(shaders));


function main(shaders) {

    const canvas = document.querySelector("#glCanvas");
    const gl = canvas.getContext("webgl2");

    if (!gl) {
        alert("WebGL not supported!");
        return;
    }

    clearGlBuffer(gl);

    const umbrellaShader = shaders[0];

    let [vertexArrayStick, elementArrayStick] = createUmbrellaStick(16,new Point(0,0));
    let [vertexArrayCloth, elementArrayCloth] = createUmbrellaCloth(16,new Point(0,0.12));


    const vaoStick = createAndBindVAOwithEBO(gl,new Float32Array(vertexArrayStick),new Int32Array(elementArrayStick),gl.STATIC_DRAW,0,3,gl.FLOAT,false,0,0)
    const vaoCloth = createAndBindVAOwithEBO(gl,new Float32Array(vertexArrayCloth),new Int32Array(elementArrayCloth),gl.STATIC_DRAW,0,3,gl.FLOAT,false,0,0)


    umbrellaShader.setUniformFloatVector("uColor", [0,0,1,1.0])
    drawVAOwithElements(gl,umbrellaShader,vaoStick,gl.TRIANGLES, elementArrayStick.length,gl.UNSIGNED_INT,0);

    umbrellaShader.setUniformFloatVector("uColor", [1.0,1.0,0,1])
    drawVAOwithElements(gl,umbrellaShader,vaoCloth,gl.TRIANGLES, elementArrayCloth.length,gl.UNSIGNED_INT,0);
}


