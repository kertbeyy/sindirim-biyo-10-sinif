import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const stage = document.querySelector(".anatomy");
const canvas = document.querySelector(".dog-3d");
const labelElements = Array.from(document.querySelectorAll("[data-organ-label]"));
const controls = {
    zoomIn: document.querySelector('[data-model-control="zoom-in"]'),
    zoomOut: document.querySelector('[data-model-control="zoom-out"]'),
    reset: document.querySelector('[data-model-control="reset"]'),
    rotation: document.querySelector('[data-model-control="rotation"]')
};

if (!(stage instanceof HTMLElement) || !(canvas instanceof HTMLCanvasElement)) {
    throw new Error("3D köpek sindirim sistemi modeli için gerekli HTML elemanları bulunamadı.");
}

if (labelElements.length !== 8) {
    throw new Error("3D modelin organ etiketleri eksik veya hatalı.");
}

if (Object.values(controls).some((control) => !(control instanceof HTMLButtonElement))) {
    throw new Error("3D model kontrolleri eksik veya hatalı.");
}

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
camera.position.set(-0.15, 0.05, 7.8);

scene.add(new THREE.HemisphereLight(0xffe6cc, 0x392529, 2.1));

const keyLight = new THREE.DirectionalLight(0xffd5b3, 3.1);
keyLight.position.set(-4, 5, 6);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xc77a66, 2);
rimLight.position.set(4, 1, -4);
scene.add(rimLight);

const model = new THREE.Group();
model.rotation.y = -0.08;
scene.add(model);

const materials = {
    coat: new THREE.MeshStandardMaterial({ color: 0xb98a5b, roughness: 0.9, flatShading: true }),
    neck: new THREE.MeshStandardMaterial({
        color: 0xb98a5b,
        roughness: 0.9,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        side: THREE.DoubleSide,
        flatShading: true
    }),
    farCoat: new THREE.MeshStandardMaterial({ color: 0x765741, roughness: 0.92, flatShading: true }),
    body: new THREE.MeshStandardMaterial({
        color: 0xe4c4a0,
        roughness: 0.9,
        transparent: true,
        opacity: 0.17,
        depthWrite: false,
        side: THREE.DoubleSide,
        flatShading: true
    }),
    esophagus: new THREE.MeshStandardMaterial({ color: 0xdca17e, roughness: 0.72, flatShading: true }),
    liver: new THREE.MeshStandardMaterial({ color: 0x96534a, roughness: 0.82, flatShading: true }),
    stomach: new THREE.MeshStandardMaterial({ color: 0xc77d62, roughness: 0.8, flatShading: true }),
    gallbladder: new THREE.MeshStandardMaterial({ color: 0xb7a06c, roughness: 0.78, flatShading: true }),
    pancreas: new THREE.MeshStandardMaterial({ color: 0xe2a276, roughness: 0.78, flatShading: true }),
    intestine: new THREE.MeshStandardMaterial({ color: 0xd9926c, roughness: 0.74, flatShading: true }),
    colon: new THREE.MeshStandardMaterial({ color: 0x9d594d, roughness: 0.82, flatShading: true }),
    nose: new THREE.MeshStandardMaterial({ color: 0x382a27, roughness: 0.88, flatShading: true })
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

const body = addLowPolyOrgan(materials.body, [0.02, 0.08, -0.08], [1.32, 0.69, 0.49]);
body.rotation.z = -0.03;
addLowPolyOrgan(materials.body, [-0.62, 0.1, -0.02], [0.62, 0.67, 0.48]);
addLowPolyOrgan(materials.body, [0.7, 0.04, -0.03], [0.62, 0.62, 0.46]);

addTube([[-1.28, 0.57, -0.04], [-1.03, 0.32, 0.02], [-0.82, 0.08, 0.04]], 0.3, materials.neck, 20);
addLowPolyOrgan(materials.coat, [-1.62, 0.72, 0.02], [0.43, 0.36, 0.35]);
addLowPolyOrgan(materials.coat, [-1.98, 0.57, 0.16], [0.38, 0.17, 0.25]);
addLowPolyOrgan(materials.nose, [-2.28, 0.61, 0.17], [0.11, 0.09, 0.15], 0);
addLowPolyOrgan(materials.nose, [-1.73, 0.82, 0.34], [0.035, 0.04, 0.025], 0);

function addEar(position, rotation) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 5), materials.coat);
    ear.position.set(position[0], position[1], position[2]);
    ear.rotation.z = rotation;
    model.add(ear);
}

addEar([-1.48, 1.04, 0.05], -0.2);
addEar([-1.48, 1.04, -0.2], -0.2);
addTube([[1.05, 0.34, -0.02], [1.36, 0.48, -0.02], [1.55, 0.81, -0.02]], 0.105, materials.coat, 20);

const legs = [
    { points: [[-0.78, -0.34, -0.3], [-0.86, -0.72, -0.32], [-0.91, -1.17, -0.32]], far: true },
    { points: [[0.75, -0.32, -0.3], [0.67, -0.72, -0.32], [0.79, -1.17, -0.32]], far: true },
    { points: [[-0.78, -0.35, 0.28], [-0.9, -0.75, 0.34], [-0.95, -1.17, 0.34]], far: false },
    { points: [[0.75, -0.34, 0.28], [0.85, -0.72, 0.34], [0.94, -1.17, 0.34]], far: false }
];

legs.forEach(({ points, far }) => {
    const legMaterial = far ? materials.farCoat : materials.coat;
    addTube(points, 0.14, legMaterial, 18);
    const paw = points[points.length - 1];
    addLowPolyOrgan(legMaterial, [paw[0] - 0.03, paw[1] - 0.04, paw[2]], [0.19, 0.1, 0.15], 0);
});

addTube([[-1.36, 0.48, 0.04], [-1.2, 0.34, 0.07], [-0.98, 0.13, 0.1], [-0.72, -0.01, 0.12], [-0.47, 0.05, 0.14]], 0.075, materials.esophagus, 32);

const liver = addLowPolyOrgan(materials.liver, [-0.54, 0.29, 0.12], [0.56, 0.34, 0.28]);
liver.rotation.z = -0.08;

const stomach = addLowPolyOrgan(materials.stomach, [-0.08, 0.02, 0.14], [0.43, 0.34, 0.28]);
stomach.rotation.z = -0.3;

addLowPolyOrgan(materials.gallbladder, [-0.41, -0.08, 0.17], [0.09, 0.16, 0.1], 0);
addLowPolyOrgan(materials.pancreas, [0.36, -0.19, 0.14], [0.38, 0.12, 0.16]).rotation.z = -0.12;

addTube([[-0.3, -0.12, 0.14], [0.05, -0.22, 0.17], [0.34, -0.3, 0.2]], 0.075, materials.intestine, 20);

addLowPolyOrgan(materials.colon, [0.83, -0.36, -0.04], [0.2, 0.22, 0.18]);
addTube([
    [0.83, -0.35, -0.04], [0.86, -0.04, -0.04], [0.72, 0.12, -0.04],
    [0.36, 0.13, -0.04], [0.02, 0.06, -0.04], [-0.08, -0.12, -0.04],
    [0.04, -0.35, -0.04], [0.44, -0.38, -0.04], [0.83, -0.35, -0.04],
    [1.08, -0.31, -0.04], [1.12, -0.22, -0.04]
], 0.095, materials.colon, 72);

const smallIntestinePoints = [
    [0.34, -0.24, 0.2], [0.05, -0.27, 0.21], [-0.05, -0.32, 0.22],
    [0.67, -0.33, 0.23], [0.76, -0.36, 0.22], [0.13, -0.36, 0.21],
    [0.03, -0.39, 0.2], [0.62, -0.39, 0.19], [0.75, -0.41, 0.18],
    [0.18, -0.4, 0.17], [0.1, -0.38, 0.15], [0.59, -0.36, 0.13],
    [0.79, -0.33, 0.11], [0.83, -0.34, 0.08]
];
addTube(smallIntestinePoints, 0.045, materials.intestine, 140);

const labelAnchors = [
    new THREE.Vector3(-1.03, 0.19, 0.24),
    new THREE.Vector3(-0.55, 0.3, 0.4),
    new THREE.Vector3(-0.06, 0.02, 0.42),
    new THREE.Vector3(-0.41, -0.08, 0.28),
    new THREE.Vector3(0.36, -0.19, 0.3),
    new THREE.Vector3(0.4, -0.36, 0.31),
    new THREE.Vector3(0.88, -0.24, 0.06),
    new THREE.Vector3(1.12, -0.22, 0.06)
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
    camera.position.z = bounds.width < 560 ? 8.3 : 7.8;
    camera.updateProjectionMatrix();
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
            label.style.left = `${(projected.x * 0.5 + 0.5) * bounds.width}px`;
            label.style.top = `${(-projected.y * 0.5 + 0.5) * bounds.height}px`;
        }
    });
}

function setZoom(zoom) {
    camera.zoom = THREE.MathUtils.clamp(zoom, 0.7, 2.5);
    camera.updateProjectionMatrix();
}

function setAutoRotate(enabled) {
    autoRotate = enabled;
    controls.rotation.setAttribute("aria-pressed", String(autoRotate));
    controls.rotation.setAttribute("aria-label", autoRotate ? "Otomatik dönüşü kapat" : "Otomatik dönüşü aç");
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
    model.rotation.set(0, -0.08, 0);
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

renderer.setAnimationLoop(() => {
    const delta = clock.getDelta();
    if (autoRotate && activePointers.size === 0) {
        model.rotation.y += delta * 0.18;
    }
    updateLabels();
    renderer.render(scene, camera);
});
