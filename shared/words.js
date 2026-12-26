/* The shared word lists for Opposite City's word pieces (QUICK, KITH,
   LINEAGE). No build step. Two sizes, one shape:

     common  /shared/words/common.js   20,989 everyday words, loaded with the page
     full    /shared/words/full.js     every single word in WordNet, on request

   Load the common list and this file before the piece:
     <script src="/shared/words/common.js"></script>
     <script src="/shared/words.js"></script>
   then
     var D = OCWords.now();          // the list the page opens with
     D.LEX[word] -> field names; D.ALIAS[form] -> lexicon word; D.n, D.id
     OCWords.get('full').then(D)     // fetches full.js once, then the same shape
     OCWords.button(el, onChange, start)  // a control that shows the list in use;
                                     // start: the list to open with (default: wanted())

   The visitor's choice is kept for every word piece (localStorage), and
   ?words=full on the address opens with the full list. */
(function(){
'use strict';
var SETS={
  common:{label:'common words', src:'/shared/words/common.js', key:'OC_WORDS_COMMON'},
  full:  {label:'all of WordNet', src:'/shared/words/full.js', key:'OC_WORDS_FULL'}
};
var made={}, loading={};

function parse(id){
  if(made[id]) return made[id];
  var P=self[SETS[id].key], LEX={}, ALIAS={};
  P.w.split('|').forEach(function(e){ var i=e.indexOf(':'); LEX[e.slice(0,i)]=e.slice(i+1).split('.').map(function(n){ return P.t[+n]; }); });
  (P.a||'').split('|').forEach(function(e){ var x=e.split(':'); if(x[1]) ALIAS[x[0]]=x[1]; });
  return (made[id]={id:id, label:SETS[id].label, LEX:LEX, ALIAS:ALIAS, n:Object.keys(LEX).length});
}
function get(id){
  if(!SETS[id]) id='common';
  if(self[SETS[id].key]) return Promise.resolve(parse(id));
  if(!loading[id]) loading[id]=new Promise(function(res,rej){
    var s=document.createElement('script'); s.src=SETS[id].src; s.async=true;
    s.onload=function(){ self[SETS[id].key]?res(parse(id)):rej(new Error('the '+id+' word list did not load')); };
    s.onerror=function(){ delete loading[id]; rej(new Error('could not fetch the '+id+' word list')); };
    document.head.appendChild(s);
  });
  return loading[id];
}
function wanted(){
  var q=null; try{ q=new URLSearchParams(location.search).get('words'); }catch(e){}
  var s=null; try{ s=localStorage.getItem('oc-words'); }catch(e){}
  return SETS[q]?q:SETS[s]?s:'common';
}
function remember(id){ try{ localStorage.setItem('oc-words',id); }catch(e){} }

// The page always opens on the common list, at once; if the visitor wants the
// full one, `button` fetches it and calls onChange when it is in.
function now(){ return parse('common'); }

// A boxed control that reads "words: 20,989 common", filled when the full list
// is in. A tap swaps lists; onChange(D) gets the new one.
function button(el, onChange, start){
  var cur='common', busy=false;
  function show(D,text){
    el.textContent=text||('words: '+D.n.toLocaleString('en-US')+' \u00b7 '+D.label);
    el.classList.toggle('on',D.id==='full'); el.setAttribute('aria-pressed',D.id==='full');
  }
  function to(id){
    if(busy) return; busy=true;
    if(!self[SETS[id].key]) show(parse(cur),'words: fetching all of WordNet');
    get(id).then(function(D){ busy=false; cur=id; remember(id); show(D); onChange(D); },
                 function(e){ busy=false; show(parse(cur)); el.textContent+=' \u00b7 '+e.message; });
  }
  el.addEventListener('click',function(){ to(cur==='full'?'common':'full'); });
  show(parse('common'));
  if((start||wanted())==='full') to('full');
  return { get id(){ return cur; } };
}

self.OCWords={get:get, now:now, button:button, sets:SETS, wanted:wanted};
})();
