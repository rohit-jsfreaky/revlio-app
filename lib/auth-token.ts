import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'revlio_auth_token';

let cachedToken: string | null | undefined;

export async function getAuthToken() {
  if (cachedToken !== undefined) {
    return cachedToken;
  }

  cachedToken = await SecureStore.getItemAsync(TOKEN_KEY);
  return cachedToken;
}

export async function setAuthToken(token: string | null) {
  cachedToken = token ?? null;

  if (token) {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  } else {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }
}

export async function clearAuthToken() {
  await setAuthToken(null);
}
