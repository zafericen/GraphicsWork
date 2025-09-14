"use strict";

var canvas;
var gl;

var theta = 0.0;
var thetaLoc;

var speed = 0.1;

function randomColor(){
    return vec4(Math.random(),Math.random(),Math.random(),1.0)
}

var colors=[
    randomColor(),
    randomColor(),
    randomColor(),
    randomColor()
]

window.onload = function init()
{
    canvas = document.getElementById( "gl-canvas" );

    gl = canvas.getContext("webgl2");
    if ( !gl ) { alert( "WebGL isn't available" ); }

    //
    //  Configure WebGL
    //
    gl.viewport( 0, 0, canvas.width, canvas.height );
    gl.clearColor( 1.0, 1.0, 1.0, 1.0 );

    //  Load shaders and initialize attribute buffers
    var program = initShaders( gl, "vertex-shader", "fragment-shader" );
    gl.useProgram( program );

    var vertices = [
        vec2(  0,  1 ),
        vec2(  -1,  0 ),
        vec2( 1,  0 ),
        vec2(  0, -1 )
    ];




    var vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    var bufferId = gl.createBuffer();
    gl.bindBuffer( gl.ARRAY_BUFFER, bufferId );
    gl.bufferData( gl.ARRAY_BUFFER, flatten(vertices), gl.STATIC_DRAW );
    // Associate out shader variables with our data buffer

    var vPosition = gl.getAttribLocation( program, "vPosition" );
    gl.vertexAttribPointer( vPosition, 2, gl.FLOAT, false, 0, 0 );
    gl.enableVertexAttribArray( vPosition );

    var bufferColorId = gl.createBuffer();
    gl.bindBuffer( gl.ARRAY_BUFFER, bufferColorId );
    gl.bufferData( gl.ARRAY_BUFFER, flatten(colors), gl.STATIC_DRAW );

    // Associate out shader variables with our data buffer

    var vColor = gl.getAttribLocation( program,"vColor");
    gl.vertexAttribPointer( vColor, 4, gl.FLOAT, false, 0, 0 );
    gl.enableVertexAttribArray( vColor );

    // Associate out shader variables with our data buffer

    thetaLoc = gl.getUniformLocation( program, "theta" );

    document.getElementById("Toggle").addEventListener("click", function (){
        speed = -1*speed;
    });

    document.getElementById("SpeedUp").addEventListener("click", function (){
        speed = 1.1*speed;
    });

    document.getElementById("SlowDown").addEventListener("click", function (){
        speed = 0.9*speed;
    });

    document.getElementById("Color").addEventListener("click", function (){
        for (let i = 0; i < colors.length; i++) {
            colors[i] = randomColor();
        }
    });

    render();

    function render() {

        gl.clear( gl.COLOR_BUFFER_BIT );

        theta += speed;
        gl.uniform1f( thetaLoc, theta );

        gl.bindBuffer( gl.ARRAY_BUFFER, bufferColorId );
        gl.bufferData( gl.ARRAY_BUFFER, flatten(colors), gl.STATIC_DRAW );

        gl.drawArrays( gl.TRIANGLE_STRIP, 0, 4 );

        requestAnimationFrame(render);
    }
};

