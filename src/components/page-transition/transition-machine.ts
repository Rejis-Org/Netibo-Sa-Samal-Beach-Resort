/** idle -> covering -> waiting -> revealing -> idle */
export type TransitionPhase = "idle" | "covering" | "waiting" | "revealing";

export type TransitionState = {
  phase: TransitionPhase;
  /** The next page arrived before the cover finished. */
  pageReady: boolean;
};

export type TransitionEvent =
  | { type: "start" }
  | { type: "covered" }
  | { type: "page-ready" }
  | { type: "revealed" }
  | { type: "reset" };

export const initialState: TransitionState = { phase: "idle", pageReady: false };

/** Events that do not fit the current phase are ignored, so late or repeated signals cannot break the flow. */
export function transitionReducer(state: TransitionState, event: TransitionEvent): TransitionState {
  switch (event.type) {
    case "start":
      // Latest navigation wins: keep covering or waiting, and cover again if we were already revealing.
      return { phase: state.phase === "waiting" ? "waiting" : "covering", pageReady: false };
    case "covered":
      if (state.phase !== "covering") return state;
      return { phase: state.pageReady ? "revealing" : "waiting", pageReady: state.pageReady };
    case "page-ready":
      if (state.phase === "covering") return { ...state, pageReady: true };
      if (state.phase === "waiting") return { phase: "revealing", pageReady: true };
      return state;
    case "revealed":
      return state.phase === "revealing" ? initialState : state;
    case "reset":
      return initialState;
  }
}
