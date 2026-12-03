import {randomBytes, scrypt, timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {validateName} from './store.js';

const deriveKey = promisify(scrypt);
const lifetime = 8 * 60 * 60 * 1000;

export function createAuth(store) {
  const sessions = new Map();
  return {
    async signIn(input, register) {
      const name = validateName(input?.name);
      const password = input?.password;
      if (typeof password !== 'string' || password.length < 10 || password.length > 128) {
        const error = new Error('Password must contain 10–128 characters');
        error.status = 400;
        throw error;
      }
      if (register) {
        const salt = randomBytes(16).toString('hex');
        const key = await deriveKey(password, salt, 64);
        if (!store.addUser(name, salt + ':' + key.toString('hex'))) return {status: 409};
      }
      const user = store.user(name);
      const [salt, hash] = (user?.hash ?? '00:' + '00'.repeat(64)).split(':');
      const key = await deriveKey(password, salt, 64);
      if (!timingSafeEqual(key, Buffer.from(hash, 'hex')) || !user) return {status: 401};
      for (const [token, session] of sessions) if (session.expires <= Date.now()) sessions.delete(token);
      const token = randomBytes(32).toString('hex');
      sessions.set(token, {name: user.name, expires: Date.now() + lifetime});
      return {status: 200, name: user.name, token};
    },
    user(req) {
      const token = req.headers.cookie?.split(';').map(part => part.trim())
        .find(part => part.startsWith('chat_session='))?.slice(13);
      const session = sessions.get(token);
      return session?.expires > Date.now() ? session.name : null;
    }
  };
}
