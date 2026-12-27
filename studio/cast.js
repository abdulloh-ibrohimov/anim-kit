// studio/cast.js — постоянные герои канала. const h=cast.hero(); S.add(h.g)
import {M} from './mats.js';import {person,Hair,Wear} from './people.js';import {jobs} from './jobs.js';import './game.js';import {roles} from './roles.js';import {folks,folk} from './folk.js';import {undeads,undead} from './undead.js';
export const cast={
 // герой: рыжеватые вихры, терракотовое худи, синие треники, белые кеды
 hero:(o={})=>person({skin:0xe9a27a,hair:0x5a2f1a,iris:0x2f7a72,top:{kind:'hoodie',mat:M.jersey(0xc8502a),rib:M.rib(0xa83f20)},bottom:{mat:M.jersey(0x2b3a5c),cuff:M.rib(0x22304e),stripe:M.fabric(0xf0e6d6)},shoe:{mat:M.fabric(0x2f7a72),sole:0xf4efe4,toe:0xf4efe4},fat:.92,wear:[Hair.messy],ph:.7,...o}),
 // бабушка: пучок со шпилькой, очки на носу, халат в цветах, вязаная шаль, тапки с помпоном
 granny:(o={})=>person({skin:0xe8b094,hair:0xc9c4c8,brow:0xa8a2a6,iris:0x4a6a9a,scale:.9,fat:1.06,leg:.42,lip:0xa8384a,top:{mat:M.floral(0x2f6a5c,0xe8b8a0,0xd8503c),rib:M.fabric(0x24544a),buttons:5},gown:M.floral(0x2f6a5c,0xe8b8a0,0xd8503c),socks:M.knit(0xd8cbb8,18),shoe:{kind:'slipper',mat:M.knit(0x9a3040,16),sole:0x6a4a34,pom:M.knit(0xe8d8c4,10)},face:{cheek:1.35,nose:1.12,noseRed:.34,eye:.060,brow:.75},wear:[Hair.bun,Wear.glasses(M.brass(),.012,.074,.018),Wear.shawl(M.knit(0x7a4a8e,12,.34))],ph:1.9,...o}),
 // сосед: лысина с зачёсом, усы, майка, треники с лампасами
 neighbor:(o={})=>person({skin:0xe39a72,hair:0x2e2220,iris:0x6a4424,fat:1.16,top:{kind:'tank',mat:M.rib(0xe8e2d4,40),len:-.12},bottom:{mat:M.jersey(0x25304a),cuff:M.rib(0x1c2438),stripe:M.fabric(0xffffff)},shoe:{kind:'slipper',mat:M.leather(0x5a3424),sole:0x2a1c14},face:{w:1.06,cheek:1.2,nose:1.3,bigNose:1,noseRed:.36,stubble:.26,brow:1.35,mouthY:-.122},wear:[Hair.bald,Wear.moustache(1)],ph:.7,...o}),
 // курьер
 courier:(o={})=>person({skin:0xd08a5e,hair:0x1c1412,iris:0x4a3020,top:{mat:M.fabric(0x2f9a6a),rib:M.rib(0x1f6a48),zip:1},bottom:{mat:M.denim(0x24324e)},shoe:{mat:M.leather(0x2a2c32),sole:0xe8e2d4,acc:0x2f9a6a},strap:M.fabric(0x1c2420),fat:.86,face:{brow:1.1},wear:[Hair.short,Wear.cap(M.fabric(0x2f9a6a),M.fabric(0x1f6a48))],ph:2.6,...o}),
 // школьник
 kid:(o={})=>person({skin:0xf0b48e,hair:0xb8803c,iris:0x3a6ab0,scale:.74,fat:.86,leg:.40,top:{mat:M.knit(0x2f5fa0,16),rib:M.rib(0xe0b040)},bottom:{mat:M.denim(0x3a3c46)},shoe:{kind:'boot',mat:M.leather(0x8a4a28),sole:0x2a1c14},strap:M.fabric(0xb03030),face:{eye:.072,nose:.8},wear:[Hair.short,Wear.beanie(M.knit(0xe0b040,18),M.rib(0x2f5fa0,30),M.knit(0xf0e8dc,10))],ph:1.2,...o}),
 // продавщица / соседка помоложе
 lady:(o={})=>person({skin:0xf0b092,hair:0x8a2f1c,iris:0x3f8a4a,scale:.95,fat:1.0,leg:.46,lip:0xc02a3a,top:{mat:M.fabric(0x3a6aa8),rib:M.fabric(0xf0e8e0),buttons:4},gown:M.fabric(0x3a6aa8),gownLen:.35,socks:M.fabric(0xc89a80),shoe:{mat:M.leather(0x2a2024),sole:0x1a1214},face:{eye:.068,nose:.86,brow:.7,cheek:1.15},wear:[Hair.bun],ph:3.1,...o}),
};
Object.assign(cast,jobs,roles,folks,undeads);export {folk,undead}; // профессии: jobs.js, эпохи: roles.js
