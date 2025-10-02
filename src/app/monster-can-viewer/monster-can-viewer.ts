import {
  Component,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  AfterViewInit,
  ViewChild
} from '@angular/core';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

@Component({
  selector: 'app-monster-can-viewer',
  templateUrl: './monster-can-viewer.html',
  styleUrls: ['./monster-can-viewer.css']
})
export class MonsterCanViewerComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvasContainer', { static: true }) canvasContainer!: ElementRef<HTMLDivElement>;
  @Input() modelPath: string = 'assets/models/monster-energy.glb';

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;
  private frameId: number | null = null;
  private modelGroup = new THREE.Group();

  constructor(private ngZone: NgZone) { }

  ngAfterViewInit(): void {
    this.initThree();
    this.loadModel(this.modelPath);
    this.startAnimationLoop();
    window.addEventListener('resize', this.onWindowResize);
  }

  private initThree() {
    const el = this.canvasContainer.nativeElement;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(el.clientWidth, el.clientHeight);
    this.renderer.shadowMap.enabled = true;
    el.appendChild(this.renderer.domElement);

    // Scene
    this.scene = new THREE.Scene();

    // Camera
    this.camera = new THREE.PerspectiveCamera(50, el.clientWidth / el.clientHeight, 0.1, 1000);
    this.camera.position.set(0, 0, 4);

    // Lights
    this.scene.add(new THREE.HemisphereLight(0x8899ff, 0x05040b, 0.35));
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.25));
    const dir1 = new THREE.DirectionalLight(0xffffff, 0.5);
    dir1.position.set(4, 3, 2);
    dir1.castShadow = true;
    dir1.shadow.bias = -0.0005;
    this.scene.add(dir1);
    const dir2 = new THREE.DirectionalLight(0xffffff, 0.2);
    dir2.position.set(-3, -1, -2);
    this.scene.add(dir2);

    // Model group centered
    this.modelGroup = new THREE.Group();
    this.scene.add(this.modelGroup);

    // OrbitControls - only horizontal rotation
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enablePan = false;
    this.controls.enableZoom = true;
    this.controls.minDistance = 3;
    this.controls.maxDistance = 12;
    this.controls.minPolarAngle = Math.PI / 2;
    this.controls.maxPolarAngle = Math.PI / 2;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.rotateSpeed = 0.6;
    this.controls.target.set(0.3, 0, 0); // center rotation in place
    this.controls.update();
    this.controls.enableRotate = true; // disable camera orbit rotation

  }

  private loadModel(path: string) {
    const loader = new GLTFLoader();
    loader.load(
      path,
      (gltf) => {
        this.modelGroup.clear();
        const root = gltf.scene;

        // Rotate to face camera
        root.rotation.y = Math.PI;

        // Center model at origin
        const bbox = new THREE.Box3().setFromObject(root);
        const center = bbox.getCenter(new THREE.Vector3());
        root.position.sub(center);

        // Scale model
        const size = bbox.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 2.3 / maxDim;
        root.scale.setScalar(scale);

        // Fix meshes
        root.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;

            if (!mesh.geometry.attributes['normal']) {
              mesh.geometry.computeVertexNormals();
            }

            const mat = mesh.material as THREE.Material & any;
            if (mat) {
              if (mat.envMapIntensity !== undefined) mat.envMapIntensity = 0.6;
              if (mat.metalness !== undefined) mat.metalness = 0.18;
              if (mat.roughness !== undefined) mat.roughness = 0.38;
              if (mat.emissive) mat.emissiveIntensity = 0.2;
              mat.needsUpdate = true;
            }
          }
        });

        this.modelGroup.add(root);
      },
      undefined,
      (err) => console.error('Error loading model', err)
    );
  }

  private startAnimationLoop() {
    this.ngZone.runOutsideAngular(() => {
      const animate = () => {
        this.renderer.render(this.scene, this.camera);
        this.controls.update();
        this.frameId = requestAnimationFrame(animate);
      };
      this.frameId = requestAnimationFrame(animate);
    });
  }

  private onWindowResize = () => {
    const el = this.canvasContainer.nativeElement;
    this.camera.aspect = el.clientWidth / el.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(el.clientWidth, el.clientHeight);
  };

  ngOnDestroy(): void {
    if (this.frameId !== null) cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.onWindowResize);

    this.renderer.dispose();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material;
        if (mat) {
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose && m.dispose());
          else mat.dispose && mat.dispose();
        }
      }
    });
  }
}
