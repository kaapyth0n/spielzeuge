import { Quaternion, Vector3, type Group } from 'three'

const yawDelta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// Targets are in the actor's centimetres. The attachment point and footfall
// event live in world metres, so the hips can yaw over a planted shoe.
export class GroundFoot {
  readonly ankle = new Vector3()
  readonly goal = new Quaternion()
  private anchorX = 0
  private anchorZ = 0
  private heading = 0
  private attached = false
  private sourceX = 0
  private sourceZ = 0
  private sourcePitch = 0
  private sourceYaw = 0
  private time = 0
  private duration = 0
  private height = 0
  x = 0
  z = 0
  pitch = 0
  yaw = 0
  lift = 0

  get supporting() {
    return this.attached
  }

  carry(x: number, z: number) {
    this.anchorX += x
    this.anchorZ += z
  }

  clear() {
    this.attached = false
    this.duration = 0
  }

  // A corner or sudden stop can interrupt a step before its normal toe-off.
  // Leave via a short recovery step. Never move a planted anchor to match a
  // new procedural pose while that same shoe is still bearing weight.
  private peel(x: number, z: number, yaw: number, stopping: boolean, turn: number) {
    this.sourceX = x
    this.sourceZ = z
    this.sourcePitch = this.pitch
    this.sourceYaw = yaw
    this.time = 0
    this.duration = stopping ? 0.153 : 0.086
    this.height = stopping ? 6.6 : 6.7 + Math.min(4.5, turn * 3)
    this.attached = false
  }

  sample(
    root: Group,
    direction: number,
    side: number,
    dt: number,
    x: number,
    z: number,
    yaw: number,
    pitch: number,
    lift: number,
    moving: boolean,
    settle: boolean,
    audible: boolean
  ) {
    const scale = root.scale.x * 0.01
    const { position } = root
    const cs = Math.cos(direction),
      sn = Math.sin(direction)
    if (this.attached) {
      const dx = (this.anchorX - position.x) / scale,
        dz = (this.anchorZ - position.z) / scale
      const ax = dx * cs - dz * sn,
        az = dz * cs + dx * sn
      const ay = yawDelta(this.heading - direction)
      const yawError = Math.abs(yawDelta(yaw - ay))
      const crossed = ax * side < -4
      const reach = 45 + 7 * Math.max(0, pitch)
      const beyond = ax * ax + az * az > reach * reach
      const shift = settle && (Math.hypot(ax - x, az - z) > 3.5 || yawError > 0.21)
      if (yawError > 0.68 || crossed || beyond || shift) {
        this.peel(ax, az, ay, !moving || shift, yawError)
      } else if (lift > 0.52) {
        // A start from rest can begin halfway into a swing. Do not snap
        // from the asymmetric idle stance to its matching running pose.
        if (Math.hypot(ax - x, az - z) > 6 + dt * 250) {
          this.peel(ax, az, ay, false, yawError)
          this.height = 3.1
        } else this.attached = false
      } else {
        x = ax
        z = az
        yaw = ay
        // At the end of a long support the runner rolls over the
        // metatarsals. Raising the heel also prevents a locked knee.
        const toe = Math.max(0, Math.min(1, (-az - 31) / 16))
        if (toe > 0) pitch = Math.max(pitch, 0.52 * toe * toe * (3 - 2 * toe))
        lift = 0
      }
    }
    if (this.duration) {
      this.time += dt
      const t = Math.min(1, this.time / this.duration)
      const blend = t * t * (3 - 2 * t)
      const arc = Math.sin(t * Math.PI) * (1 - 0.59 * blend)
      x = mix(this.sourceX, x, blend) + side * arc * 3.1
      z = mix(this.sourceZ, z, blend)
      yaw = this.sourceYaw + yawDelta(yaw - this.sourceYaw) * blend
      pitch = mix(this.sourcePitch, pitch, blend) + 0.24 * arc
      lift = lift * blend + this.height * arc
      // Resolve the final fraction of a short step at first contact.
      // Otherwise low refresh rates occasionally plant on a second tick.
      if (t >= 1 || (t > 0.5 && lift <= 0.52)) this.duration = 0
    }
    if (!this.attached && !this.duration && lift <= 0.52) {
      this.anchorX = position.x + scale * (cs * x + sn * z)
      this.anchorZ = position.z + scale * (cs * z - sn * x)
      this.heading = yaw + direction
      this.attached = true
      lift = 0
      if (audible) root.userData.step = { x: this.anchorX, z: this.anchorZ, side }
    }
    this.x = x
    this.z = z
    this.yaw = yaw
    this.pitch = pitch
    this.lift = lift
  }
}
