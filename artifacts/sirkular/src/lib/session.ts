import { v4 as uuidv4 } from 'uuid';

const SESSION_KEY = 'sirkular_session_id';

export const getSessionId = (): string => {
  let sid = localStorage.getItem(SESSION_KEY);
  if (!sid) {
    sid = uuidv4();
    localStorage.setItem(SESSION_KEY, sid);
  }
  return sid;
};

export const clearSessionId = (): void => {
  localStorage.removeItem(SESSION_KEY);
};
