// Minimal structural slices of the Web Audio API, so the engine is testable without a browser.
export interface ParamLike {
  value: number
  setValueAtTime(v: number, t: number): unknown
  linearRampToValueAtTime(v: number, t: number): unknown
  exponentialRampToValueAtTime(v: number, t: number): unknown
  cancelScheduledValues(t: number): unknown
}
export interface NodeLike { connect(dest: unknown): unknown }
export interface OscillatorLike extends NodeLike {
  type: string
  frequency: ParamLike
  start(t?: number): void
  stop(t?: number): void
}
export interface GainLike extends NodeLike { gain: ParamLike }
export interface SourceLike extends NodeLike {
  buffer: unknown
  loop: boolean
  loopStart: number
  loopEnd: number
  start(when?: number, offset?: number): void
  stop(t?: number): void
}
export interface AudioContextLike {
  readonly currentTime: number
  readonly state: string
  readonly destination: unknown
  createOscillator(): OscillatorLike
  createGain(): GainLike
  createBufferSource(): SourceLike
  decodeAudioData(data: ArrayBuffer): Promise<unknown>
  resume(): Promise<void>
  suspend(): Promise<void>
}
