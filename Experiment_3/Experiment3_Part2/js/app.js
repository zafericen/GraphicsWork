"use strict";

async function loadShaders(){
    const canvas = document.querySelector("#glCanvas");
    const gl = canvas.getContext("webgl2");

    if (!gl) {
        alert("WebGL not supported!");
        return;
    }
    const shapeShader = await initShader("Shaders/ShapeVertex.glsl","Shaders/ShapeFragment.glsl",gl);
    return [shapeShader]
}

function clearGlBuffer(gl){
    gl.clearColor(1.0,1.0,1.0,1.0);
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
}

const States = {
    None: "None",
    Initial: "Initial",
    Rotation: "Rotation",
    ColorChange: "ColorChange",
    Draw: "Draw",
    Fill: "Fill",
    Triangulate: "Triangulate",
    Clear: "Clear",
}

let rotationState = States.None;
let colorState = States.None;


//after the loading of the shader the main function is called and executed with said shaders
loadShaders().then(shaders => main(shaders));



function main(shaders){
    const canvas = document.querySelector("#glCanvas");
    const gl = canvas.getContext("webgl2");

    if (!gl) {
        alert("WebGL not supported!");
        return;
    }

    canvas.style.border = "1px solid black";
    canvas.style.cursor = "crosshair";

    //Initial States None to eliminate undefined behaviour
    let fillingState = States.None;
    let canvasState= States.None;

    const shapeShader = shaders[0];
    shapeShader.useProgram();

    let shapePoints = [];
    let shapeColors = []
    let selectedColor = new Color(0.0,0.0,0.0);

    let rotationAmount = 0;
    //rotation is in radian so the corresponding degree is 4 degrees
    let rotationStep = Math.PI / 45;
    let translationAmount = [0,0];
    let translationStep = 0.1;
    let scaleAmount = [1,1];


    let vao = createAndBindVAO(gl);
    let vboVertices = createBindBufferObject(gl,gl.ARRAY_BUFFER,new Float32Array(pointArrayToVertexArray(shapePoints)),gl.DYNAMIC_DRAW,gl.getAttribLocation(shapeShader.program,"vPos"),3);
    let eboVertices = createBindBufferObject(gl,gl.ELEMENT_ARRAY_BUFFER,new Int32Array([]),gl.DYNAMIC_DRAW,gl.getAttribLocation(shapeShader.program,"vPos"),3);
    let vboColors = createBindBufferObject(gl,gl.ARRAY_BUFFER,new Float32Array(Color.getColorFlattenArray(shapeColors)),gl.DYNAMIC_DRAW,gl.getAttribLocation(shapeShader.program,"vColor"),4);

    let eboLength = 0;
    let centerPoint = new Point(0,0,0);

    resetToInitial();
    function resetToInitial(){
        document.getElementById("Scale").value = 1;
        document.getElementById("colorPicker").value = "#000000";
        rotationAmount = 0;
        translationAmount = [0,0];
        scaleAmount = [1,1];
    }

    function updateData() {
        updateBufferData(gl,gl.ARRAY_BUFFER,vboVertices,new Float32Array(pointArrayToVertexArray(shapePoints)),gl.DYNAMIC_DRAW);
        updateBufferData(gl,gl.ARRAY_BUFFER,vboColors,new Float32Array(Color.getColorFlattenArray(shapeColors)),gl.DYNAMIC_DRAW);
    }

    function updateUniforms() {
        shapeShader.setUniform2FVector("u_translationAmount",translationAmount);
        shapeShader.setUniform2FVector("u_scale",scaleAmount);
        shapeShader.setUniform1f("u_rotationAngle", rotationAmount);
        shapeShader.setUniform3FVector("u_center",[centerPoint.x, centerPoint.y,centerPoint.z]);
    }

    initializeEvents();
    function initializeEvents() {
        document.getElementById("colorPicker").addEventListener("input", (event) => {
            let colorHex = event.target.value;
            selectedColor = Color.hexToNormalizedColor(colorHex);
        });

        document.addEventListener('mousedown', (event) => {
            let bounds =canvas.getBoundingClientRect()
            let isCursorInCanvas =  !(event.clientX > canvas.width + bounds.x || event.clientX < bounds.x) && !(event.clientY > canvas.height + bounds.y || event.clientY < bounds.y)
            if(event.button === 0 && canvasState === States.Draw && isCursorInCanvas){
                shapePoints.push(new Point(2*((event.clientX-bounds.x-canvas.width/2) / canvas.width), -2*((event.y-bounds.y-canvas.height/2) / canvas.height)));
                shapeColors.push(selectedColor);
            }
        });

        document.getElementById("Draw").addEventListener("click", function (){
            if(!(canvasState === States.None || canvasState === States.Clear)) return;
            canvasState = States.Draw
        });

        document.getElementById("Fill").addEventListener("click", function (){
            if(canvasState === States.Fill) return;
            turnVerticesCounterClockwise(shapePoints);
            canvasState = States.Fill
            resetToInitial();
        });

        document.getElementById("Clear").addEventListener("click", function (){
            canvasState = States.Clear
            resetToInitial();
        });

        document.getElementById("Right").addEventListener("click", function (){
            if(!(canvasState === States.Fill)) return;
            translationAmount[0] += translationStep;
        });
        document.getElementById("Left").addEventListener("click", function (){
            if(!(canvasState === States.Fill)) return;
            translationAmount[0] -= translationStep;
        });
        document.getElementById("Up").addEventListener("click", function (){
            if(!(canvasState === States.Fill)) return;
            translationAmount[1] += translationStep;
        });
        document.getElementById("Down").addEventListener("click", function (){
            if(!(canvasState === States.Fill)) return;
            translationAmount[1] -= translationStep;
        });
        document.getElementById("Clockwise").addEventListener("click", function (){
            if(!(canvasState === States.Fill)) return;
            rotationAmount -= rotationStep;
        });
        document.getElementById("Counterclockwise").addEventListener("click", function (){
            if(!(canvasState === States.Fill)) return;
            rotationAmount += rotationStep;
        });
        document.getElementById("Scale").addEventListener("click", function (event){
            if(!(canvasState === States.Fill)) return;
            scaleAmount[0] = event.target.value;
            scaleAmount[1] = event.target.value;
        });
    }


    render();
    function render(){
        updateData();
        updateUniforms();

        let drawMode = gl.POINTS;

        if(canvasState === States.Draw){
            drawMode = shapePoints.length > 1 ? gl.LINE_STRIP : gl.POINTS;
            fillingState = States.None;
        }
        else if(canvasState === States.Fill){
            drawMode = gl.TRIANGLES;
            fillingState = fillingState === States.None ? States.Triangulate:States.Fill;
        }
        else if (canvasState === States.Clear){
            shapePoints = [];
            shapeColors = [];
            eboLength = 0;
            centerPoint = new Point(0,0,0);
            fillingState = States.None;
        }

        if(fillingState === States.Triangulate){
            centerPoint = findCenterPoint(shapePoints);
            let eboValues = triangulation(shapePoints);
            eboLength = eboValues.length;
            updateBufferData(gl,gl.ELEMENT_ARRAY_BUFFER,eboVertices,new Int32Array(eboValues),gl.DYNAMIC_DRAW);
            fillingState = States.Fill;
        }

        clearGlBuffer(gl);

        if(canvasState === States.Fill){
            drawVAOwithElements(gl,shapeShader,vao,drawMode,eboLength,gl.UNSIGNED_INT,0)
        }
        else {
            drawVAOwithArray(gl,shapeShader,vao,drawMode,0,shapeColors.length);
        }

        requestAnimationFrame(render);
    }

}


