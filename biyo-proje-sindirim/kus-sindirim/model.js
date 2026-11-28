const stage = document.querySelector(".anatomy");
const canvas = document.querySelector(".bird-3d");
const labelElements = Array.from(document.querySelectorAll("[data-organ-label]"));
const controls = {
    zoomIn: document.querySelector('[data-model-control="zoom-in"]'),
    zoomOut: document.querySelector('[data-model-control="zoom-out"]'),
    reset: document.querySelector('[data-model-control="reset"]'),
    rotation: document.querySelector('[data-model-control="rotation"]')
};

if (!(stage instanceof HTMLElement) || !(canvas instanceof HTMLCanvasElement)) {
    throw new Error("3D kuş sindirim sistemi modeli için gerekli HTML elemanları bulunamadı.");
}

if (labelElements.length !== 8) {
    throw new Error("3D modelin organ etiketleri eksik veya hatalı.");
}

if (Object.values(controls).some((control) => !(control instanceof HTMLButtonElement))) {
    throw new Error("3D model kontrolleri eksik veya hatalı.");
}

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.82;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
camera.position.set(-0.1, 0.06, 8.2);

scene.add(new THREE.HemisphereLight(0xffe6cc, 0x392529, 1.15));

const keyLight = new THREE.DirectionalLight(0xffd5b3, 1.8);
keyLight.position.set(-4, 5, 6);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xc77a66, 1.1);
rimLight.position.set(4, 1, -4);
scene.add(rimLight);

const model = new THREE.Group();
model.rotation.y = -0.05;
scene.add(model);

const materials = {
    body: new THREE.MeshStandardMaterial({
        color: 0x9bdce3,
        roughness: 0.9,
        transparent: true,
        opacity: 0.27,
        depthWrite: false,
        side: THREE.DoubleSide,
        flatShading: true
    }),
    wing: new THREE.MeshStandardMaterial({
        color: 0x91d3e2,
        roughness: 0.9,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        flatShading: true
    }),
    farFeather: new THREE.MeshStandardMaterial({ color: 0x20252a, roughness: 0.9, flatShading: true }),
    feather: new THREE.MeshStandardMaterial({ color: 0x273c4d, roughness: 0.9, flatShading: true }),
    neck: new THREE.MeshStandardMaterial({
        color: 0xa2dbe1,
        roughness: 0.9,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
        side: THREE.DoubleSide,
        flatShading: true
    }),
    face: new THREE.MeshStandardMaterial({
        color: 0xf2f0e9,
        roughness: 0.84,
        flatShading: true
    }),
    beak: new THREE.MeshStandardMaterial({ color: 0xd8a54e, roughness: 0.76, flatShading: true }),
    cere: new THREE.MeshStandardMaterial({ color: 0x4aa8c2, roughness: 0.72, flatShading: true }),
    eyeRing: new THREE.MeshStandardMaterial({ color: 0xf3e7c2, roughness: 0.65, flatShading: true }),
    eye: new THREE.MeshStandardMaterial({ color: 0x17232b, roughness: 0.38, flatShading: true }),
    eyeGlint: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    cheek: new THREE.MeshStandardMaterial({ color: 0x8272b0, roughness: 0.8, flatShading: true }),
    barring: new THREE.MeshStandardMaterial({ color: 0x171a1d, roughness: 0.88, flatShading: true }),
    throatSpot: new THREE.MeshStandardMaterial({ color: 0x273c4d, roughness: 0.85, flatShading: true }),
    wingBar: new THREE.MeshStandardMaterial({ color: 0x121619, roughness: 0.86, flatShading: true }),
    wingBarLight: new THREE.MeshStandardMaterial({ color: 0xf7f6ef, roughness: 0.86, flatShading: true }),
    tail: new THREE.MeshStandardMaterial({ color: 0x263e53, roughness: 0.88, flatShading: true }),
    esophagus: new THREE.MeshStandardMaterial({ color: 0xdca17e, roughness: 0.72, flatShading: true }),
    crop: new THREE.MeshStandardMaterial({ color: 0xc77d62, roughness: 0.8, flatShading: true }),
    liver: new THREE.MeshStandardMaterial({ color: 0x96534a, roughness: 0.82, flatShading: true }),
    proventriculus: new THREE.MeshStandardMaterial({ color: 0xd08b67, roughness: 0.8, flatShading: true }),
    gizzard: new THREE.MeshStandardMaterial({ color: 0xa6554b, roughness: 0.82, flatShading: true }),
    pancreas: new THREE.MeshStandardMaterial({ color: 0xe2a276, roughness: 0.78, flatShading: true }),
    intestine: new THREE.MeshStandardMaterial({ color: 0xd9926c, roughness: 0.74, flatShading: true }),
    ceca: new THREE.MeshStandardMaterial({ color: 0xb96955, roughness: 0.82, flatShading: true }),
    colon: new THREE.MeshStandardMaterial({ color: 0x985a4d, roughness: 0.84, flatShading: true }),
    cloaca: new THREE.MeshStandardMaterial({ color: 0x8e5548, roughness: 0.84, flatShading: true }),
    leg: new THREE.MeshStandardMaterial({ color: 0xa97882, roughness: 0.86, flatShading: true })
};

function addLowPolyOrgan(material, position, scale, detail) {
    const geometry = new THREE.IcosahedronGeometry(1, detail === undefined ? 1 : detail);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.scale.set(scale[0], scale[1], scale[2]);
    model.add(mesh);
    return mesh;
}

function addTube(points, radius, material, segments) {
    const curve = new THREE.CatmullRomCurve3(
        points.map((point) => new THREE.Vector3(point[0], point[1], point[2]))
    );
    const geometry = new THREE.TubeGeometry(curve, segments || 36, radius, 5, false);
    const mesh = new THREE.Mesh(geometry, material);
    model.add(mesh);
    return mesh;
}

function createNameTagTexture(name) {
    const nameTagCanvas = document.createElement("canvas");
    nameTagCanvas.width = 512;
    nameTagCanvas.height = 128;

    const context = nameTagCanvas.getContext("2d");
    const minecraftFont = new FontFace("Minecraft", "url('../Minecraft.ttf')");
    document.fonts.add(minecraftFont);

    const texture = new THREE.CanvasTexture(nameTagCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;

    function drawNameTag(fontFamily = '58px "Minecraft"') {
        context.clearRect(0, 0, nameTagCanvas.width, nameTagCanvas.height);
        context.fillStyle = "rgba(128, 128, 128, 0.55)";
        context.fillRect(56, 22, 400, 84);
        context.fillStyle = "#ffffff";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.font = fontFamily;
        context.shadowColor = "rgba(0, 0, 0, 0.95)";
        context.shadowOffsetX = 4;
        context.shadowOffsetY = 4;
        context.fillText(name, 256, 67);
        texture.needsUpdate = true;
    }

    minecraftFont.load().then(() => {
        drawNameTag();
    }).catch(() => {
        drawNameTag("bold 58px monospace");
    });

    drawNameTag();
    return texture;
}

function addSurfaceTube(material, center, scale, points, radius, side = 1) {
    const surfacePoints = points.map(([x, y]) => {
        const normalizedX = (x - center[0]) / scale[0];
        const normalizedY = (y - center[1]) / scale[1];
        const depth = Math.sqrt(Math.max(0, 1 - normalizedX ** 2 - normalizedY ** 2));
        return [x, y, center[2] + side * (scale[2] * depth + 0.012)];
    });
    return addTube(surfacePoints, radius, material, 12);
}

const bodyCenter = [0.05, 0.12, -0.08];
const bodyScale = [1.08, 0.88, 0.62];
addLowPolyOrgan(materials.body, bodyCenter, bodyScale, 2);
addLowPolyOrgan(materials.body, [-0.46, 0.1, -0.03], [0.64, 0.68, 0.53], 2);

addTube([[-0.94, 0.64, -0.02], [-0.82, 0.4, 0.02], [-0.72, 0.16, 0.06]], 0.22, materials.neck, 20);
const headCenter = [-1.02, 0.79, 0];
const headScale = [0.4, 0.38, 0.32];
addLowPolyOrgan(materials.face, headCenter, headScale, 2);

const nameTagMaterial = new THREE.SpriteMaterial({
    map: createNameTagTexture("Mavis <3"),
    transparent: true,
    depthTest: true,
    depthWrite: false
});
const nameTag = new THREE.Sprite(nameTagMaterial);
nameTag.position.set(-1.02, 1.42, 0);
nameTag.scale.set(1.15, 0.29, 1);
nameTag.renderOrder = 10;
model.add(nameTag);

const beak = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 5), materials.beak);
beak.position.set(-1.4, 0.76, 0.1);
beak.rotation.z = Math.PI / 2;
model.add(beak);
addLowPolyOrgan(materials.beak, [-1.35, 0.68, 0.12], [0.12, 0.055, 0.09], 0);
addLowPolyOrgan(materials.cere, [-1.29, 0.78, 0.29], [0.075, 0.045, 0.025], 1);
addLowPolyOrgan(materials.eyeRing, [-1.14, 0.9, 0.29], [0.065, 0.067, 0.028], 1);
addLowPolyOrgan(materials.eye, [-1.15, 0.9, 0.315], [0.035, 0.042, 0.02], 1);
addLowPolyOrgan(materials.eyeGlint, [-1.16, 0.916, 0.334], [0.009, 0.01, 0.006], 0);
addLowPolyOrgan(materials.eyeRing, [-1.14, 0.9, -0.29], [0.065, 0.067, 0.028], 1);
addLowPolyOrgan(materials.eye, [-1.15, 0.9, -0.315], [0.035, 0.042, 0.02], 1);

addLowPolyOrgan(materials.cheek, [-0.86, 0.65, 0.27], [0.09, 0.07, 0.025], 1);
addLowPolyOrgan(materials.cheek, [-0.86, 0.65, -0.27], [0.09, 0.07, 0.025], 1);
[
    [-1.02, 0.56],
    [-0.94, 0.54],
    [-0.86, 0.56]
].forEach(([x, y]) => {
    const normalizedX = (x - headCenter[0]) / headScale[0];
    const normalizedY = (y - headCenter[1]) / headScale[1];
    const z = headCenter[2] + headScale[2] * Math.sqrt(1 - normalizedX ** 2 - normalizedY ** 2) + 0.014;
    addLowPolyOrgan(materials.throatSpot, [x, y, z], [0.025, 0.023, 0.014], 0);
});

[
    [[-0.91, 1.08], [-0.82, 1.03], [-0.73, 0.97]],
    [[-0.95, 1.02], [-0.85, 0.97], [-0.76, 0.9]],
    [[-0.98, 0.96], [-0.88, 0.9], [-0.79, 0.83]],
    [[-1.0, 0.9], [-0.9, 0.84], [-0.81, 0.77]]
].forEach((stripe) => {
    addSurfaceTube(materials.barring, headCenter, headScale, stripe, 0.012);
});

const wingCenter = [0.18, 0.2, 0.46];
const wingScale = [0.67, 0.39, 0.15];
const farWingCenter = [0.18, 0.2, -0.55];
addLowPolyOrgan(materials.wing, wingCenter, wingScale, 2);
addLowPolyOrgan(materials.wing, farWingCenter, wingScale, 2);

for (let index = 0; index < 6; index += 1) {
    const y = 0.36 - index * 0.055;
    const stripe = [
        [-0.38, y + 0.014],
        [-0.18, y - 0.014],
        [0.03, y + 0.016],
        [0.24, y - 0.013],
        [0.45, y + 0.014],
        [0.65, y - 0.01]
    ];
    const material = index % 2 === 0 ? materials.wingBar : materials.wingBarLight;
    const radius = index % 2 === 0 ? 0.018 : 0.015;
    addSurfaceTube(material, wingCenter, wingScale, stripe, radius);
    addSurfaceTube(material, farWingCenter, wingScale, stripe, radius, -1);
}

for (let index = 0; index < 6; index += 1) {
    const y = 0.56 + index * 0.023;
    const stripe = [
        [-0.36, y + 0.018],
        [-0.15, y - 0.016],
        [0.06, y + 0.019],
        [0.27, y - 0.017],
        [0.48, y + 0.015],
        [0.62, y - 0.01]
    ];
    const material = index % 2 === 0 ? materials.barring : materials.wingBarLight;
    const radius = index % 2 === 0 ? 0.016 : 0.013;
    addSurfaceTube(material, bodyCenter, bodyScale, stripe, radius);
    addSurfaceTube(material, bodyCenter, bodyScale, stripe, radius, -1);
}

[
    { position: [1.16, -0.06, 0], length: 0.88, angle: -2.08, material: materials.tail },
    { position: [1.18, -0.08, 0.055], length: 0.82, angle: -2.16, material: materials.feather },
    { position: [1.18, -0.1, -0.055], length: 0.82, angle: -2.0, material: materials.farFeather }
].forEach(({ position, length, angle, material }) => {
    const feather = new THREE.Mesh(new THREE.ConeGeometry(0.065, length, 5), material);
    feather.position.set(position[0], position[1], position[2]);
    feather.rotation.z = angle;
    model.add(feather);
});

const legs = [
    { x: -0.24, z: 0.2 },
    { x: 0.34, z: -0.18 }
];

legs.forEach(({ x, z }) => {
    addTube([[x, -0.36, z], [x + 0.02, -0.66, z], [x, -0.94, z]], 0.045, materials.leg, 16);
    addTube([[x, -0.94, z], [x - 0.17, -1.03, z + 0.055]], 0.026, materials.leg, 10);
    addTube([[x, -0.94, z], [x - 0.14, -1.05, z - 0.055]], 0.026, materials.leg, 10);
    addTube([[x, -0.94, z], [x + 0.14, -1.03, z + 0.055]], 0.026, materials.leg, 10);
    addTube([[x, -0.94, z], [x + 0.12, -1.05, z - 0.055]], 0.026, materials.leg, 10);
});

addTube([[-1.18, 0.67, 0.06], [-1.04, 0.5, 0.1], [-0.91, 0.3, 0.13], [-0.76, 0.18, 0.16]], 0.04, materials.esophagus, 24);
const crop = addLowPolyOrgan(materials.crop, [-0.7, 0.16, 0.1], [0.19, 0.24, 0.16]);
addTube([[-0.61, -0.01, 0.11], [-0.42, -0.04, 0.13], [-0.25, 0.01, 0.14]], 0.045, materials.esophagus, 16);

const liver = addLowPolyOrgan(materials.liver, [-0.2, 0.24, -0.05], [0.36, 0.2, 0.2]);
liver.rotation.z = -0.08;

const proventriculus = addLowPolyOrgan(materials.proventriculus, [-0.12, 0.02, 0.13], [0.16, 0.13, 0.12]);
proventriculus.rotation.z = -0.2;
addTube([[-0.21, 0.01, 0.14], [-0.01, -0.06, 0.15], [0.1, -0.14, 0.15]], 0.05, materials.esophagus, 16);

const gizzard = addLowPolyOrgan(materials.gizzard, [0.2, -0.18, 0.12], [0.25, 0.21, 0.18]);
gizzard.rotation.z = -0.22;

addLowPolyOrgan(materials.pancreas, [0.41, -0.29, -0.04], [0.2, 0.065, 0.08]);

const smallIntestinePoints = [
    [0.37, -0.2, 0.15], [0.51, -0.24, 0.16], [0.52, -0.35, 0.16],
    [0.4, -0.41, 0.15], [0.28, -0.35, 0.14], [0.1, -0.33, 0.14],
    [0.02, -0.41, 0.13], [0.2, -0.46, 0.13], [0.38, -0.42, 0.12],
    [0.28, -0.38, 0.11], [0.08, -0.41, 0.11], [0.02, -0.49, 0.1],
    [0.2, -0.53, 0.1], [0.42, -0.49, 0.1], [0.52, -0.42, 0.1]
];
addTube(smallIntestinePoints, 0.035, materials.intestine, 120);

addTube([[0.5, -0.42, 0.13], [0.4, -0.45, 0.13], [0.32, -0.4, 0.12], [0.29, -0.32, 0.11]], 0.04, materials.ceca, 24);
addTube([[0.5, -0.42, -0.1], [0.4, -0.45, -0.1], [0.32, -0.4, -0.1], [0.29, -0.32, -0.1]], 0.04, materials.ceca, 24);
addTube([[0.52, -0.42, 0.1], [0.64, -0.39, 0.14], [0.77, -0.32, 0.2]], 0.045, materials.colon, 24);
const cloaca = addLowPolyOrgan(materials.cloaca, [0.83, -0.28, 0.29], [0.075, 0.045, 0.025], 0);
cloaca.rotation.z = -0.35;

const labelAnchors = [
    new THREE.Vector3(-0.91, 0.3, 0.27),
    crop.position.clone().add(new THREE.Vector3(0, 0, 0.17)),
    liver.position.clone().add(new THREE.Vector3(0, 0, 0.2)),
    proventriculus.position.clone().add(new THREE.Vector3(0, 0, 0.12)),
    gizzard.position.clone().add(new THREE.Vector3(0, 0, 0.18)),
    new THREE.Vector3(0.2, -0.46, 0.2),
    new THREE.Vector3(0.4, -0.42, 0.18),
    cloaca.position.clone().add(new THREE.Vector3(0, 0, 0.03))
];

const labelOffsets = [
    [-18, -20],
    [-28, -2],
    [30, -16],
    [-28, 2],
    [30, -8],
    [-34, 24],
    [34, -12],
    [30, 12]
];

const labelNormal = new THREE.Vector3(0, 0, 1);
const clock = new THREE.Clock();
const activePointers = new Map();
let previousPinchDistance = 0;
let autoRotate = false;

controls.rotation.setAttribute("aria-pressed", String(autoRotate));
controls.rotation.setAttribute("aria-label", "Otomatik dönüşü aç");

function resize() {
    const bounds = stage.getBoundingClientRect();
    if (!bounds.width || !bounds.height) {
        return;
    }

    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.position.z = bounds.width < 560 ? 9.2 : 8.2;
    camera.updateProjectionMatrix();
    renderFrame();
}

function updateLabels() {
    const bounds = stage.getBoundingClientRect();
    model.updateMatrixWorld();
    camera.updateMatrixWorld();
    const surfaceNormal = labelNormal.clone().transformDirection(model.matrixWorld);

    labelAnchors.forEach((anchor, index) => {
        const worldPosition = anchor.clone().applyMatrix4(model.matrixWorld);
        const projected = worldPosition.clone().project(camera);
        const viewDirection = new THREE.Vector3().subVectors(camera.position, worldPosition).normalize();
        const visible = surfaceNormal.dot(viewDirection) > 0.12
            && projected.z >= -1 && projected.z <= 1
            && projected.x >= -1 && projected.x <= 1
            && projected.y >= -1 && projected.y <= 1;
        const label = labelElements[index];

        label.style.display = visible ? "block" : "none";
        if (visible) {
            const anchorX = (projected.x * 0.5 + 0.5) * bounds.width;
            const anchorY = (-projected.y * 0.5 + 0.5) * bounds.height;
            const [offsetX, offsetY] = labelOffsets[index];
            label.style.left = `${anchorX + offsetX}px`;
            label.style.top = `${anchorY + offsetY}px`;
            label.style.setProperty("--label-anchor-x", `${-offsetX}px`);
            label.style.setProperty("--label-anchor-y", `${-offsetY}px`);
        }
    });
}

function renderFrame() {
    updateLabels();
    renderer.render(scene, camera);
}

function setZoom(zoom) {
    camera.zoom = THREE.MathUtils.clamp(zoom, 0.7, 2.5);
    camera.updateProjectionMatrix();
    renderFrame();
}

function setAutoRotate(enabled) {
    autoRotate = enabled;
    controls.rotation.setAttribute("aria-pressed", String(autoRotate));
    controls.rotation.setAttribute("aria-label", autoRotate ? "Otomatik dönüşü kapat" : "Otomatik dönüşü aç");

    if (autoRotate) {
        clock.start();
        renderer.setAnimationLoop(() => {
            const delta = clock.getDelta();
            if (activePointers.size === 0) {
                model.rotation.y += delta * 0.18;
            }
            renderFrame();
        });
    } else {
        renderer.setAnimationLoop(null);
        clock.stop();
        renderFrame();
    }
}

function getPointerDistance() {
    const points = Array.from(activePointers.values());
    if (points.length < 2) {
        return 0;
    }
    return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
}

controls.zoomIn.addEventListener("click", () => {
    setZoom(camera.zoom * 1.2);
});

controls.zoomOut.addEventListener("click", () => {
    setZoom(camera.zoom / 1.2);
});

controls.reset.addEventListener("click", () => {
    model.rotation.set(0, -0.05, 0);
    model.position.set(0, 0, 0);
    setZoom(1);
    setAutoRotate(false);
});

controls.rotation.addEventListener("click", () => {
    setAutoRotate(!autoRotate);
});

canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    setZoom(camera.zoom * Math.exp(-event.deltaY * 0.001));
}, { passive: false });

canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
});

canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
        return;
    }

    event.preventDefault();
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    previousPinchDistance = getPointerDistance();
    canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointermove", (event) => {
    if (!activePointers.has(event.pointerId)) {
        return;
    }

    const previousPosition = activePointers.get(event.pointerId);
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (activePointers.size >= 2) {
        const pinchDistance = getPointerDistance();
        if (previousPinchDistance > 0) {
            setZoom(camera.zoom * (pinchDistance / previousPinchDistance));
        }
        previousPinchDistance = pinchDistance;
        return;
    }

    model.rotation.y += (event.clientX - previousPosition.x) * 0.009;
    model.rotation.x += (event.clientY - previousPosition.y) * 0.005;
    model.rotation.x = THREE.MathUtils.clamp(model.rotation.x, -0.45, 0.45);
    renderFrame();
});

function releasePointer(event) {
    activePointers.delete(event.pointerId);
    previousPinchDistance = getPointerDistance();
}

canvas.addEventListener("pointerup", releasePointer);
canvas.addEventListener("pointercancel", releasePointer);

const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(stage);
resize();
renderFrame();
