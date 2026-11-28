import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const stage = document.querySelector(".anatomy");
const canvas = document.querySelector(".human-3d");
const labelElements = Array.from(document.querySelectorAll("[data-organ-label]"));
const controls = {
    zoomIn: document.querySelector('[data-model-control="zoom-in"]'),
    zoomOut: document.querySelector('[data-model-control="zoom-out"]'),
    reset: document.querySelector('[data-model-control="reset"]'),
    rotation: document.querySelector('[data-model-control="rotation"]')
};
const controlsEnabled = stage instanceof HTMLElement && stage.dataset.controls !== "false";

if (!(stage instanceof HTMLElement) || !(canvas instanceof HTMLCanvasElement)) {
    throw new Error("3D sindirim sistemi modeli için gerekli HTML elemanları bulunamadı.");
}

if (labelElements.length !== 0 && labelElements.length !== 7) {
    throw new Error("3D modelin organ etiketleri eksik veya hatalı.");
}

if (controlsEnabled && Object.values(controls).some((control) => !(control instanceof HTMLButtonElement))) {
    throw new Error("3D model kontrolleri eksik veya hatalı.");
}

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
camera.position.set(0, 0.1, 8.5);

scene.add(new THREE.HemisphereLight(0xffe6cc, 0x392529, 2.1));

const keyLight = new THREE.DirectionalLight(0xffd5b3, 3.1);
keyLight.position.set(-4, 5, 6);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xc77a66, 2);
rimLight.position.set(4, 1, -4);
scene.add(rimLight);

const model = new THREE.Group();
model.rotation.x = -0.06;
scene.add(model);

const materials = {
    torso: new THREE.MeshStandardMaterial({
        color: 0xe9c9ad,
        roughness: 0.9,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        side: THREE.DoubleSide,
        flatShading: true
    }),
    esophagus: new THREE.MeshStandardMaterial({ color: 0xdca17e, roughness: 0.72, flatShading: true }),
    stomach: new THREE.MeshStandardMaterial({ color: 0xc77d62, roughness: 0.8, flatShading: true }),
    liver: new THREE.MeshStandardMaterial({ color: 0x96534a, roughness: 0.82, flatShading: true }),
    gallbladder: new THREE.MeshStandardMaterial({ color: 0xb7a06c, roughness: 0.78, flatShading: true }),
    pancreas: new THREE.MeshStandardMaterial({ color: 0xe2a276, roughness: 0.78, flatShading: true }),
    intestine: new THREE.MeshStandardMaterial({ color: 0xd9926c, roughness: 0.74, flatShading: true }),
    colon: new THREE.MeshStandardMaterial({ color: 0x9d594d, roughness: 0.82, flatShading: true })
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

const torsoShape = new THREE.Shape();
torsoShape.moveTo(-0.88, 1.75);
torsoShape.lineTo(-0.48, 1.98);
torsoShape.lineTo(0.48, 1.98);
torsoShape.lineTo(0.88, 1.75);
torsoShape.lineTo(0.68, 0.75);
torsoShape.lineTo(0.62, -0.42);
torsoShape.lineTo(0.82, -1.2);
torsoShape.lineTo(0.68, -1.9);
torsoShape.lineTo(-0.68, -1.9);
torsoShape.lineTo(-0.82, -1.2);
torsoShape.lineTo(-0.62, -0.42);
torsoShape.lineTo(-0.68, 0.75);
torsoShape.closePath();

const torso = new THREE.Mesh(
    new THREE.ExtrudeGeometry(torsoShape, { depth: 0.12, bevelEnabled: false }),
    materials.torso
);
torso.position.z = -0.2;
model.add(torso);

addTube([[0, 2.08, 0.06], [0.02, 1.65, 0.08], [0.08, 1.18, 0.12], [0.28, 0.88, 0.16]], 0.105, materials.esophagus, 28);

const liver = addLowPolyOrgan(materials.liver, [-0.38, 0.67, 0.05], [0.82, 0.36, 0.34]);
liver.rotation.z = 0.08;

addLowPolyOrgan(materials.gallbladder, [-0.22, 0.24, 0.3], [0.12, 0.22, 0.13], 0);

const stomach = addLowPolyOrgan(materials.stomach, [0.43, 0.42, 0.12], [0.46, 0.61, 0.34]);
stomach.rotation.z = -0.36;
addTube([[0.25, 0.88, 0.16], [0.38, 0.78, 0.22], [0.48, 0.65, 0.22]], 0.09, materials.esophagus, 14);

const pancreas = addLowPolyOrgan(materials.pancreas, [0.19, -0.05, 0.22], [0.56, 0.15, 0.2]);
pancreas.rotation.z = -0.08;

const cecum = addLowPolyOrgan(materials.colon, [-0.72, -1.08, 0.16], [0.22, 0.27, 0.2]);
cecum.rotation.z = -0.2;

addTube([
    [-0.72, -1.05, 0.18], [-0.76, -0.65, 0.18], [-0.74, -0.05, 0.18],
    [-0.57, 0.18, 0.18], [-0.2, 0.2, 0.18], [0.25, 0.19, 0.18],
    [0.63, 0.12, 0.18], [0.75, -0.12, 0.18], [0.75, -0.62, 0.18],
    [0.72, -1.05, 0.18], [0.52, -1.32, 0.18], [0.18, -1.38, 0.18]
], 0.115, materials.colon, 72);
addTube([[0.18, -1.38, 0.18], [0.05, -1.62, 0.18], [0.02, -1.86, 0.18]], 0.09, materials.colon, 20);
addTube([[-0.83, -1.17, 0.14], [-0.96, -1.27, 0.14], [-0.95, -1.43, 0.14]], 0.045, materials.colon, 16);

const smallIntestinePoints = [
    [0.62, 0.06, 0.24], [0.67, -0.18, 0.29], [0.52, -0.34, 0.34]
];
const loopCount = 9;
const loopSpacing = 0.12;

for (let loop = 0; loop < loopCount; loop += 1) {
    const direction = loop % 2 === 0 ? -1 : 1;
    const width = 0.35 + Math.sin(loop * 1.4) * 0.035;
    const startX = -direction * width;
    const endX = direction * width;
    const y = -0.35 - loop * loopSpacing;
    const depth = 0.4 + Math.sin(loop * 0.9) * 0.045;
    const turn = 0.045 + Math.cos(loop * 1.1) * 0.012;

    smallIntestinePoints.push(
        [startX, y, depth],
        [0, y + Math.sin(loop * 1.7) * 0.018, depth + 0.045],
        [endX, y + Math.cos(loop * 1.3) * 0.018, depth]
    );

    if (loop < loopCount - 1) {
        smallIntestinePoints.push(
            [endX + direction * turn, y - loopSpacing * 0.45, depth - 0.025],
            [endX + direction * turn * 0.7, y - loopSpacing * 0.82, depth + 0.02],
            [endX, y - loopSpacing, depth + 0.04]
        );
    }
}

smallIntestinePoints.push(
    [-0.48, -1.34, 0.37],
    [-0.57, -1.21, 0.34],
    [-0.64, -1.12, 0.32]
);
addTube(smallIntestinePoints, 0.05, materials.intestine, 260);

const labelAnchors = [
    new THREE.Vector3(0.02, 1.55, 0.1),
    new THREE.Vector3(0.55, 0.38, 0.42),
    new THREE.Vector3(-0.42, 0.68, 0.37),
    new THREE.Vector3(-0.22, 0.24, 0.43),
    new THREE.Vector3(0.2, -0.05, 0.42),
    new THREE.Vector3(0.02, -0.83, 0.47),
    new THREE.Vector3(0.75, -0.62, 0.3)
];
const labelNormal = new THREE.Vector3(0, 0, 1);

const clock = new THREE.Clock();
const activePointers = new Map();
let previousPinchDistance = 0;
let autoRotate = stage.dataset.autoRotate === "true"
    && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (controls.rotation instanceof HTMLButtonElement) {
    controls.rotation.setAttribute("aria-pressed", String(autoRotate));
    controls.rotation.setAttribute("aria-label", autoRotate ? "Otomatik dönüşü kapat" : "Otomatik dönüşü aç");
}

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
    if (labelElements.length === 0) {
        return;
    }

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
    if (controls.rotation instanceof HTMLButtonElement) {
        controls.rotation.setAttribute("aria-pressed", String(autoRotate));
        controls.rotation.setAttribute("aria-label", autoRotate ? "Otomatik dönüşü kapat" : "Otomatik dönüşü aç");
    }
}

function getPointerDistance() {
    const points = Array.from(activePointers.values());
    if (points.length < 2) {
        return 0;
    }
    return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
}

if (controlsEnabled) {
    controls.zoomIn.addEventListener("click", () => {
        setZoom(camera.zoom * 1.2);
    });

    controls.zoomOut.addEventListener("click", () => {
        setZoom(camera.zoom / 1.2);
    });

    controls.reset.addEventListener("click", () => {
        model.rotation.set(-0.06, 0, 0);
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
}

const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(stage);
resize();

renderer.setAnimationLoop(() => {
    const delta = clock.getDelta();
    if (autoRotate && activePointers.size === 0) {
        model.rotation.y += delta * 0.12;
    }
    updateLabels();
    renderer.render(scene, camera);
});
