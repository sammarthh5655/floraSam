export function getUserId(): string {
  let userId = localStorage.getItem('userId');
  if (!userId) {
    userId = 'user_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('userId', userId);
  }
  return userId;
}

export function getUsername(): string {
  let username = localStorage.getItem('username');
  if (!username) {
    username = 'User ' + Math.floor(Math.random() * 10000);
    localStorage.setItem('username', username);
  }
  return username;
}

export function setUsername(name: string): void {
  localStorage.setItem('username', name);
}

export function getCurrentPartyId(): string | null {
  return localStorage.getItem('currentPartyId');
}

export function setCurrentPartyId(partyId: string | null): void {
  if (partyId) {
    localStorage.setItem('currentPartyId', partyId);
  } else {
    localStorage.removeItem('currentPartyId');
  }
}

export function generatePartyCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}
