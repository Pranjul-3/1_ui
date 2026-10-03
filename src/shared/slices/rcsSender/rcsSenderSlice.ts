import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RcsSenderSelection, RcsSenderState } from "./rcsSender.types";

const initialState: RcsSenderState = {
  selection: { profileName: null, messageTypeId: null },
};

export const rcsSenderSlice = createSlice({
  name: "rcsSender",
  initialState,
  reducers: {
    rcsSenderSelected(state, action: PayloadAction<RcsSenderSelection>) {
      state.selection = action.payload;
    },
  },
  selectors: {
    selectRcsSender: (state) => state.selection,
  },
});

export const { rcsSenderSelected } = rcsSenderSlice.actions;
export const { selectRcsSender } = rcsSenderSlice.selectors;
