// UI text of every reusable component in shared/ui/reusablecomponent.
// Text that includes values is written as a small function.

export const BUTTON_TEXT = {
  iconOnlyWarning: "Button: icon-only buttons need an `aria-label`.",
} as const;

export const DROPDOWN_TEXT = {
  placeholder: "Select an option",
  empty: "No options found",
  clear: "Clear selection",
  searchPlaceholder: "Search...",
  searchAria: "Search options",
} as const;

export const DATE_DROPDOWN_TEXT = {
  label: "Date",
  customRangeAria: "Custom date range",
  from: "From",
  to: "To",
  cancel: "Cancel",
  apply: "Apply",
  invalidRange: "“From” must be on or before “To”.",
  appliedRange: (from: string, to: string) => `${from} → ${to}`,
  presets: {
    today: "Today",
    yesterday: "Yesterday",
    last7Days: "Last 7 days",
    thisMonth: "This month",
    lastMonth: "Last month",
    custom: "Custom range",
  },
} as const;

export const CHIP_TEXT = {
  remove: (label: string) => `Remove ${label}`,
  restore: (label: string) => `Restore ${label}`,
  more: (count: number) => `+${count}`,
} as const;

export const TOOLTIP_TEXT = {
  infotipAria: "More information",
} as const;

export const TEXT_FIELD_TEXT = {
  required: "This field is required",
  clear: "Clear",
  showPassword: "Show password",
  hidePassword: "Hide password",
  actionFailed: "Something went wrong. Please try again.",
  counter: (count: number, max: number) => `${count}/${max}`,
} as const;

export const FILE_UPLOAD_TEXT = {
  dropHere: "Drag & drop a file here",
  dropHereMultiple: "Drag & drop files here",
  orBrowse: "or click to browse",
  dropNow: "Drop to upload",
  remove: (name: string) => `Remove ${name}`,
  accepted: (types: string) => `Accepted: ${types}`,
  maxSize: (size: string) => `Max ${size}`,
  wrongType: (name: string) => `${name}: file type not allowed.`,
  tooLarge: (name: string, size: string, max: string) => `${name} is ${size}; the limit is ${max}.`,
  tooMany: (max: number) => `You can upload up to ${max} file${max === 1 ? "" : "s"}.`,
  duplicate: (name: string) => `${name} is already added.`,
} as const;

export const CROPPER_TEXT = {
  roleDescription: "image cropper",
  frameLabel: "Image crop area. Drag or use arrow keys to move, plus and minus to zoom.",
  hint: "Drag to reposition · Scroll or pinch to zoom",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  zoom: "Zoom",
  reset: "Reset",
  cancel: "Cancel",
  apply: "Apply crop",
  loadError: "This image could not be loaded.",
  exportError: "Could not create the cropped image.",
  outputSize: (w: number, h: number) => `Output ${w} × ${h} px`,
  ratio: (w: number, h: number) => `${w}:${h}`,
} as const;

export const TABLE_TEXT = {
  searchPlaceholder: "Search...",
  empty: "No data found",
  downloadFileName: "table",
  download: "Download",
  filter: "Filter",
  showFilters: "Show filters",
  hideFilters: "Hide filters",
  filtersTitle: "Filters",
  closeFilters: "Close filters",
  reset: "Reset",
  apply: "Apply",
  appliedFilters: "Applied filters",
  filterChip: (column: string, value: string) => `${column}: ${value}`,
  removeFilter: (label: string) => `Remove filter ${label}`,
  selectAllOnPage: "Select all rows on this page",
  selectRow: (rowNumber: number) => `Select row ${rowNumber}`,
  cannotSelectRow: "Cannot select this row",
  sortAscending: "Sort ascending",
  sortDescending: "Sort descending",
  expandColumn: "Expand column",
  collapseColumn: "Collapse column",
} as const;

export const TABLE_FILTER_TEXT = {
  placeholder: (label: string) => `Filter by ${label}`,
  defaultLabel: "value",
  dateLabel: "date",
  clear: "Clear filter",
  toggleOptions: "Toggle options",
  noMatches: (term: string) => `No matching options found for "${term}"`,
  remove: (label: string) => `Remove ${label}`,
} as const;

export const SEARCH_BOX_TEXT = {
  placeholder: "Search",
} as const;

export const PAGINATION_TEXT = {
  navLabel: "Pagination",
  noItems: "0 items",
  range: (first: number, last: number, total: number) => `${first}-${last} of ${total} items`,
  rowsPerPage: "Rows per page",
  perPage: "Per Page",
  currentPage: "Current page",
  ofPages: (count: number) => `of ${count}`,
  previous: "Previous page",
  next: "Next page",
} as const;

export const ROW_ACTIONS_TEXT = {
  trigger: "More actions",
  disabled: "Actions are disabled",
  edit: "Edit",
  clone: "Clone",
  duplicate: "Duplicate",
  assign: "Assign",
  preview: "Preview",
  launch: "Launch",
  retry: "Retry",
  approve: "Approve",
  reject: "Reject",
  curl: "Generate cURL",
  review: "Review",
  delete: "Delete",
} as const;

export const TOGGLE_TEXT = {
  active: "Active",
  inactive: "Inactive",
  updating: "Updating…",
  failed: "Could not update. Please try again.",
} as const;

export const MODAL_TEXT = {
  close: "Close",
} as const;

export const CONFIRMATION_MODAL_TEXT = {
  confirm: "Confirm",
  cancel: "Cancel",
  detailsTitle: "Details",
  none: "None",
  failed: "Something went wrong. Please try again.",
  acknowledgement: "I understand and want to proceed with this action",
  discard: {
    title: "Discard changes?",
    message: "You have unsaved changes. If you leave now, they will be lost.",
    warning: "This action cannot be undone.",
    acknowledgement: "I understand that my changes will be lost",
    confirm: "Discard",
    cancel: "Keep editing",
  },
} as const;
