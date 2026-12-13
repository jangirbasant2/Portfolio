import { useSyncExternalStore } from 'react'

const state = {
  activeStreams: 0,
}

const listeners = new Set()
let snapshot = { ...state }

function updateSnapshot() {
  snapshot = { ...state }
  listeners.forEach((fn) => fn())
}

export const useTypingStore = Object.assign(
  function useTypingStoreHook(selector = (s) => s) {
    const snap = useSyncExternalStore(
      (listener) => {
        listeners.add(listener)
        return () => listeners.delete(listener)
      },
      () => snapshot,
      () => snapshot,
    )
    return selector(snap)
  },
  {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    startStream: () => {
      state.activeStreams += 1
      updateSnapshot()
    },
    stopStream: () => {
      state.activeStreams = Math.max(0, state.activeStreams - 1)
      updateSnapshot()
    },
  },
)
