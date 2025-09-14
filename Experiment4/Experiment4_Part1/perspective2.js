let canvas;
let gl;

let NumVertices  = 36;

let pointsArray = [];
let colorsArray = [];

let vertices = [
    vec4(-0.5, 0,  0, 1.0),
    vec4(0,  0,  -0.5, 1.0),
    vec4(0.5,  0,  0, 1.0),
    vec4(0, 0,  0.5, 1.0),
    vec4(0,  0.5, 0, 1.0),

];

let vertexColors = [
    vec4( 1.0, 0.0, 1.0, 1.0 ),  // magenta
    vec4( 1.0, 0.0, 0.0, 1.0 ),  // red
    vec4( 1.0, 1.0, 0.0, 1.0 ),  // yellow
    vec4( 0.0, 1.0, 0.0, 1.0 ),  // green
    vec4( 0.0, 0.0, 1.0, 1.0 ),  // blue

];


let near = 0.3;
let far = 3.0;
let radius = 4.0;
let theta  = 0.0;
let phi    = 0.0;
let dr = 5.0 * Math.PI/180.0;

let  fovy = 45.0;  // Field-of-view in Y direction angle (in degrees)
let  aspect = 1.0;       // Viewport aspect ratio

let modelViewMatrix, projectionMatrix;
let modelViewMatrixLoc, projectionMatrixLoc;
let eye;
const at = vec3(0.0, 0.0, 0.0);
const up = vec3(0.0, 1.0, 0.0);



function quad(a, b, c, d) {
    pointsArray.push(vertices[a]);
    colorsArray.push(vertexColors[a]);
    pointsArray.push(vertices[b]);
    colorsArray.push(vertexColors[a]);
    pointsArray.push(vertices[c]);
    colorsArray.push(vertexColors[a]);
    pointsArray.push(vertices[a]);
    colorsArray.push(vertexColors[a]);
    pointsArray.push(vertices[c]);
    colorsArray.push(vertexColors[a]);
    pointsArray.push(vertices[d]);
    colorsArray.push(vertexColors[a]);
}

function trig(a,b,c){
    pointsArray.push(vertices[a]);
    colorsArray.push(vertexColors[a]);
    pointsArray.push(vertices[b]);
    colorsArray.push(vertexColors[a]);
    pointsArray.push(vertices[c]);
    colorsArray.push(vertexColors[a]);
}

function colorCube()
{
    quad( 0, 1, 2, 3 );
    trig( 4, 0, 1);
    trig( 1, 2, 4);
    trig( 2, 3, 4);
    trig( 3, 0, 4);

    console.log(pointsArray);

}


window.onload = function init() {
    const canvas = document.querySelector("#glCanvas");
    gl = canvas.getContext("webgl2");

    const maxThetaPhi = 90*Math.PI/180.0;
    const minThetaPhi = -90*Math.PI/180.0;

    if ( !gl ) { alert( "WebGL isn't available" ); }

    gl.viewport( 0, 0, canvas.width, canvas.height );

    aspect =  canvas.width/canvas.height;

    gl.clearColor( 1.0, 1.0, 1.0, 1.0 );

    gl.enable(gl.DEPTH_TEST);

    //
    //  Load shaders and initialize attribute buffers
    //
    let program = initShaders( gl, "vertex-shader", "fragment-shader" );
    gl.useProgram( program );

    colorCube();

    let cBuffer = gl.createBuffer();
    gl.bindBuffer( gl.ARRAY_BUFFER, cBuffer);
    gl.bufferData( gl.ARRAY_BUFFER, flatten(colorsArray), gl.STATIC_DRAW );

    let vColor = gl.getAttribLocation( program, "vColor" );
    gl.vertexAttribPointer( vColor, 4, gl.FLOAT, false, 0, 0 );
    gl.enableVertexAttribArray( vColor);

    let vBuffer = gl.createBuffer();
    gl.bindBuffer( gl.ARRAY_BUFFER, vBuffer);
    gl.bufferData( gl.ARRAY_BUFFER, flatten(pointsArray), gl.STATIC_DRAW );

    let vPosition = gl.getAttribLocation( program, "vPosition" );
    gl.vertexAttribPointer( vPosition, 4, gl.FLOAT, false, 0, 0 );
    gl.enableVertexAttribArray( vPosition );

    modelViewMatrixLoc = gl.getUniformLocation( program, "modelViewMatrix" );
    projectionMatrixLoc = gl.getUniformLocation( program, "projectionMatrix" );

// sliders for viewing parameters
    let enablePointerApi = false;
    document.getElementById("zFarSlider").onchange = function() {
        far = event.srcElement.value;
    };
    document.getElementById("zNearSlider").onchange = function() {
        near = event.srcElement.value;
    };
    document.getElementById("radiusSlider").onchange = function() {
        radius = event.srcElement.value;
    };
    // document.getElementById("thetaSlider").onchange = function() {
    //     theta = event.srcElement.value* Math.PI/180.0;
    // };
    // document.getElementById("phiSlider").onchange = function() {
    //     phi = event.srcElement.value* Math.PI/180.0;
    // };
    document.getElementById("aspectSlider").onchange = function() {
        aspect = event.srcElement.value;
    };
    document.getElementById("fovSlider").onchange = function() {
        fovy = event.srcElement.value;
    };
    document.addEventListener('mousemove', (event) => {
        if(!enablePointerApi) return;
        let tX = (event.x+20)/(canvas.width);
        // if(tX>1){
        //     tX = 1
        // }

        let tY = (event.y+20)/(canvas.height);

        // if (tY >1)tY = 1;
        theta = maxThetaPhi*tX + minThetaPhi*(1-tX);
        phi = maxThetaPhi*tY + minThetaPhi*(1-tY);
        console.log(phi)
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'p') {
            if (!document.pointerLockElement) {
                canvas.requestPointerLock({
                    unadjustedMovement: true,
                });
            }

        }
    });
    document.addEventListener("pointerlockchange", lockChangeAlert, false);
    function lockChangeAlert() {
        if (document.pointerLockElement === canvas) {
            console.log("The pointer lock status is now locked");
            document.addEventListener("mousemove", updatePosition, false);
        } else {
            console.log("The pointer lock status is now unlocked");
            document.removeEventListener("mousemove", updatePosition, false);
        }
    }
    let movX = 0;
    let movY = 0;
    function updatePosition(event){
        movX += event.movementX;
        movY += event.movementY;
        let tX = (movX)/canvas.width;


        let tY = (movY)/canvas.height;

        theta = maxThetaPhi*tX + minThetaPhi*(1-tX);
        phi = maxThetaPhi*tY + minThetaPhi*(1-tY);
    }



    render();
}


let render = function(){

    gl.clear( gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    eye = vec3(radius*Math.sin(theta)*Math.cos(phi),
        radius*Math.sin(theta)*Math.sin(phi), radius*Math.cos(theta));
    modelViewMatrix = lookAt(eye, at , up);
    projectionMatrix = perspective(fovy, aspect, near, far);

    gl.uniformMatrix4fv( modelViewMatrixLoc, false, flatten(modelViewMatrix) );
    gl.uniformMatrix4fv( projectionMatrixLoc, false, flatten(projectionMatrix) );

    gl.drawArrays( gl.TRIANGLES, 0, NumVertices );
    requestAnimFrame(render);
}
