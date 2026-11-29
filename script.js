
import * as THREE from 'three';

const canvas = document.querySelector('#world');

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x8faab7);
scene.fog = new THREE.Fog(0x8faab7, 15, 100);

const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    500
);

camera.position.set(0, 4, 11);

const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true
});

renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
);

renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;


// LIGHTING

scene.add(new THREE.HemisphereLight(
    0xffffff,
    0x444455,
    2
));

const sun = new THREE.DirectionalLight(
    0xffffff,
    3
);

sun.position.set(-5, 10, 7);
sun.castShadow = true;

scene.add(sun);


// CAR MATERIALS

const redPaint = new THREE.MeshPhysicalMaterial({
    color: 0xc71928,
    metalness: 0.8,
    roughness: 0.22,
    clearcoat: 1
});

const blackMaterial = new THREE.MeshStandardMaterial({
    color: 0x101010,
    metalness: 0.3,
    roughness: 0.5
});

const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x182c3c,
    metalness: 0.3,
    roughness: 0.1
});

const rubberMaterial = new THREE.MeshStandardMaterial({
    color: 0x080808,
    roughness: 0.9
});


// CAR GROUP

const car = new THREE.Group();

scene.add(car);


function createPart(
    geometry,
    material,
    x,
    y,
    z
) {

    const part = new THREE.Mesh(
        geometry,
        material
    );

    part.position.set(x, y, z);

    part.castShadow = true;
    part.receiveShadow = true;

    car.add(part);

    return part;
}


// MAIN BODY

createPart(
    new THREE.BoxGeometry(2, 0.5, 4.5),
    redPaint,
    0, 0.8, 0
);


// FRONT

createPart(
    new THREE.BoxGeometry(1.9, 0.2, 1.3),
    redPaint,
    0, 1.05, -1.4
);


// ROOF

createPart(
    new THREE.BoxGeometry(1.6, 0.7, 2),
    glassMaterial,
    0, 1.35, 0
);


// ROOF TOP

createPart(
    new THREE.BoxGeometry(1.5, 0.12, 1.2),
    redPaint,
    0, 1.72, 0
);


// WHEELS

const wheels = [];

for (const z of [-1.5, 1.5]) {

    for (const x of [-1, 1]) {

        const wheel = new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.42,
                0.42,
                0.3,
                32
            ),
            rubberMaterial
        );

        wheel.rotation.z = Math.PI / 2;

        wheel.position.set(x, 0.48, z);

        car.add(wheel);

        wheels.push(wheel);

    }

}


// GROUND

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    new THREE.MeshStandardMaterial({
        color: 0x65766b
    })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.1;

scene.add(ground);


// ROAD

const road = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 500),
    new THREE.MeshStandardMaterial({
        color: 0x25282c
    })
);

road.rotation.x = -Math.PI / 2;
road.position.y = 0;

scene.add(road);


// ROAD MARKINGS

const markings = [];

for (let z = -240; z < 250; z += 10) {

    const line = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.02, 4),
        new THREE.MeshBasicMaterial({
            color: 0xffffff
        })
    );

    line.position.set(0, 0.02, z);

    scene.add(line);

    markings.push(line);

}


// ENVIRONMENT OBJECTS

const environment = new THREE.Group();

scene.add(environment);

function createEnvironment(type) {

    environment.clear();

    for (let i = 0; i < 35; i++) {

        const side = i % 2 === 0 ? -1 : 1;

        const x = side * (10 + Math.random() * 15);
        const z = -i * 8;

        let geometry;
        let material;

        if (type === 0) {

            // MOUNTAIN

            geometry = new THREE.ConeGeometry(
                6 + Math.random() * 5,
                20 + Math.random() * 15,
                5
            );

            material = new THREE.MeshStandardMaterial({
                color: 0x687b80
            });

        } else if (type === 1) {

            // CITY

            geometry = new THREE.BoxGeometry(
                5,
                10 + Math.random() * 25,
                6
            );

            material = new THREE.MeshStandardMaterial({
                color: 0x263348,
                metalness: 0.4
            });

        } else {

            // DESERT

            geometry = new THREE.ConeGeometry(
                7,
                5,
                5
            );

            material = new THREE.MeshStandardMaterial({
                color: 0xa77c57
            });

        }

        const object = new THREE.Mesh(
            geometry,
            material
        );

        object.position.set(
            x,
            type === 2 ? 1 : 8,
            z
        );

        environment.add(object);

    }

}


// INITIAL ENVIRONMENT

createEnvironment(0);


// MOUSE MOVEMENT

let mouseX = 0;
let mouseY = 0;

window.addEventListener('mousemove', (event) => {

    mouseX = (
        event.clientX / window.innerWidth - 0.5
    ) * 2;

    mouseY = (
        event.clientY / window.innerHeight - 0.5
    ) * 2;

});


// SCROLL MOVEMENT

let scrollProgress = 0;

window.addEventListener('scroll', () => {

    const maxScroll =
        document.documentElement.scrollHeight -
        window.innerHeight;

    scrollProgress = maxScroll > 0
        ? window.scrollY / maxScroll
        : 0;

    scrollProgress = Math.max(
        0,
        Math.min(1, scrollProgress)
    );

    document.querySelector('#progressBar')
        .style.width = (scrollProgress * 100) + '%';

    document.querySelector('#progressText')
        .textContent = Math.round(
            scrollProgress * 100
        ) + '%';

    const environmentIndex = Math.min(
        2,
        Math.floor(scrollProgress * 3)
    );

    createEnvironment(environmentIndex);

    const names = [
        'MOUNTAIN PASS',
        'NEON CITY',
        'OPEN DESERT'
    ];

    document.querySelector('#sceneName')
        .textContent = names[environmentIndex];

    const colors = [
        0x8faab7,
        0x111827,
        0xc28e68
    ];

    scene.background.setHex(
        colors[environmentIndex]
    );

    scene.fog.color.setHex(
        colors[environmentIndex]
    );

});


// ANIMATION

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    // Car travels according to scroll

    car.position.z = -scrollProgress * 100;

    // Camera follows the car

    const targetCameraX = mouseX * 1.5;
    const targetCameraY = 4 + mouseY;

    camera.position.x += (
        targetCameraX - camera.position.x
    ) * 0.04;

    camera.position.y += (
        targetCameraY - camera.position.y
    ) * 0.04;

    camera.position.z += (
        car.position.z + 11 - camera.position.z
    ) * 0.04;

    camera.lookAt(
        car.position.x + mouseX * 0.4,
        1 + mouseY * 0.2,
        car.position.z - 2
    );

    // Car body movement

    car.rotation.y = mouseX * 0.12;

    car.position.y = Math.sin(time * 2) * 0.025;

    // Wheel rotation

    wheels.forEach((wheel) => {

        wheel.rotation.x += 0.015;

    });

    renderer.render(scene, camera);

}

animate();


// RESPONSIVE RESIZE

window.addEventListener('resize', () => {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

});
