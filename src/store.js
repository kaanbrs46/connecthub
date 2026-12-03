import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {existsSync,readFileSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
export const ROOMS=['general','engineering','random'];
export function validateRoom(room){if(!ROOMS.includes(room))throw new Error('Unknown room');return room;}
export function validateName(name){if(typeof name!=='string'||! /^[\p{L}\p{N}_ -]{2,24}$/u.test(name.trim()))throw new Error('Name must contain 2–24 letters, numbers, spaces or underscores');return name.trim();}
export function validateMessage(text){if(typeof text!=='string'||!text.trim()||text.length>500)throw new Error('Message must contain 1–500 characters');return text.trim();}
export class MessageStore {
  constructor(path = ':memory:') {
    if (path !== ':memory:') mkdirSync(dirname(path), {recursive: true});
    const legacy = path.endsWith('.json') ? path : path.endsWith('messages.sqlite') ? path.replace(/\.sqlite$/, '.json') : null;
    this.db = new DatabaseSync(path.endsWith('.json') ? path + '.sqlite' : path);
    this.db.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS messages (
        seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE NOT NULL,
        room TEXT NOT NULL, name TEXT NOT NULL, text TEXT NOT NULL, time TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS messages_room ON messages(room, seq DESC);
      CREATE TABLE IF NOT EXISTS users (name TEXT PRIMARY KEY COLLATE NOCASE, hash TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS receipts (
        message_id TEXT REFERENCES messages(id) ON DELETE CASCADE, name TEXT REFERENCES users(name),
        PRIMARY KEY(message_id, name)
      );
      CREATE TABLE IF NOT EXISTS imports (name TEXT PRIMARY KEY);
    `);
    if (legacy && existsSync(legacy) && !this.db.prepare('SELECT name FROM imports WHERE name = ?').get('json')) {
      this.db.exec('BEGIN');
      try {
        const insert = this.db.prepare('INSERT OR IGNORE INTO messages(id,room,name,text,time) VALUES(?,?,?,?,?)');
        for (const m of JSON.parse(readFileSync(legacy, 'utf8'))) insert.run(m.id, m.room, m.name, m.text, m.time);
        this.db.prepare('INSERT INTO imports VALUES (?)').run('json');
        this.db.exec('COMMIT');
      } catch (error) {
        this.db.exec('ROLLBACK');
        throw error;
      }
    }
  }

  list(room) {
    return this.db.prepare(`
      SELECT id, room, name, text, time,
        (SELECT count(*) FROM receipts WHERE message_id = messages.id) AS readCount
      FROM messages WHERE room = ? ORDER BY seq DESC LIMIT 100
    `).all(validateRoom(room)).reverse();
  }

  add(room, name, text) {
    const msg = {id: randomUUID(), room: validateRoom(room), name: validateName(name),
      text: validateMessage(text), time: new Date().toISOString(), readCount: 0};
    this.db.prepare('INSERT INTO messages(id,room,name,text,time) VALUES(?,?,?,?,?)')
      .run(msg.id, msg.room, msg.name, msg.text, msg.time);
    this.db.exec('DELETE FROM messages WHERE seq <= (SELECT max(seq) - 3000 FROM messages)');
    return msg;
  }

  markRead(room, id, name) {
    const message = this.db.prepare('SELECT name FROM messages WHERE id = ? AND room = ?').get(id, validateRoom(room));
    if (!message) return null;
    if (message.name.toLowerCase() !== name.toLowerCase()) {
      this.db.prepare('INSERT OR IGNORE INTO receipts VALUES (?, ?)').run(id, name);
    }
    return this.db.prepare('SELECT count(*) AS readCount FROM receipts WHERE message_id = ?').get(id).readCount;
  }

  user(name) { return this.db.prepare('SELECT name, hash FROM users WHERE name = ?').get(name); }
  addUser(name, hash) { return this.db.prepare('INSERT OR IGNORE INTO users VALUES (?, ?)').run(name, hash).changes === 1; }
}
