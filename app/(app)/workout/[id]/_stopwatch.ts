/** Stopwatch state: epoch ms of the last start (client clock), or null when hidden. */
export type StopwatchState = number | null;

export type StopwatchAction =
  | { type: "start"; at: number }
  | { type: "clear" }
  /** Undo an optimistic change, only if nothing newer happened since. */
  | { type: "restore"; expected: StopwatchState; previous: StopwatchState };

export function stopwatchReducer(state: StopwatchState, action: StopwatchAction): StopwatchState {
  switch (action.type) {
    case "start":
      return action.at;
    case "clear":
      return null;
    case "restore":
      return state === action.expected ? action.previous : state;
  }
}
