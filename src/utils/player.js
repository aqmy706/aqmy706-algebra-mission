// Nama pemain dikongsi merentas game (localStorage).
const KEY = 'algebra_player_name'

export function getPlayerName() {
  try {
    return localStorage.getItem(KEY) || ''
  } catch {
    return ''
  }
}

export function setPlayerName(name) {
  try {
    localStorage.setItem(KEY, name)
  } catch {
    /* abaikan */
  }
}
