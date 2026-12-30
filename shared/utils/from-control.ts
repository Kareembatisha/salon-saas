/** True when a click came from a control, so it is not a click on the row or card around it. */
export const fromControl = (event: Event): boolean =>
  !!(event.target as HTMLElement).closest('button, a, input, label, p-toggleswitch, sp-status-switch');
