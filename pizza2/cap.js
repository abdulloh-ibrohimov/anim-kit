// Обёртка над общим tools/cap.js: node pizza2/cap.js 540 preview out 1,5 | video out.mp4 f0 f1 30
require('../tools/cap.js').run(__dirname,process.argv.slice(2));
