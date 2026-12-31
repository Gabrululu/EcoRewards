import * as THREE from 'three'

type Voxel = [x: number, y: number, z: number, color: string]

/** Sólido de revolución: un radio por capa. Solo guarda la superficie. */
function lathe(radii: number[], color: (y: number, x: number, z: number) => string): Voxel[] {
  const out: Voxel[] = []
  const inside = (x: number, y: number, z: number) => y >= 0 && y < radii.length && x * x + z * z <= radii[y] ** 2
  radii.forEach((r, y) => {
    const n = Math.ceil(r)
    for (let x = -n; x <= n; x++)
      for (let z = -n; z <= n; z++) {
        if (!inside(x, y, z)) continue
        const hidden =
          inside(x + 1, y, z) && inside(x - 1, y, z) && inside(x, y, z + 1) && inside(x, y, z - 1) && inside(x, y + 1, z) && inside(x, y - 1, z)
        if (!hidden) out.push([x, y - radii.length / 2, z, color(y, x, z)])
      }
  })
  return out
}

const layers = (...parts: [count: number, radius: number][]) => parts.flatMap(([n, r]) => Array<number>(n).fill(r))

function bottle() {
  const radii = layers([1, 3.2], [3, 4.3], [1, 3.8], [7, 4.3], [1, 3.8], [2, 4.3], [1, 3.6], [1, 2.9], [3, 1.9], [2, 2.4])
  return lathe(radii, (y) => (y >= radii.length - 2 ? '#c6fa2f' : y > 5 && y < 11 ? (y === 8 ? '#101311' : '#c6fa2f') : y % 2 ? '#dcecef' : '#c3dde4'))
}

function can() {
  const radii = layers([1, 3.4], [11, 4.3], [1, 3.6])
  return lathe(radii, (y, x, z) => {
    if (y === 0 || y === 12) return x * x + z * z < 3 ? '#8d989b' : '#d5dcde'
    return y > 4 && y < 8 ? '#fff3bf' : '#ffc51f'
  })
}

function jar() {
  const radii = layers([1, 3.8], [9, 4.6], [1, 3.8], [2, 4.2])
  return lathe(radii, (y) => (y > 10 ? '#ff6a4d' : y > 2 && y < 7 ? '#eff3e8' : y % 2 ? '#8fb8a8' : '#7ba696'))
}

function box() {
  const out: Voxel[] = []
  const [w, h, d] = [5, 8, 4]
  for (let x = -w; x <= w; x++)
    for (let y = 0; y < h; y++)
      for (let z = -d; z <= d; z++) {
        if (Math.abs(x) !== w && Math.abs(z) !== d && y !== 0) continue
        out.push([x, y - h / 2, z, x === 0 ? '#e9c795' : (x + y + z) % 5 === 0 ? '#b97a3e' : '#c98a4b'])
      }
  // Solapas abiertas
  for (let x = -w; x <= w; x++)
    for (let i = 1; i <= 3; i++) out.push([x, h / 2 - 1, d + i, '#e0a869'], [x, h / 2 - 1, -d - i, '#e0a869'])
  return out
}

type Item = {
  group: THREE.Group
  mesh: THREE.InstancedMesh
  hit: THREE.Mesh
  home: Float32Array
  away: Float32Array
  /** 0 = armado, 1 = deshecho en cubos */
  burst: number
  target: number
  spin: number
  phase: number
}

function makeItem(voxels: Voxel[], geometry: THREE.BufferGeometry, material: THREE.Material, index: number): Item {
  const mesh = new THREE.InstancedMesh(geometry, material, voxels.length)
  const home = new Float32Array(voxels.length * 3)
  const away = new Float32Array(voxels.length * 3)
  const color = new THREE.Color()
  voxels.forEach(([x, y, z, c], i) => {
    home.set([x, y, z], i * 3)
    const length = Math.hypot(x, y, z) || 1
    const push = 5 + Math.random() * 13
    away.set([(x / length) * push, (y / length) * push + (Math.random() - 0.5) * 6, (z / length) * push], i * 3)
    mesh.setColorAt(i, color.set(c))
  })
  mesh.frustumCulled = false
  const hit = new THREE.Mesh(new THREE.SphereGeometry(8), new THREE.MeshBasicMaterial({ visible: false }))
  const group = new THREE.Group()
  group.add(mesh, hit)
  return { group, mesh, hit, home, away, burst: 1, target: 0, spin: 0.16 + index * 0.05, phase: index * 1.7 }
}

const matrix = new THREE.Matrix4()
function placeVoxels(item: Item) {
  const { home, away, burst, mesh } = item
  const scale = 1 - burst * 0.35
  matrix.makeScale(scale, scale, scale)
  for (let i = 0; i < mesh.count; i++) {
    const j = i * 3
    matrix.setPosition(home[j] + away[j] * burst, home[j + 1] + away[j + 1] * burst, home[j + 2] + away[j + 2] * burst)
    mesh.setMatrixAt(i, matrix)
  }
  mesh.instanceMatrix.needsUpdate = true
}

// [x, y, escala, inclinación] en unidades de media pantalla
const WIDE = [[-0.3, 0.16, 0.95, 0.26], [0.54, 0.44, 0.9, -0.35], [0.38, -0.42, 0.92, 0.2], [-0.56, -0.68, 0.68, -0.25]]
const NARROW = [[-0.66, 0.08, 0.92, 0.25], [0.02, 0.4, 0.78, -0.35], [0.62, 0.1, 0.86, 0.2], [-0.02, -0.55, 0.62, -0.2]]

/** Monta la escena y devuelve su limpieza. Lanza un error si no hay WebGL. */
export function mountVoxels(container: HTMLElement, still: boolean): () => void {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y'
  container.append(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 300)
  scene.add(new THREE.HemisphereLight('#ffffff', '#6b7a5c', 2.6))
  const key = new THREE.DirectionalLight('#ffffff', 3)
  key.position.set(-20, 40, 50)
  const rim = new THREE.DirectionalLight('#c6fa2f', 1.6)
  rim.position.set(30, -10, -30)
  scene.add(key, rim)

  const geometry = new THREE.BoxGeometry(0.93, 0.93, 0.93)
  const material = new THREE.MeshStandardMaterial({ roughness: 0.55 })
  const items = [bottle(), can(), box(), jar()].map((v, i) => makeItem(v, geometry, material, i))
  scene.add(...items.map((i) => i.group))

  let halfW = 1
  let halfH = 1
  function resize() {
    const { clientWidth: w, clientHeight: h } = container
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.position.z = 74
    halfH = Math.tan(THREE.MathUtils.degToRad(14)) * camera.position.z
    halfW = halfH * camera.aspect
    camera.updateProjectionMatrix()
    const spots = camera.aspect > 1.15 ? NARROW : WIDE
    const fit = Math.min(1, halfW / 17)
    items.forEach((item, i) => {
      const [x, y, s] = spots[i]
      item.group.position.set(x * halfW, y * halfH, 0)
      item.group.scale.setScalar(s * fit)
    })
    if (still) render(0)
  }

  const pointer = new THREE.Vector2(9, 9)
  const look = new THREE.Vector2()
  const ray = new THREE.Raycaster()

  function render(time: number) {
    const spots = camera.aspect > 1.15 ? NARROW : WIDE
    items.forEach((item, i) => {
      item.group.rotation.set(0.32 + look.y * 0.25, time * item.spin + item.phase + look.x * 0.5, spots[i][3])
      item.group.position.y = spots[i][1] * halfH + (still ? 0 : Math.sin(time * 0.8 + item.phase) * 0.7)
      placeVoxels(item)
    })
    renderer.render(scene, camera)
  }

  if (still) items.forEach((i) => (i.burst = 0))

  const start = performance.now()
  let last = start
  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    look.lerp(pointer.x > 2 ? new THREE.Vector2() : pointer, 1 - Math.exp(-4 * dt))
    ray.setFromCamera(pointer, camera)
    items.forEach((item, i) => {
      // Al cargar, cada objeto se arma con un pequeño retraso
      const waiting = now - start < 150 + i * 180
      item.target = waiting ? 1 : ray.intersectObject(item.hit).length ? 0.55 : 0
      item.burst += (item.target - item.burst) * (1 - Math.exp(-5 * dt))
    })
    render((now - start) / 1000)
  }

  const onMove = (e: PointerEvent) => {
    const r = renderer.domElement.getBoundingClientRect()
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1))
  }
  const onLeave = () => pointer.set(9, 9)
  renderer.domElement.addEventListener('pointermove', onMove)
  renderer.domElement.addEventListener('pointerdown', onMove)
  renderer.domElement.addEventListener('pointerleave', onLeave)

  const sizes = new ResizeObserver(resize)
  sizes.observe(container)
  resize()

  // Solo anima mientras se ve
  const visible = new IntersectionObserver(([entry]) => {
    last = performance.now()
    renderer.setAnimationLoop(entry.isIntersecting && !still ? frame : null)
  })
  visible.observe(container)

  return () => {
    visible.disconnect()
    sizes.disconnect()
    renderer.setAnimationLoop(null)
    items.forEach((i) => {
      i.mesh.dispose()
      i.hit.geometry.dispose()
      ;(i.hit.material as THREE.Material).dispose()
    })
    geometry.dispose()
    material.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}
