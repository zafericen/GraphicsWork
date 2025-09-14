class MTLParser {
    constructor() {
        this.materials = new Map();
        this.currentMaterial = null;
    }

    // Parse the full MTL file content
    parse(mtlContent) {
        const lines = mtlContent.split('\n');

        for (let line of lines) {
            line = line.trim();
            if (!line || line.startsWith('#')) continue;

            // Split only on first space to keep filename intact
            const firstSpace = line.indexOf(' ');
            const command = line.substring(0, firstSpace);
            const remainder = line.substring(firstSpace + 1).trim();

            switch (command) {
                case 'newmtl':
                    this.handleNewMaterial(remainder);
                    break;
                case 'Ns':
                    this.currentMaterial.shininess = parseFloat(remainder);
                    break;
                case 'Ka':
                    const ambientParts = remainder.split(/\s+/);
                    this.currentMaterial.ambient = [
                        parseFloat(ambientParts[0]),
                        parseFloat(ambientParts[1]),
                        parseFloat(ambientParts[2])
                    ];
                    break;
                case 'Kd':
                    const diffuseParts = remainder.split(/\s+/);
                    this.currentMaterial.diffuse = [
                        parseFloat(diffuseParts[0]),
                        parseFloat(diffuseParts[1]),
                        parseFloat(diffuseParts[2])
                    ];
                    break;
                case 'Ks':
                    const specularParts = remainder.split(/\s+/);
                    this.currentMaterial.specular = [
                        parseFloat(specularParts[0]),
                        parseFloat(specularParts[1]),
                        parseFloat(specularParts[2])
                    ];
                    break;
                case 'Ke':
                    const emissiveParts = remainder.split(/\s+/);
                    this.currentMaterial.emissive = [
                        parseFloat(emissiveParts[0]),
                        parseFloat(emissiveParts[1]),
                        parseFloat(emissiveParts[2])
                    ];
                    break;
                case 'Ni':
                    this.currentMaterial.opticalDensity = parseFloat(remainder);
                    break;
                case 'd':
                    this.currentMaterial.opacity = parseFloat(remainder);
                    break;
                case 'illum':
                    this.currentMaterial.illumination = parseInt(remainder);
                    break;
                case 'map_Kd':
                case 'map_Bump':
                case 'map_Ks':
                    // Handle texture paths with spaces
                    if (command === 'map_Kd') {
                        this.currentMaterial.diffuseMap = this.cleanTexturePath(remainder);
                    } else if (command === 'map_Bump') {
                        this.currentMaterial.normalMap = this.cleanTexturePath(remainder);
                    } else if (command === 'map_Ks') {
                        this.currentMaterial.specularMap = this.cleanTexturePath(remainder);
                    }
                    break;
            }
        }

        return this.materials;
    }

    handleNewMaterial(name) {
        this.currentMaterial = {
            name: name,
            ambient: [0, 0, 0],
            diffuse: [0.8, 0.8, 0.8],
            specular: [0, 0, 0],
            emissive: [0, 0, 0],
            shininess: 0,
            opacity: 1.0,
            illumination: 1,
            diffuseMap: null,
            normalMap: null,
            specularMap: null
        };
        this.materials.set(name, this.currentMaterial);
    }

    cleanTexturePath(path) {
        return path.replace(/\\/g, '/');
    }
}
