const YAW         = -90.0;
const PITCH       =  0.0;
const SPEED       =  0.005;
const SENSITIVITY =  0.01;
const ZOOM        =  45.0;

class Camera{
    position;
    front;
    up;
    right;
    worldUp;

    yaw;
    pitch;

    movementSpeed;
    mouseSensitivity;
    zoom;

    target;
    radius;
    constructor(position = vec3(0,0,0), up = vec3(0,1,0), yaw = YAW, pitch = PITCH, target = vec3(0, 0, 0), radius = -1000) {
        this.front = vec3(0,0,-1);
        this.movementSpeed = SPEED;
        this.mouseSensitivity = SENSITIVITY;
        this.zoom = ZOOM;


        this.position = position;
        this.worldUp = up;
        this.yaw = yaw;
        this.pitch = pitch;

        this.target = target;
        this.radius = radius;

        this.updateCameraVectors();
    }


    updateCameraVectors() {
        let posX = this.target[0] + this.radius * Math.cos(radians(this.yaw)) * Math.cos(radians(this.pitch));
        let posY = this.target[1] + this.radius * Math.sin(radians(this.pitch));
        let posZ = this.target[2] + this.radius * Math.sin(radians(this.yaw)) * Math.cos(radians(this.pitch));

        this.position = vec3(posX, posY, posZ);

        this.front = normalize(subtract(this.target, this.position), false);

        this.right = normalize(cross(this.front, this.worldUp));
        this.up = normalize(cross(this.right, this.front));
    }

    getViewMatrix(){
        let view = lookAt(this.position,this.target,this.up);
        console.log(view);
        return view;
    }


    processCameraMovement(deltaX, deltaY) {
        let right = normalize(cross(this.front, this.up));
        let velocity = add(mult(deltaX*this.movementSpeed, right),mult(deltaY*this.movementSpeed,normalize(this.up)));

        this.target = add(this.target, velocity);

        this.updateCameraVectors();
    }

    processCameraRotation(xoffset, yoffset, constraintPitch = true){
        xoffset *= this.mouseSensitivity;
        yoffset *= this.mouseSensitivity;

        this.yaw += xoffset;
        this.pitch += yoffset;

        if(constraintPitch){
            if(this.pitch>89.0) this.pitch = 89.0;
            if(this.pitch<-89.0) this.pitch = -89.0;
        }

        this.updateCameraVectors()
    }

    processZoom(yoffset){
        this.zoom -= yoffset;
        if(this.zoom < 1.0) this.zoom = 1.0;
        if(this.zoom > 45.0) this.zoom = 45.0;
    }

}