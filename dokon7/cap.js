// Обёртка над общим tools/cap.js. Использование: node cap.js <ширина> preview <outdir> t1,t2,... | video <out.mp4> <f0> <f1> [fps] | chk [шаг]
require('../tools/cap.js').run(__dirname,process.argv.slice(2));
