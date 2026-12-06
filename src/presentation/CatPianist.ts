// A small ginger pianist. The musical planner still controls the keys; the
// cat's paws follow its two hand poses, so MIDI and exported films share the
// same deterministic performance.
import * as THREE from 'three';
import type { HandPose } from '../performance/HandPoser';

export class CatPianist {
  readonly root = new THREE.Group();
  private body = new THREE.Group();
  private paws = [new THREE.Group(), new THREE.Group()];
  private arms: THREE.Mesh[] = [];
  private toes: THREE.Mesh[][] = [[], []];
  private fur = new THREE.MeshStandardMaterial({ color: 0xc3793e, roughness: 0.94 });
  private cream = new THREE.MeshStandardMaterial({ color: 0xf0d4aa, roughness: 0.95 });
  private dark = new THREE.MeshStandardMaterial({ color: 0x39251d, roughness: 0.9 });
  private pink = new THREE.MeshStandardMaterial({ color: 0xb77871, roughness: 0.95 });

  constructor() {
    this.root.name = 'CatPianist';
    const ball = (parent: THREE.Object3D, material: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), material);
      m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
    };
    this.root.add(this.body);
    // The cat sits on the piano bench, facing the keys (negative Z).
    ball(this.body, this.fur, 0, 0.08, 0.52, 0.16, 0.19, 0.24);
    ball(this.body, this.cream, 0, 0.12, 0.36, 0.105, 0.14, 0.075);
    ball(this.body, this.fur, 0, 0.30, 0.34, 0.135, 0.115, 0.12);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.13, 4), this.fur);
      ear.position.set(side * 0.09, 0.405, 0.34); ear.rotation.z = -side * 0.2; ear.rotation.y = Math.PI / 4; ear.castShadow = true; this.body.add(ear);
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 4), this.pink);
      inner.position.set(side * 0.09, 0.414, 0.289); inner.rotation.z = -side * 0.2; inner.rotation.y = Math.PI / 4; this.body.add(inner);
      ball(this.body, this.dark, side * 0.052, 0.318, 0.231, 0.012, 0.015, 0.006);
      ball(this.body, this.cream, side * 0.035, 0.275, 0.229, 0.043, 0.027, 0.028);
    }
    ball(this.body, this.pink, 0, 0.287, 0.202, 0.013, 0.009, 0.008);
    const tailCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.12, -0.02, 0.66), new THREE.Vector3(0.27, 0.02, 0.70), new THREE.Vector3(0.31, 0.16, 0.68), new THREE.Vector3(0.27, 0.24, 0.65)]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 28, 0.027, 10, false), this.fur); tail.castShadow = true; this.body.add(tail);
    for (let h = 0; h < 2; h++) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.027, 1, 16), this.fur);
      arm.castShadow = true; this.arms.push(arm); this.root.add(arm, this.paws[h]);
      ball(this.paws[h], this.cream, 0, 0, 0, 0.047, 0.025, 0.048);
      for (let i = 0; i < 4; i++) this.toes[h].push(ball(this.root, this.cream, 0, 0, 0, 0.011, 0.009, 0.015));
    }
  }

  update(left: HandPose, right: HandPose) {
    const poses = [left, right];
    const centre = THREE.MathUtils.clamp((left.wrist[0] + right.wrist[0]) / 2, -0.42, 0.42);
    this.body.position.x = centre;
    for (let h = 0; h < 2; h++) {
      const p = poses[h];
      const wrist = new THREE.Vector3(...p.wrist);
      const paw = new THREE.Vector3(wrist.x, wrist.y - 0.025, wrist.z - 0.065);
      this.paws[h].position.copy(paw);
      const shoulder = new THREE.Vector3(centre + (h === 0 ? -0.10 : 0.10), 0.18, 0.40);
      const arm = this.arms[h];
      const v = paw.clone().sub(shoulder);
      arm.position.copy(shoulder).add(paw).multiplyScalar(0.5);
      arm.scale.y = v.length();
      arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
      for (let i = 0; i < 4; i++) this.toes[h][i].position.set(...p.states[i + 2].tip);
    }
  }
}
