/** Sender (profile + message type) the RCS template pages share. */
export interface RcsSenderSelection {
  profileName: string | null;
  messageTypeId: number | null;
}

export interface RcsSenderState {
  /** Last sender picked on the list page or used for a saved template. */
  selection: RcsSenderSelection;
}
