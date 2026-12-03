import {randomUUID} from 'node:crypto';
import {existsSync,readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
export const ROOMS=['general','engineering','random'];
export function validateRoom(room){if(!ROOMS.includes(room))throw new Error('Unknown room');return room;}
export function validateName(name){if(typeof name!=='string'||! /^[\p{L}\p{N}_ -]{2,24}$/u.test(name.trim()))throw new Error('Name must contain 2–24 letters, numbers, spaces or underscores');return name.trim();}
export function validateMessage(text){if(typeof text!=='string'||!text.trim()||text.length>500)throw new Error('Message must contain 1–500 characters');return text.trim();}
export class MessageStore{
 constructor(path){this.path=path;this.messages=path&&existsSync(path)?JSON.parse(readFileSync(path,'utf8')):[];}
 list(room){validateRoom(room);return this.messages.filter(m=>m.room===room).slice(-100);}
 add(room,name,text){const msg={id:randomUUID(),room:validateRoom(room),name:validateName(name),text:validateMessage(text),time:new Date().toISOString()};const next=[...this.messages,msg].slice(-3000);if(this.path){mkdirSync(dirname(this.path),{recursive:true});writeFileSync(this.path+'.tmp',JSON.stringify(next));renameSync(this.path+'.tmp',this.path);}this.messages=next;return msg;}
}
