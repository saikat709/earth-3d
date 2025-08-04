import * as THREE from "three"
import * as dat from 'dat.gui'
import Stats from "three/examples/jsm/libs/stats.module"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls"
import { createCamera, createRenderer, runApp, updateLoadingProgressBar, loadTexture } from "./utils"

import Albedo from "../assets/Albedo.jpg" 
import Bump from "../assets/Bump.jpg"
import Clouds from "../assets/Clouds.png"

THREE.ColorManagement.enabled = true

const params = {
  sunIntensity: 3.8, // brightness of the sun
  speedFactor: 2.0,  // rotation speed of the earth
}

let scene = new THREE.Scene()

let renderer = createRenderer({ antialias: true }, (_renderer) => {
  _renderer.outputColorSpace = THREE.SRGBColorSpace
})

let camera = createCamera(60, 1, 1000, { x: 0, y: 0, z: 30 })

let app = {
  async initScene() {
    this.controls = new OrbitControls(camera, renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.1
    this.controls.enableZoom = true

    this.dirLight = new THREE.DirectionalLight(0xffffff, params.sunIntensity)
    this.dirLight.position.set(-40, 0, 30)
    scene.add(this.dirLight)

    await updateLoadingProgressBar(0.1)

    const albedoMap = await loadTexture(Albedo)
    const dumpMap = await loadTexture(Bump)

    const cloudsMap = await loadTexture(Clouds)
    await updateLoadingProgressBar(0.4)

    albedoMap.colorSpace = THREE.SRGBColorSpace
    await updateLoadingProgressBar(0.2)

    let cloudGeo = new THREE.SphereGeometry(10.05, 64, 64)
    let cloudsMat = new THREE.MeshStandardMaterial({
      alphaMap: cloudsMap,
      transparent: true,
    })
    this.clouds = new THREE.Mesh(cloudGeo, cloudsMat)
    this.clouds.rotation.x = Math.PI / 2

    this.group = new THREE.Group()
    this.group.rotation.z = 23.5 / 360 * 2 * Math.PI
    
    let earthGeo = new THREE.SphereGeometry(10, 64, 64)
    let earthMat = new THREE.MeshStandardMaterial({
      map: albedoMap,
      bumpMap: dumpMap,
      bumpScale: 0.03,
    })
    this.earth = new THREE.Mesh(earthGeo, earthMat)
    this.group.add(this.earth)
    this.group.add(this.clouds)
    
    this.earth.rotateY(-0.3)

    scene.add(this.group)

    const gui = new dat.GUI()
    gui.add(params, "sunIntensity", 0.0, 5.0, 0.1).onChange((val) => {
      this.dirLight.intensity = val
    }).name("Sun Intensity")
    gui.add(params, "speedFactor", 0.1, 20.0, 0.1).name("Rotation Speed")

    this.stats1 = new Stats()
    this.stats1.showPanel(0) // Panel 0 = fps
    this.stats1.domElement.style.cssText = "position:absolute;top:0px;left:0px;"
    this.container.appendChild(this.stats1.domElement)

    await updateLoadingProgressBar(1.0, 100)
  },

  updateScene(interval, _) {
    this.controls.update()
    this.stats1.update()

    this.earth.rotateY(interval * 0.005 * params.speedFactor)
    this.clouds.rotateY(interval * 0.01 * params.speedFactor)
  }
}

export const startApp = () => { runApp(app, scene, renderer, camera, true, undefined, undefined) }