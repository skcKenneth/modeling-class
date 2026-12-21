// Offsets apply only to the supplied editions. PDF positions count the first leaf as 1.
export const library = {
  Z:  ['Dennis G. Zill','A First Course in Differential Equations with Modeling Applications','12th ed., International Metric',15],
  S:  ['George F. Simmons','Differential Equations with Applications and Historical Notes','3rd ed.',23],
  CK: ['Fritz Colonius & Wolfgang Kliemann','Dynamical Systems and Linear Algebra','AMS, 2014',18],
  E:  ['Zeraoulia Elhadj','Dynamical Systems: Theories and Applications','CRC Press, 2019',9],
  I:  ['Eugene M. Izhikevich','Dynamical Systems in Neuroscience: The Geometry of Excitability and Bursting','MIT Press, 2007',17],
  BF: ['Richard L. Burden & J. Douglas Faires','Numerical Analysis','9th ed.',18],
  IK: ['Eugene Isaacson & Herbert Bishop Keller','Analysis of Numerical Methods','Dover, 1994',17],
  P:  ['George F. Pinder','Numerical Methods for Solving Partial Differential Equations: A Comprehensive Introduction for Scientists and Engineers','Wiley, 2018',13]
}
// One row per chapter, including the bridge. Each anchor is book:section@opening page.
const anchors = {
  ode: [
    'Z:1.1@3 Z:1.2@15 Z:1.3@22',
    'Z:2.2@47 Z:3.1@85 Z:3.1/Ex4@88',
    'S:4@19 Z:3.1@85',
    'Z:2.1@37 Z:3.2@96',
    'S:9@74 S:10@81 Z:2.3@56',
    'S:17@122 S:20@136 Z:5.1@197',
    'Z:3.3@107 Z:8.2@354 Z:8.4@376 S:54@487 S:56@498',
    'Z:7.1@285 Z:7.3@302 Z:7.5@328 S:52@468 S:53@475',
    'Z:5.2@215 Z:9.5@399 S:40@355 BF:11.1@672',
    'S:69@621 S:70@626 S:71@638 BF:5.1@260',
    'Z:3.3@107 Z:3.3/Q22@114 BF:8.1@498',
    'Z:5.3@223 Z:6.1@241 Z:6.2@247 S:63@557',
    'S:66@581 S:67@584 Z:9.4@395'
  ],
  ds: [
    'CK:1.4@12 CK:1.5@18',
    'CK:1.5@18 E:1.9@32',
    'E:1.9@32 CK:1.5@18',
    'I:3.2@59 Z:2.1@37',
    'CK:1.4@12 CK:1.5@18 S:55@491 S:56@498',
    'S:57@507 S:58@513 I:4.1@89 I:4.2@92',
    'S:59@519 S:60@529 S:62@547 I:4@106',
    'S:64@563 S:65@572 S:11/App.B@576 I:4@96',
    'I:3.2@59 I:3.3.4@74',
    'S:61@541 E:1.6@13 E:8.2@243',
    'E:1.9@32 I:4.3.4@113',
    'E:1.9/Thm27@35 E:2.10@71',
    'I:4@106 I:8.1.1@268 I:9.1.1@327 I:9.2.1@336'
  ],
  nm: [
    'BF:1.1@2 BF:1.2@17 IK:1/2@17',
    'BF:1.2@17 BF:1.3@32 IK:1/3@21',
    'BF:3.1@106 BF:3.3@124 BF:3.5@144 IK:6/3.4@275',
    'BF:2.1@48 BF:2.2@56 BF:2.3@67 BF:2.4@79 IK:3/2.2@97',
    'BF:4.1@174 BF:4.2@185 BF:4.3@193 BF:4.4@203 IK:6/5@288 IK:7/5@336',
    'BF:6.1@358 BF:6.2@372 BF:6.5@400 BF:7.5@469 IK:2/1.2@37 IK:2/1.3@46',
    'BF:8.1@498 BF:9.2@570 BF:9.6@614 IK:5/3.5@211',
    'Z:9.1@383 Z:9.2@388 BF:5.2@266 BF:5.4@282',
    'BF:5.5@293 S:74@650 S:75@652 S:76@657',
    'BF:7.1@432 BF:7.2@443 BF:7.3@450 BF:7.6@479 IK:2/4@61',
    'BF:9.3@576 BF:9.6@614 IK:4/1@135 IK:4/2@147',
    'BF:5.2/Thm5.9@271 BF:5.6@302 BF:5.10@339 IK:8/4@405 IK:8/5@410',
    'BF:5.9@328 BF:5.10@339 BF:5.11@348 IK:8/5@410 IK:8/6@418'
  ],
  pde: [
    'S:41@366 P:5.1@84',
    'P:5.1@84 P:5.4@112 P:5/Qh@136 S:41@366',
    'P:6.4.2@156 P:8.2.3@206 S:41@366',
    'P:6.4@149 P:6.4/Eq6.89@153 BF:12.2@725',
    'S:41@366 P:5.4@112',
    'S:33@289 S:35@310 S:36@319 S:37@325 S:40@355 S:41@366',
    'P:6.3.1@144 P:10@273',
    'S:40@355 BF:12.3@739 IK:9/3.1@485 IK:9/3.2@491',
    'P:7@169 BF:12.1@716',
    'P:6.4.2@156 BF:12.2@733 IK:9/4.1@505 IK:9/5@521 IK:9/5.2@523',
    'P:8.1@181 P:8.2@195 P:8.2.3@206 BF:12.4@746',
    'P:9.1@239 P:10@273',
    'S:41@366 S:60@529 IK:9/5.2@523'
  ]
}
export function readingList(track,chapter){
  return anchors[track][chapter].split(' ').map(anchor=>{
    const [key,section,p]=anchor.split(/[:@]/)
    const [author,title,edition,offset]=library[key]
    return {key,section,author,title,edition,page:+p,pdf:+p+offset}
  })
}
