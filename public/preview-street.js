import * as THREE from './assets/motion-native/shared/three.module.js';

// Project the street onto receding shop fronts and a nearer road. At rest
// each vertex maps back to the same pixel as the CSS cover image.
const eye = 12;
const fov = 38;
const tan = Math.tan(fov * Math.PI / 360);
function fitStreet(geometry, image, aspect) {
  const {uv, position} = geometry.attributes;
  const ratio = image.width / image.height / aspect;
  const w = (aspect > 1.3 ? 1.17 : 1.07) * Math.max(1, ratio);
  const h = 1.07 * Math.max(1, 1 / ratio);
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i), v = uv.getY(i);
    const side = Math.abs(2*u - 1);
    const distance = Math.min(18 - 8 * side, 8.6 + v * 46);
    position.setXYZ(i, (2*u - 1)*w*aspect*tan*distance, (2*v*h - 1)*tan*distance, eye - distance);
  }
  position.needsUpdate = true;
  geometry.computeBoundingSphere();
}

function startStreet(config) {
  const {canvas, image} = config;
  const context = canvas.getContext('webgl2', {alpha:false, antialias:true, powerPreference:'low-power'});
  if (!context) return postMessage('unavailable');
  const renderer = new THREE.WebGLRenderer({canvas,context});
  renderer.setClearColor(0xffffff);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov,1,.1,40);
  const photo = new THREE.Texture(image);
  photo.flipY = false; // ImageBitmap is already flipped for WebGL.
  photo.colorSpace = THREE.SRGBColorSpace;
  photo.needsUpdate = true;
  const street = new THREE.PlaneGeometry(1,1,80,46);
  scene.add(new THREE.Mesh(street, new THREE.MeshBasicMaterial({map:photo})));

  let time = 0, previous = 0, frame = 0;
  let playing = false, lost = false, typing = false;
  let pointer = 0, drift = 0, speed = 1;
  function paint() {
    const sway = Math.sin(time*.48) * .86 + drift*.58;
    camera.position.set(sway, Math.sin(time*.36)*.064, eye - .23*(1 - Math.cos(time*.42)));
    camera.lookAt(0,0,0);
    renderer.render(scene,camera);
  }

  function resize({width,height,pixelRatio}) {
    if (!width || !height || lost) return;
    camera.aspect = width/height;
    camera.updateProjectionMatrix();
    fitStreet(street,image,camera.aspect);
    renderer.setPixelRatio(Math.min(pixelRatio, 2, Math.sqrt(2100000/(width*height))));
    renderer.setSize(width,height,false);
    paint();
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (previous && now - previous < 1000/30 - 1) return;
    const dt = previous ? Math.min(.08, (now - previous)/1000) : 0;
    previous = now;
    speed += ((typing ? .2 : 1) - speed)*dt*5;
    drift += ((typing ? 0 : pointer) - drift)*dt*3.5;
    time += dt*speed;
    paint();
  }
  function update() {
    if (lost || !playing) {
      cancelAnimationFrame(frame);
      frame = previous = 0;
    } else if (!frame) frame = requestAnimationFrame(tick);
  }
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    lost = true;
    update();
    postMessage('unavailable');
  });
  self.onmessage = ({data}) => {
    if (data.width) resize(data);
    if ('pointer' in data) pointer = data.pointer;
    if ('typing' in data) typing = data.typing;
    if ('playing' in data) {
      playing = data.playing;
      update();
    }
  };
  resize(config);
  postMessage('ready');
}

self.onmessage = ({data}) => startStreet(data);
