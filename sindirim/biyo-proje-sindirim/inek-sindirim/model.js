import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const stage = document.querySelector(".anatomy");
const canvas = document.querySelector(".cow-3d");
const labelElements = Array.from(document.querySelectorAll("[data-organ-label]"));
const controls = {
    zoomIn: document.querySelector('[data-model-control="zoom-in"]'),
    zoomOut: document.querySelector('[data-model-control="zoom-out"]'),
    pan: document.querySelector('[data-model-control="pan"]'),
    reset: document.querySelector('[data-model-control="reset"]'),
    rotation: document.querySelector('[data-model-control="rotation"]')
};

if (!(stage instanceof HTMLElement) || !(canvas instanceof HTMLCanvasElement)) {
    throw new Error("3D sindirim sistemi modeli için gerekli HTML elemanları bulunamadı.");
}

if (labelElements.length !== 4) {
    throw new Error("3D modelin mide bölümü etiketleri eksik veya hatalı.");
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
camera.position.set(0, 0.15, 8.5);

scene.add(new THREE.HemisphereLight(0xffe6cc, 0x392529, 2.2));

const keyLight = new THREE.DirectionalLight(0xffd5b3, 3.2);
keyLight.position.set(-4, 5, 6);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xc77a66, 2);
rimLight.position.set(4, 1, -4);
scene.add(rimLight);

const model = new THREE.Group();
model.rotation.x = -0.08;
scene.add(model);

const materials = {
    rumen: new THREE.MeshStandardMaterial({ color: 0x9d5147, roughness: 0.82, flatShading: true }),
    reticulum: new THREE.MeshStandardMaterial({ color: 0xd1906b, roughness: 0.78, flatShading: true }),
    omasum: new THREE.MeshStandardMaterial({ color: 0xbc7557, roughness: 0.8, flatShading: true }),
    abomasum: new THREE.MeshStandardMaterial({ color: 0xa95c4e, roughness: 0.78, flatShading: true }),
    intestine: new THREE.MeshStandardMaterial({ color: 0xd18c69, roughness: 0.72, flatShading: true }),
    colon: new THREE.MeshStandardMaterial({ color: 0x8e4d46, roughness: 0.8, flatShading: true }),
    esophagus: new THREE.MeshStandardMaterial({ color: 0xdca17e, roughness: 0.7, flatShading: true }),
    detail: new THREE.MeshStandardMaterial({ color: 0x713b39, roughness: 0.86, flatShading: true })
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

addTube([[0.05, 2.18, 0], [-0.05, 1.72, 0.04], [-0.48, 1.25, 0.08], [-0.52, 0.78, 0.08]], 0.14, materials.esophagus, 24);

addLowPolyOrgan(materials.rumen, [-0.72, 0.25, 0], [1.1, 0.88, 0.68]);
addLowPolyOrgan(materials.reticulum, [-0.02, 0.55, 0.04], [0.46, 0.43, 0.43]);
addLowPolyOrgan(materials.omasum, [0.62, 0.17, 0.02], [0.48, 0.67, 0.5]);
addLowPolyOrgan(materials.abomasum, [-0.05, -0.69, 0.12], [0.88, 0.43, 0.52]);

const labelAnchors = [
    new THREE.Vector3(-0.72, 0.25, 0.68),
    new THREE.Vector3(-0.02, 0.55, 0.47),
    new THREE.Vector3(0.62, 0.17, 0.5),
    new THREE.Vector3(-0.05, -0.69, 0.64)
];
const labelNormal = new THREE.Vector3(0, 0, 1);

addTube([[-0.86, 0.35, 0.66], [-0.45, 0.12, 0.67], [-0.15, -0.06, 0.57]], 0.025, materials.detail, 12);
addTube([[-0.98, 0.08, 0.62], [-0.53, -0.12, 0.65], [-0.2, -0.25, 0.5]], 0.022, materials.detail, 12);
addTube([[0.28, 0.63, 0.37], [0.52, 0.42, 0.45], [0.75, 0.2, 0.4]], 0.022, materials.detail, 12);
addTube([[0.3, -0.75, 0.5], [0.04, -0.91, 0.58], [-0.26, -0.83, 0.5]], 0.022, materials.detail, 12);

addTube([[-0.03, -0.87, 0.18], [0.32, -1.05, 0.18], [0.56, -1.12, 0.16]], 0.12, materials.intestine, 20);

const smallIntestineLoops = [
    [[-0.42, -1.05, 0.2], [-0.1, -1.38, 0.28], [0.25, -1.25, 0.28], [0.34, -1.02, 0.24], [0.04, -0.98, 0.25], [-0.25, -1.16, 0.25], [-0.42, -1.05, 0.2]],
    [[-0.16, -1.28, 0.38], [0.18, -1.57, 0.38], [0.52, -1.42, 0.35], [0.48, -1.17, 0.35], [0.17, -1.16, 0.38], [-0.16, -1.28, 0.38]],
    [[-0.44, -1.48, 0.12], [-0.1, -1.7, 0.14], [0.24, -1.57, 0.14], [0.25, -1.39, 0.14], [-0.08, -1.4, 0.15], [-0.44, -1.48, 0.12]]
];

smallIntestineLoops.forEach((points) => {
    addTube(points, 0.075, materials.intestine, 48);
});

addTube([
    [-0.95, -0.83, -0.08], [-1.25, -1.02, -0.08], [-1.28, -1.52, -0.08],
    [-0.96, -1.87, -0.08], [0.04, -1.95, -0.08], [1.02, -1.75, -0.08],
    [1.28, -1.28, -0.08], [1.12, -0.8, -0.08], [0.83, -0.38, -0.08]
], 0.13, materials.colon, 64);

addTube([[0.86, -0.4, -0.08], [0.65, -0.13, -0.02], [0.62, 0.04, 0.06]], 0.1, materials.colon, 18);

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clock = new THREE.Clock();
const activePointers = new Map();
let dragMode = "rotate";
let previousPinchDistance = 0;
let autoRotate = !reducedMotion;
let panMode = false;

controls.rotation.setAttribute("aria-pressed", String(autoRotate));
controls.rotation.setAttribute("aria-label", autoRotate ? "Otomatik dönüşü kapat" : "Otomatik dönüşü aç");

function resize() {
    const bounds = stage.getBoundingClientRect();
    if (!bounds.width || !bounds.height) {
        return;
    }

    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.position.z = bounds.width < 560 ? 9.5 : 8.5;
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

function setPanMode(enabled) {
    panMode = enabled;
    stage.classList.toggle("pan-mode", panMode);
    controls.pan.setAttribute("aria-pressed", String(panMode));
    controls.pan.setAttribute("aria-label", panMode ? "Döndürme moduna geç" : "Taşıma modunu aç");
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
    model.rotation.set(-0.08, 0, 0);
    model.position.set(0, 0, 0);
    setZoom(1);
    setPanMode(false);
    setAutoRotate(!reducedMotion);
});

controls.pan.addEventListener("click", () => {
    setPanMode(!panMode);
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
    if (event.pointerType === "mouse" && event.button !== 0 && event.button !== 2) {
        return;
    }

    event.preventDefault();
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    dragMode = event.button === 2 || event.shiftKey || panMode ? "pan" : "rotate";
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

    const deltaX = event.clientX - previousPosition.x;
    const deltaY = event.clientY - previousPosition.y;
    if (dragMode === "pan") {
        const bounds = stage.getBoundingClientRect();
        const visibleHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / camera.zoom;
        model.position.x += (deltaX / bounds.width) * visibleHeight * camera.aspect;
        model.position.y -= (deltaY / bounds.height) * visibleHeight;
    } else {
        model.rotation.y += deltaX * 0.009;
        model.rotation.x += deltaY * 0.005;
        model.rotation.x = THREE.MathUtils.clamp(model.rotation.x, -0.45, 0.45);
    }

});

function releasePointer(event) {
    activePointers.delete(event.pointerId);
    previousPinchDistance = getPointerDistance();
    if (activePointers.size === 1) {
        dragMode = "rotate";
    }
}

canvas.addEventListener("pointerup", releasePointer);
canvas.addEventListener("pointercancel", releasePointer);

const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(stage);
resize();
stage.classList.add("is-3d");

renderer.setAnimationLoop(() => {
    const delta = clock.getDelta();
    if (autoRotate && activePointers.size === 0) {
        model.rotation.y += delta * 0.18;
    }
    updateLabels();
    renderer.render(scene, camera);
});
