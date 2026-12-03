const keys = {
  employeeId: "sb-help-employee-id",
  message: "sb-help-message",
};

export function saveAuthHelpDetail(field: keyof typeof keys, value: string) {
  try {
    if (value.trim()) sessionStorage.setItem(keys[field], value.trim());
    else sessionStorage.removeItem(keys[field]);
  } catch {}
}

export function readAuthHelpDetail(field: keyof typeof keys) {
  try {
    return sessionStorage.getItem(keys[field]) || "";
  } catch {
    return "";
  }
}
