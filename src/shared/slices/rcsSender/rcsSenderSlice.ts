import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { ROUTE_PATHS } from "@/shared/config/navigation";
import { routeChanged } from "../navigation/navigationSlice";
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
  // Kept while moving inside the RCS tab (list → create → edit, refresh); cleared when the user leaves it.
  extraReducers: (builder) => {
    builder.addCase(routeChanged, (state, action) => {
      if (!action.payload.pathname.startsWith(ROUTE_PATHS.templateRcs)) state.selection = initialState.selection;
    });
  },
  selectors: {
    selectRcsSender: (state) => state.selection,
  },
});

export const { rcsSenderSelected } = rcsSenderSlice.actions;
export const { selectRcsSender } = rcsSenderSlice.selectors;
