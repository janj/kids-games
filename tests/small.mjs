import {open,begin,wait} from './lib.mjs'; const b=await open(9393,390,780); const {run,click,shot}=b;
try{ await begin(b,'/island/?month=12&hour=14'); await shot('q4'); await click('Move in!'); await wait(400); console.log('phone overflow',await run("document.documentElement.scrollWidth")); 
 for(const [u,q] of [['/draw/','.paint'],['/match/','.card'],['/catch/','#parade svg'],['/stack/','#modes button'],['/sudoku/','.cell']]){await b.go(u);console.log(u,await run(`document.querySelectorAll('${q}').length`))}}finally{b.close()}
