"use strict";

async function loadShaders(){
    const canvas = document.querySelector("#glCanvas");
    const gl = canvas.getContext("webgl2");

    if (!gl) {
        alert("WebGL not supported!");
        return;
    }
    const shapeShader = await initShader("Shaders/ShapeVertex.glsl","Shaders/ShapeFragment.glsl",gl);
    const sphereShader = await initShader("Shaders/PbrVertex.glsl","Shaders/PbrFragment.glsl",gl);
    return [shapeShader,sphereShader]
}

function clearGlBuffer(gl){
    gl.clearColor(0.0,0.0,0.0,1.0);
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
}

loadShaders().then(shaders => test(shaders))
//after the loading of the shader the main function is called and executed with said shaders


class RotateAxisY extends SceneObjectScript{
    rotationStep;
    Start() {
        super.Start();
        this.rotationStep = 1;
    }

    Update() {
        super.Update();
        let amount = this.rotationStep
        this.sceneObject.transform.rotation = add(this.sceneObject.transform.rotation, vec3(0,amount,0));
    }
}



async function test(shaders) {
    const canvas = document.querySelector("#glCanvas");
    const gl = canvas.getContext("webgl2");

    if (!gl) {
        alert("WebGL not supported!");
        return;
    }

    gl.enable(gl.CULL_FACE)
    const shapeShader = shaders[0];
    const sphereShader = shaders[1];

    async function setupSceneObjects(numOfMeshes) {
        let returnList = []
        for (let i = 0; i < numOfMeshes; i++) {

            let sceneObject = await createModelObject("resources/bitki.obj","resources/bitki.mtl",shapeShader,gl)

            returnList.push(sceneObject);
        }
        return returnList;
    }


    let sceneObjects = await setupSceneObjects(1);


    shapeShader.setUniform3FVector("lightColor", [1, 1, 1]);

    sphereShader.setUniform3FVector("lightColor", [1, 1, 1]);



    const sphereRadius = 15;
    const sphereMesh = await createSphere(gl, sphereShader,sphereRadius);
    const sphereObject = new SceneObject(sphereMesh, sphereShader);

    sphereObject.transform.position = vec3(0,-sphereRadius,0);

    sceneObjects.push(sphereObject);


    new RotateAxisY(sceneObjects[0])
    new RotateAxisY(sceneObjects[1])


    let scene = new Scene(sceneObjects,new Camera(),canvas);


    eventHandlers();
    function eventHandlers() {
        let activeButton = null;

        function updateMouseMovement(event) {
            if (activeButton === 0) {
                // Left button: Camera rotation
                scene.camera.processCameraRotation(event.movementX, -event.movementY);
            } else if (activeButton === 2) {
                // Right button: Camera lateral movement
                scene.camera.processCameraMovement(event.movementX, -event.movementY);
            }
        }
        function handleMouseDown(event) {
            activeButton = event.button; // Set the active button
        }

        function handleMouseUp(event) {
            if (event.button === activeButton) {
                activeButton = null; // Clear active button if released
            }
        }



        pointerLockEvents();
        function pointerLockEvents() {
            document.addEventListener('keydown', (event) => {
                if (event.key === 'p') {
                    if (!document.pointerLockElement) {
                        canvas.requestPointerLock({
                            unadjustedMovement: true,
                        });
                    }
                }
            });
            document.addEventListener('pointerlockchange', () => {
                if (document.pointerLockElement === canvas) {
                    document.addEventListener('mousemove', updateMouseMovement);
                    document.addEventListener('mousedown', handleMouseDown);
                    document.addEventListener('mouseup', handleMouseUp);
                } else {
                    console.log('Pointer unlocked');
                    document.removeEventListener('mousemove', updateMouseMovement);
                    document.removeEventListener('mousedown', handleMouseDown);
                    document.removeEventListener('mouseup', handleMouseUp);
                }
            });

            document.addEventListener('keydown', (e) => {
                if (e.code === 'Escape' && document.pointerLockElement === canvas) {
                    document.exitPointerLock();
                }
            });

            document.addEventListener("wheel",(e)=>{
                scene.camera.processZoom(e.deltaY <= 0 ? 1 : -1);
            });
        }
    }

    function resizeCanvasToDisplaySize() {
        const displayWidth = window.innerWidth;
        const displayHeight = window.innerHeight;

        if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
            canvas.width = displayWidth;
            canvas.height = displayHeight;

            gl.viewport(0, 0, canvas.width, canvas.height);
        }
    }

    let lightRotationAngle = 0;

    function updateLight() {
        // Calculate rotating light direction
        // Start with base direction pointing down and forward
        const rotationSpeed = 0.01;
        lightRotationAngle += rotationSpeed;

        // Rotate around X-axis:
        // y' = y*cos(θ) - z*sin(θ)
        // z' = y*sin(θ) + z*cos(θ)
        const y = -1 * Math.cos(lightRotationAngle) - (-1) * Math.sin(lightRotationAngle);
        const z = -1 * Math.sin(lightRotationAngle) + (-1) * Math.cos(lightRotationAngle);

        const rotatedLightDir = normalize(vec3(0, y, z));

        // Update both shaders with new light direction
        shapeShader.setUniform3FVector("lightDir", rotatedLightDir);
        sphereShader.setUniform3FVector("lightDir", rotatedLightDir);
    }

    scene.Start();

    render();
    function render() {

        resizeCanvasToDisplaySize();
        updateLight();
        clearGlBuffer(gl);
        scene.Update()
        requestAnimationFrame(render);
    }
}