// Original Sound assets. Playback is unlocked by a tutorial interaction.
const track = new Audio('/audio/midnight.mp3')
track.preload = 'none'
track.loop = true
track.volume = 0.31
const effect = new Audio('/audio/switch.mp3')
effect.volume = 0.19
let enabled = false

export async function toggleSound() {
  if (!track.paused) {
    track.pause()
    enabled = false
  } else {
    await track.play()
    enabled = true
  }
  return enabled
}

export function chime(jump = false) {
  if (!enabled) return
  effect.currentTime = 0
  effect.playbackRate = jump ? 1.32 : 1
  effect.play().catch(() => {})
}
