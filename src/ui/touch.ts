import type { Input } from '../engine/input'

/**
 * Mobile racing controls: held steering arrows with optional device-tilt steering, pedals and
 * action buttons. The arrows remain available when motion sensors are unavailable or denied.
 */
export class TouchControls {
  private readonly root: HTMLElement
  private leftDown = false
  private rightDown = false
  private tiltEnabled = false
  private tiltCenter: number | null = null
  private tiltSteer = 0

  constructor(parent: HTMLElement, private readonly input: Input, private readonly active: () => boolean) {
    this.root = document.createElement('div')
    this.root.className = 'touch'
    this.root.innerHTML = `
      <div class="t-steering" aria-label="Steering controls">
        <div class="t-arrows">
          <button type="button" class="t-arrow" data-steer="left" aria-label="Steer left">◀</button>
          <button type="button" class="t-arrow" data-steer="right" aria-label="Steer right">▶</button>
        </div>
        <button type="button" class="t-tilt" data-tilt aria-pressed="false">GYRO OFF</button>
        <small class="t-tilt-status" data-tilt-status>Arrow steering</small>
      </div>
      <div class="t-buttons">
        <button type="button" class="t-btn t-item" data-k="item">ITEM</button>
        <button type="button" class="t-btn t-recover" data-k="recover">RESET</button>
        <button type="button" class="t-btn t-boost" data-k="boost">NITRO</button>
        <button type="button" class="t-btn t-drift" data-k="drift">DRIFT</button>
        <button type="button" class="t-btn t-brake" data-k="brake">BRAKE</button>
        <button type="button" class="t-btn t-gas" data-k="throttle">GAS</button>
      </div>
      <button type="button" class="t-pause" data-pause aria-label="Pause">II</button>`
    parent.appendChild(this.root)

    const updateSteering = () => {
      const arrows = (this.rightDown ? 1 : 0) - (this.leftDown ? 1 : 0)
      this.input.touch.steer = this.tiltEnabled ? this.tiltSteer || arrows : arrows
    }
    const directions = this.root.querySelectorAll<HTMLButtonElement>('[data-steer]')
    for (const btn of directions) {
      const direction = btn.dataset.steer === 'left' ? -1 : 1
      const set = (on: boolean) => {
        if (direction < 0) this.leftDown = on
        else this.rightDown = on
        btn.classList.toggle('on', on)
        updateSteering()
      }
      btn.addEventListener('pointerdown', e => {
        e.preventDefault()
        btn.setPointerCapture(e.pointerId)
        set(true)
      })
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(event, () => set(false))
    }

    const status = this.root.querySelector<HTMLElement>('[data-tilt-status]')!
    const tiltButton = this.root.querySelector<HTMLButtonElement>('[data-tilt]')!
    const orientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null) return
      this.tiltCenter ??= event.gamma
      this.tiltSteer = Math.max(-1, Math.min(1, (event.gamma - this.tiltCenter) / 24))
      if (Math.abs(this.tiltSteer) < 0.08) this.tiltSteer = 0
      updateSteering()
    }
    const stopTilt = () => {
      window.removeEventListener('deviceorientation', orientation)
      this.tiltEnabled = false
      this.tiltSteer = 0
      this.tiltCenter = null
      tiltButton.textContent = 'GYRO OFF'
      tiltButton.setAttribute('aria-pressed', 'false')
      this.root.classList.remove('tilt-on')
      status.textContent = 'Arrow steering'
      updateSteering()
    }
    tiltButton.addEventListener('click', async () => {
      if (this.tiltEnabled) {
        stopTilt()
        return
      }
      const deviceOrientation = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> }
      if (!deviceOrientation) {
        status.textContent = 'Motion sensors unavailable; use arrows.'
        return
      }
      try {
        if (deviceOrientation.requestPermission && await deviceOrientation.requestPermission() !== 'granted') {
          status.textContent = 'Motion permission denied; arrows still work.'
          return
        }
        this.tiltEnabled = true
        window.addEventListener('deviceorientation', orientation)
        tiltButton.textContent = 'GYRO ON'
        tiltButton.setAttribute('aria-pressed', 'true')
        this.root.classList.add('tilt-on')
        status.textContent = 'Tilt left/right to steer'
      } catch {
        status.textContent = 'Motion permission unavailable; arrows still work.'
      }
    })

    for (const btn of this.root.querySelectorAll<HTMLButtonElement>('[data-k]')) {
      const key = btn.dataset.k as keyof Input['touch']
      const set = (on: boolean) => {
        ;(this.input.touch as Record<string, boolean | number>)[key] = on
        btn.classList.toggle('on', on)
      }
      btn.addEventListener('pointerdown', e => {
        e.preventDefault()
        btn.setPointerCapture(e.pointerId)
        set(true)
      })
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(event, () => set(false))
    }
    this.root.querySelector('[data-pause]')!.addEventListener('click', () => window.dispatchEvent(new Event('game:pause')))
    const tick = () => {
      const show = this.active() && (this.input.method === 'touch' || matchMedia('(pointer: coarse)').matches)
      this.root.classList.toggle('show', show)
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
}
