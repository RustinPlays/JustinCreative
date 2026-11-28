/* Decap 3.10.1 uses generated Emotion class names and body-level portals.
   Classify remaining light UI surfaces by computed colour, not class hashes.
   Never alter layout, content, preview documents or media pixels. */
(() => {
  const attrs = ['data-jc-surface','data-jc-ink','data-jc-border','data-jc-action'];
  const skip = 'script,style,link,meta,noscript,iframe,img,video,canvas,svg,svg *,option';
  function rgb(value) {
    const m = /^rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/.exec(value);
    return m ? [Number(m[1]),Number(m[2]),Number(m[3]),m[4]===undefined?1:Number(m[4])] : null;
  }
  const light = c => c && c[3]>.85 && Math.min(...c.slice(0,3))>150 && Math.max(...c.slice(0,3))-Math.min(...c.slice(0,3))<65;
  const lum = c => .2126*c[0]+.7152*c[1]+.0722*c[2];
  let pending=false;
  function apply() {
    pending=false;
    const elements=[...document.body.querySelectorAll('*')].filter(el=>el instanceof HTMLElement && !el.closest('.jc-bar') && !el.matches(skip));
    // Clear our own overrides before reading native colours, so route changes
    // and active/disabled states are re-evaluated without accumulating styles.
    for(const el of elements) for(const attr of attrs) if(el.hasAttribute(attr)) el.removeAttribute(attr);
    const changes=[];
    for(const el of elements){
      const s=getComputedStyle(el);
      if(s.display==='none') continue;
      const bg=rgb(s.backgroundColor), ink=rgb(s.color), border=rgb(s.borderTopColor);
      const a=[];
      if(light(bg)) a.push(['data-jc-surface','light']);
      if(ink && ink[3]>.3 && lum(ink)<145){
        const [r,g,b]=ink;
        a.push(['data-jc-ink',g>r*1.25 && g>b*1.15?'green':r>g*1.35 && r>b*1.2?'red':'dark']);
      }
      if(light(border) && s.borderTopStyle!=='none') a.push(['data-jc-border','light']);
      if(el.matches('button,[role="button"]')){
        const name=(el.getAttribute('aria-label')||el.getAttribute('title')||el.textContent||'').trim();
        if(/^close(?:\s|$)/i.test(name)) a.push(['data-jc-action','close']);
        else if(/^(?:add\b|upload\b|publish\b|save\b|insert\b|choose\b|select\b)/i.test(name) && name.length<85) a.push(['data-jc-action','primary']);
      }
      if(a.length) changes.push([el,a]);
    }
    for(const [el,a] of changes) for(const [k,v] of a) el.setAttribute(k,v);
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(apply);}}
  const observer=new MutationObserver(schedule);
  observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','disabled','aria-disabled','aria-expanded','aria-selected','aria-hidden']});
  document.addEventListener('focusin',schedule);
  document.addEventListener('focusout',schedule);
  window.addEventListener('hashchange',schedule);
  window.addEventListener('load',schedule);
  schedule();
})();

/* V4: keep the caption associated with a focused control highlighted. */
(() => {
  function sync() {
    document.querySelectorAll('[data-jc-focused-label]').forEach(el=>el.removeAttribute('data-jc-focused-label'));
    const el=document.activeElement;
    if(!el || !el.closest('#nc-root') || !el.matches('input,textarea,select,[contenteditable="true"],[role="textbox"]')) return;
    const labels=el.labels ? [...el.labels] : [];
    const ids=(el.getAttribute('aria-labelledby')||'').split(/\s+/).filter(Boolean);
    ids.forEach(id=>{const label=document.getElementById(id);if(label)labels.push(label);});
    labels.forEach(label=>label.setAttribute('data-jc-focused-label',''));
  }
  document.addEventListener('focusin',sync);
  document.addEventListener('focusout',()=>requestAnimationFrame(sync));
})();
