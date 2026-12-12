import storage from '@system.storage'

const KEY = 'lantai-mode'
const VALID = ['auto', 'work', 'holiday']
let current = 'auto'

export function getMode() {
  return current
}

// Effective timetable: 'work' | 'holiday'
export function tableOf(pref, auto) {
  return pref === 'auto' ? auto : pref
}

export function loadMode(done) {
  storage.get({
    key: KEY,
    default: 'auto',
    success(value) {
      current = VALID.indexOf(value) >= 0 ? value : 'auto'
      done && done(current)
    },
    fail() {
      done && done(current)
    }
  })
}

export function setMode(value) {
  current = VALID.indexOf(value) >= 0 ? value : 'auto'
  storage.set({ key: KEY, value: current })
}
