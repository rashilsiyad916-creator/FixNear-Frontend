import { test } from '@playwright/test';
test('home text visibility audit', async ({ page }) => {
  await page.route('**/api/**', r => r.fulfill({status:200,contentType:'application/json',body:'[]'}));
  await page.goto('/', { waitUntil:'domcontentloaded' });
  await page.waitForTimeout(1500);
  const issues = await page.evaluate(() => {
    function lum(hex:string){const m=hex.replace('#','');const r=parseInt(m.slice(0,2),16)/255,g=parseInt(m.slice(2,4),16)/255,b=parseInt(m.slice(4,6),16)/255;const f=(c:number)=>c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);const R=f(r),G=f(g),B=f(b);return 0.2126*R+0.7152*G+0.0722*B;}
    function toHex(rgb:string){const m=rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/); if(!m) return null; return '#'+[1,2,3].map(i=>Number(m[i]).toString(16).padStart(2,'0')).join('');}
    function contrast(a:string,b:string){const L1=lum(a),L2=lum(b);const hi=Math.max(L1,L2),lo=Math.min(L1,L2);return (hi+0.05)/(lo+0.05);}
    const els=[...document.querySelectorAll('h1,h2,h3,h4,p,span,a,button,label,small,strong,li')].filter(e=>{const s=getComputedStyle(e as Element);return s.visibility!=='hidden'&&s.display!=='none'&&parseFloat(s.opacity)>0&&(e as HTMLElement).innerText?.trim().length>0;});
    const bad:any[]=[];
    for(const e of els.slice(0,400)){
      const s=getComputedStyle(e as Element); const c=toHex(s.color); if(!c) continue;
      let bg='transparent', p:HTMLElement|null=e as HTMLElement; while(p){const bs=getComputedStyle(p).backgroundColor; if(bs && !bs.includes('rgba(0, 0, 0, 0)')){bg=bs;break;} p=p.parentElement;}
      const b=toHex(bg)||'#ffffff'; const r=contrast(c,b);
      if(r<3){ bad.push({text:(e as HTMLElement).innerText.trim().slice(0,40), tag:e.tagName, color:c, bg:b, ratio:+r.toFixed(2)}); }
    }
    return bad.slice(0,40);
  });
  console.log(JSON.stringify(issues,null,2));
});
