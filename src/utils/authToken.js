export function requireAccessToken(response) {
  const accessToken = response?.access_token ?? response?.data?.access_token;
  if (typeof accessToken !== "string" || !accessToken) {
    throw new Error("The API did not return an access token.");
  }
  return accessToken;
}
