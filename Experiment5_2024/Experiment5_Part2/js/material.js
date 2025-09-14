class Material {
    constructor(gl) {
        this.gl = gl;
        this.name = "";
        this.ambient = vec3(0, 0, 0);
        this.diffuse = vec3(0.8, 0.8, 0.8);
        this.specular = vec3(0, 0, 0);
        this.emissive = vec3(0, 0, 0);
        this.shininess = 0;
        this.opacity = 1.0;
        this.illumination = 1;

        this.diffuseMap = null;
        this.normalMap = null;
        this.specularMap = null;

        this.diffuseTexture = null;
        this.normalTexture = null;
        this.specularTexture = null;

        this.aoMap = null;
        this.roughnessMap = null;
        this.heightMap = null;

        this.aoTexture = null;
        this.roughnessTexture = null;
        this.heightTexture = null;
    }

    async loadTextures(basePath) {
        if (this.diffuseMap) {
            this.diffuseTexture = await this.loadTexture(this.diffuseMap,basePath);
        }
        if (this.normalMap) {
            this.normalTexture = await this.loadTexture(this.normalMap,basePath);
        }
        if (this.specularMap) {
            this.specularTexture = await this.loadTexture(this.specularMap,basePath);
        }
        if (this.aoMap) {
            this.aoTexture = await this.loadTexture(this.aoMap, basePath);
        }
        if (this.roughnessMap) {
            this.roughnessTexture = await this.loadTexture(this.roughnessMap, basePath);
        }
        if (this.heightMap) {
            this.heightTexture = await this.loadTexture(this.heightMap, basePath);
        }
    }

    async loadTexture(url,basePath) {
        url = basePath+url;
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.crossOrigin = 'anonymous';

            image.onload = () => {

                const texture = this.gl.createTexture();
                this.gl.bindTexture(this.gl.TEXTURE_2D, texture);

                this.gl.texImage2D(
                    this.gl.TEXTURE_2D,
                    0,
                    this.gl.RGBA,
                    this.gl.RGBA,
                    this.gl.UNSIGNED_BYTE,
                    image
                );

                this.gl.generateMipmap(this.gl.TEXTURE_2D);
                this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.REPEAT);
                this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.REPEAT);
                this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR_MIPMAP_LINEAR);
                this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);

                resolve(texture);
            };

            image.onerror = (err) => {
                console.error("Failed to load texture:", url, err);
                reject(err);
            };

            image.src = url;
        });
    }

    apply(shader) {
        const gl = this.gl;


        shader.setUniform3FVector("materialAmbient", this.ambient);
        shader.setUniform3FVector("materialDiffuse", this.diffuse);
        shader.setUniform3FVector("materialSpecular", this.specular);
        shader.setUniform1f("materialShininess", this.shininess);
        shader.setUniform1f("materialOpacity", this.opacity);

        let textureUnit = 0;

        if (this.diffuseTexture) {
            gl.activeTexture(gl.TEXTURE0 + textureUnit);
            gl.bindTexture(gl.TEXTURE_2D, this.diffuseTexture);
            shader.setUniform1i("diffuseMap", textureUnit);
            shader.setUniform1f("hasDiffuseMap", 1.0);
            textureUnit++;
        } else {
            shader.setUniform1f("hasDiffuseMap", 0.0);
        }

        if (this.normalTexture) {
            gl.activeTexture(gl.TEXTURE0 + textureUnit);
            gl.bindTexture(gl.TEXTURE_2D, this.normalTexture);
            shader.setUniform1i("normalMap", textureUnit);
            shader.setUniform1f("hasNormalMap", 1.0);
            textureUnit++;
        } else {
            shader.setUniform1f("hasNormalMap", 0.0);
        }

        if (this.specularTexture) {
            gl.activeTexture(gl.TEXTURE0 + textureUnit);
            gl.bindTexture(gl.TEXTURE_2D, this.specularTexture);
            shader.setUniform1i("specularMap", textureUnit);
            shader.setUniform1f("hasSpecularMap", 1.0);
            textureUnit++;
        } else {
            shader.setUniform1f("hasSpecularMap", 0.0);
        }

        // Bind additional PBR textures
        const textures = [
            { map: this.aoTexture, uniform: "aoMap" },
            { map: this.roughnessTexture, uniform: "roughnessMap" },
            { map: this.heightTexture, uniform: "heightMap" }
        ];

        for (const tex of textures) {
            if (tex.map) {
                this.gl.activeTexture(this.gl.TEXTURE0 + textureUnit);
                this.gl.bindTexture(this.gl.TEXTURE_2D, tex.map);
                shader.setUniform1i(tex.uniform, textureUnit);
                textureUnit++;
            }
        }


        for(let i = textureUnit; i < 8; i++) {
            this.gl.activeTexture(this.gl.TEXTURE0 + i);
            this.gl.bindTexture(this.gl.TEXTURE_2D, null);
        }
    }
}

class SubMesh {
    constructor(indices, material) {
        this.indices = indices;
        this.material = material;
        this.indexBuffer = null;
    }
}
