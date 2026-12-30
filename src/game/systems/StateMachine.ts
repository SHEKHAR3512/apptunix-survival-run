/** Minimal explicit finite state machine with guarded transitions. */
export class StateMachine<S extends string> {
  private _state: S;
  private _enteredAt = 0;
  constructor(initial: S, private allowed: Partial<Record<S, S[]>> = {}, private onEnter?: (s: S, prev: S) => void) {
    this._state = initial;
  }
  get state(): S { return this._state; }
  get enteredAt(): number { return this._enteredAt; }
  is(...s: S[]): boolean { return s.includes(this._state); }
  canGo(to: S): boolean {
    const list = this.allowed[this._state];
    return !list || list.includes(to);
  }
  go(to: S, now = 0, force = false): boolean {
    if (to === this._state) return false;
    if (!force && !this.canGo(to)) return false;
    const prev = this._state;
    this._state = to;
    this._enteredAt = now;
    this.onEnter?.(to, prev);
    return true;
  }
  timeIn(now: number): number { return now - this._enteredAt; }
}
