/**
 * Safely escape characters that have special meaning in regular expressions.
 * Prevents regex syntax errors and ReDoS when filtering MongoDB queries with user input.
 */
export const escapeRegex = (string) => {
  if (typeof string !== "string") return "";
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

export const safeRegex = (string, options = "i") => {
  return new RegExp(escapeRegex(string), options);
};

export const safeExactRegex = (string, options = "i") => {
  return new RegExp(`^${escapeRegex(string)}$`, options);
};
