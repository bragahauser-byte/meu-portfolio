/// <reference lib="webworker" />
import { noisePixels, type NoiseJob } from "./noise"

self.onmessage = (e: MessageEvent<{ id: number; job: NoiseJob }>) => {
  const data = noisePixels(e.data.job)
  ;(self as unknown as Worker).postMessage({ id: e.data.id, data }, [data.buffer])
}
