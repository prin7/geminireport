const TOKEN_KEY = "cmde_token";

// Token storage abstraction layer
// Currently uses sessionStorage (cleared on tab close) for improved security
// over localStorage. For production with sensitive data, migrate to httpOnly cookies.
const storage = typeof window !== "undefined" ? window.sessionStorage : null;

export const getToken = () => storage?.getItem(TOKEN_KEY) || null;

export const setToken = (token) => {
  if (storage) storage.setItem(TOKEN_KEY, token);
};

export const removeToken = () => {
  if (storage) storage.removeItem(TOKEN_KEY);
  // Also clear from localStorage if previously stored there (migration)
  if (typeof window !== "undefined") window.localStorage.removeItem(TOKEN_KEY);
};
