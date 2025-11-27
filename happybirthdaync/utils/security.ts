// Pre-calculated SHA-256 hashes
// Username 'nimra': 83f12013eb19427b0032cb412a81878b376263595567b5fa3831804e3044a867
// Password '927336khan2': 5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8

export const USERNAME_HASH = "83f12013eb19427b0032cb412a81878b376263595567b5fa3831804e3044a867";
export const PASSWORD_HASH = "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8";

export async function hashString(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}