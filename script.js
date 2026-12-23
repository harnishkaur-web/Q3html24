(function(){
  var KINDS=[
    ['Personal identifiers',{iti:'Names, phone numbers, addresses, Aadhaar or PAN numbers.',he:'Names, roll numbers, phone numbers, Aadhaar or PAN numbers.'}],
    ['Financial details',{iti:'Bank, card or UPI details, estimates and payment slips.',he:'Bank, card or UPI details, fee receipts and scholarship details.'}],
    ['Health information',{iti:'Sick notes, medical reports and health conditions.',he:'Medical leave notes, reports and health conditions.'}],
    ['Customer or learner records',{iti:'Job cards, order lists and complaint notes.',he:'Marks sheets, attendance lists and survey sheets.'}],
    ['Confidential employer or institution material',{iti:'Price lists, supplier terms and internal notes.',he:'Unpublished results, question papers and staff notes.'}]
  ];
  var NVEX={iti:'I will never type a customer name, phone number, payment slip, sick note, job card or price list into an AI tool. It could harm the person who trusted us. Photos and screenshots count too.',he:'I will never type a student name, roll number, fee receipt, medical leave note, marks sheet or unpublished result into an AI tool. It could expose a classmate. Screenshots count too.'};
  var STOPS=[
    ['I have already typed something real by mistake.',true],
    ['The rule is unclear, silent, or I cannot find it.',true],
    ['The tool is not named in the rule.',false],
    ['I cannot tell what kind of data something is.',false],
    ['The matter is about health, law, money, electricity or structure. A qualified or authorised person decides.',false],
    ['Someone asks me to hide AI use that the rule says to declare.',false]
  ];
  var LANE='iti',started=false;
  function $(id){return document.getElementById(id)}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
  function v(id){return ($(id).value||'').trim()}
  function n(id){return v(id).length}
  function bad(t){var s=(t||'');return /\d{6,}/.test(s.replace(/[\s\-]/g,''))||/@/.test(s)||/https?:|www\./i.test(s)||/\b[A-Za-z]{5}\d{4}[A-Za-z]\b/.test(s)}
  function anyBad(ids){for(var k=0;k<ids.length;k++){if(bad(v(ids[k])))return true}return false}
  var BADMSG='Write kinds of data, not real values. Remove any long number, email address or link.';
  function ticked(sel){var a=[].slice.call(document.querySelectorAll(sel));return a.every(function(x){return x.checked})}

  /* build dynamic parts */
  var kb=$('kinds');
  KINDS.forEach(function(k,i){
    var lab=el('label','cb static'),inp=el('input');inp.type='checkbox';inp.className='kk';inp.id='kk'+i;
    var sp=el('span');var b=el('b','',k[0]);sp.appendChild(b);var h=el('span','',' ');h.className='kh';sp.appendChild(document.createTextNode('. '));
    sp.appendChild(el('span','kh'));
    lab.appendChild(inp);lab.appendChild(sp);kb.appendChild(lab);
  });
  function paintKinds(){
    [].slice.call(kb.querySelectorAll('.kh')).forEach(function(s,i){s.textContent='I will never type: '+KINDS[i][1][LANE].replace(/\.$/,'')+'.'});
    $('nvEx').textContent=NVEX[LANE];
  }
  var sb=$('stops');
  STOPS.forEach(function(s,i){
    var lab=el('label','cb static'),inp=el('input');inp.type='checkbox';inp.id='st'+i;inp.className='st';
    if(s[1]){inp.checked=true;inp.disabled=true}
    lab.appendChild(inp);lab.appendChild(el('span','',s[0]+(s[1]?' (fixed)':'')));sb.appendChild(lab);
  });

  /* navigation */
  var slides=[].slice.call(document.querySelectorAll('.slide')),i=0,total=slides.length;
  var back=$('back'),next=$('next'),pos=$('pos'),fill=$('fill');
  var gates={
    start:function(){return $('consent').checked?'':'Tick the box to confirm the safe-use rule.'},
    f1:function(){
      if(n('hr_name')<4)return 'Write the name of the rule.';
      if(!v('hr_where'))return 'Choose where you can read it.';
      if(n('hr_ver')<1)return 'Write the version or date of the rule. If there is none, write "none shown".';
      if(!v('hr_allow'))return 'Choose whether the rule allows AI for your work.';
      if(n('hr_say')<20)return 'Write what the rule says in your own words. Use a full sentence.';
      if(anyBad(['hr_name','hr_ver','hr_say']))return BADMSG;
      return ''},
    f2:function(){
      if(!ticked('.kk'))return 'Tick all five kinds of data. Your rulebook must cover every one.';
      if(!$('k_shots').checked)return 'Tick the line about photos, screenshots and voice notes.';
      if(n('nv_own')<30)return 'Write your rule in your own words. Use a full sentence.';
      if(anyBad(['nv_own']))return BADMSG;
      return ''},
    f3:function(){
      if(!ticked('.mk7'))return 'Tick all five masking habits.';
      if(n('mk_own')<30)return 'Write your masking rule in your own words. Use a full sentence.';
      if(!v('mk_limit'))return 'Finish the line "Masking cannot ...".';
      if($('mk_limit').selectedIndex!==2)return 'Look again at "Masking cannot ...". Masking removes details. It does not give permission.';
      if(anyBad(['mk_own']))return BADMSG;
      return ''},
    f4:function(){
      if(!v('ds_where'))return 'Choose where you will write your disclosure.';
      var ids=['ds1','ds2','ds3','ds4'];
      for(var k=0;k<4;k++){if(n(ids[k])<8)return 'Finish part '+(k+1)+' of your disclosure. Use a few words.'}
      if(!/responsib/i.test(v('ds4')))return 'Part 4 must say who is responsible. It is you, not the tool.';
      if(!v('ds_ban'))return 'Choose what you will do if the rule does not allow AI for a task.';
      if($('ds_ban').selectedIndex!==2)return 'Look again. Disclosure does not make a banned use allowed. If the rule says no, do not use it.';
      if(anyBad(ids))return BADMSG;
      return ''},
    f5:function(){
      var c=[].slice.call(document.querySelectorAll('.st')).filter(function(x){return x.checked}).length;
      if(c<4)return 'Tick at least four stop conditions. You have '+c+'.';
      var ids=['w1r','w1w','w2r','w2w'];
      for(var k=0;k<4;k++){if(n(ids[k])<4)return 'Write a role and where to find them, for both people.'}
      if(anyBad(ids))return 'You do not need a name, phone number or email. Write a role and a place.';
      return ''},
    ev:function(){
      if(!$('ev_lab').checked)return 'Tick that you completed the masking lab.';
      if(n('ev_what')<8||n('ev_learn')<8)return 'Finish "What I masked" and "What I learned". Use a few words.';
      if(!$('ev_orig').checked)return 'Tick that you are not attaching the original file.';
      if(n('pr_ini')<2)return 'Write your peer\'s initials.';
      if(!v('pr_q'))return 'Choose what your peer challenged you on.';
      if(n('pr_a')<8||n('pr_c')<8)return 'Write your answer and what you changed. Use a few words.';
      if(!$('pr_ok').checked)return 'Your peer must read your rules and ask the question. Tick when it is done.';
      if(anyBad(['ev_what','ev_learn','pr_a','pr_c']))return BADMSG;
      return ''},
    sign:function(){
      if(n('dt')<6)return 'Write the date, or press "Use today\'s date".';
      if(n('ini')<2)return 'Write your initials.';
      if(n('fut')<8)return 'Write one thing you will improve. Use a few words.';
      if(!ticked('.dc'))return 'Tick all three lines of the declaration.';
      if(anyBad(['fut']))return BADMSG;
      return ''}
  };
  var gateEl={start:'gate3',f1:'gate5',f2:'gate6',f3:'gate7',f4:'gate8',f5:'gate9',ev:'gate10',sign:'gate11'};
  function fname(){
    var ver=$('vr').selectedIndex+1,ini=(v('ini')||'(initials)').replace(/[^A-Za-z]/g,'').toUpperCase()||'(initials)',dt=(v('dt')||'(date)').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')||'(date)';
    return 'Rulebook_MC3-S03_v'+ver+'_'+ini+'_'+dt;
  }
  function updName(){$('fname').textContent=fname()}
  ['vr','dt','ini'].forEach(function(id){$(id).addEventListener('input',updName);$(id).addEventListener('change',updName)});
  $('today').addEventListener('click',function(){
    var M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],d=new Date();
    $('dt').value=d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear();updName();
  });
  function show(k,push){
    i=Math.max(0,Math.min(total-1,k));
    slides.forEach(function(s,j){s.classList.toggle('on',j===i)});
    back.disabled=i===0;
    next.textContent=i===total-1?'Start over':'Next';
    pos.textContent=(i+1)+' / '+total;
    fill.style.width=((i+1)/total*100)+'%';
    var id=slides[i].id;
    if(id==='s6')paintKinds();
    if(id==='sEvidence')render();
    window.scrollTo(0,0);
    if(push!==false){try{history.replaceState(null,'','#'+(i+1))}catch(e){}}
  }
  back.addEventListener('click',function(){show(i-1)});
  next.addEventListener('click',function(){
    if(i===total-1){try{history.replaceState(null,'','#1')}catch(e){}location.reload();return}
    var g=slides[i].getAttribute('data-gate');
    if(g){var m=gates[g]();if(m){var e=$(gateEl[g]);e.textContent=m;e.scrollIntoView({block:'center'});return}else{$(gateEl[g]).textContent=''}}
    show(i+1);
  });
  document.addEventListener('keydown',function(e){
    var t=(e.target.tagName||'').toLowerCase();
    if(t==='input'||t==='select'||t==='textarea'||t==='button')return;
    if(e.key==='ArrowRight')next.click();
    if(e.key==='ArrowLeft'&&i>0)show(i-1);
  });

  /* tabs */
  document.querySelectorAll('[data-tabs]').forEach(function(list){
    var g=list.getAttribute('data-tabs');
    var tabs=[].slice.call(list.querySelectorAll('.tab'));
    var panels=[].slice.call(list.parentNode.querySelectorAll('.panel[data-group="'+g+'"]'));
    function pick(k){
      tabs.forEach(function(t,j){t.setAttribute('aria-selected',j===k?'true':'false');t.tabIndex=j===k?0:-1});
      panels.forEach(function(p,j){p.classList.toggle('on',j===k)});
    }
    tabs.forEach(function(t,k){
      t.addEventListener('click',function(){pick(k)});
      t.addEventListener('keydown',function(e){
        var m=tabs.length;
        if(e.key==='ArrowRight'){e.stopPropagation();pick((k+1)%m);tabs[(k+1)%m].focus()}
        if(e.key==='ArrowLeft'){e.stopPropagation();pick((k+m-1)%m);tabs[(k+m-1)%m].focus()}
      });
    });
    pick(0);
  });

  /* lane */
  var lb=[].slice.call(document.querySelectorAll('#laneBox button'));
  lb.forEach(function(b){b.addEventListener('click',function(){
    LANE=b.getAttribute('data-lane');
    lb.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
  })});

  /* results */
  function sel(id){var e=$(id);return e.options[e.selectedIndex].text}
  function lines(){
    var kindsOn=KINDS.map(function(k){return k[0]});
    return [
      {h:'1. Host rule',tag:'Evidence',t:['Rule: '+v('hr_name'),'Where I can read it: '+sel('hr_where'),'Version or date: '+v('hr_ver'),'Does it allow AI for my work: '+sel('hr_allow'),'In my words: '+v('hr_say')]},
      {h:'2. What I will never type',tag:'My decision',t:['Kinds: '+kindsOn.join('; '),'Photos, screenshots and voice notes count too.','My rule: '+v('nv_own')]},
      {h:'3. How I will mask a file',tag:'My decision',t:['I will always: remove or replace the details themselves; keep what the task needs; export a fresh copy; open the copy and check it; check the host rule before I use any tool.','My rule: '+v('mk_own'),'Masking cannot: '+sel('mk_limit')]},
      {h:'4. How I will say that AI helped',tag:'My decision',t:['Where I will write it: '+sel('ds_where'),'1. Where and how AI helped: '+v('ds1'),'2. What I gave it: '+v('ds2'),'3. What I changed or checked: '+v('ds3'),'4. Who is responsible: '+v('ds4'),'If the rule does not allow AI for a task, I will: '+sel('ds_ban')]},
      {h:'5. When I stop, and whom I tell',tag:'My decision',t:['I stop when: '+STOPS.filter(function(s,k){return $('st'+k).checked}).map(function(s){return s[0].replace(/\.$/,'')}).join('; '),'Person 1: '+v('w1r')+' ('+v('w1w')+')','Person 2: '+v('w2r')+' ('+v('w2w')+')']},
      {h:'Evidence: masking lab',tag:'Evidence',t:['Completed: Mask, Submit, Disclose. No original attached.','I masked: '+v('ev_what'),'I learned: '+v('ev_learn')]},
      {h:'Evidence: peer challenge',tag:'Evidence',t:['Peer initials: '+v('pr_ini').toUpperCase(),'Challenged me on: '+sel('pr_q'),'My answer: '+v('pr_a'),'What I changed: '+v('pr_c')]},
      {h:'Future action',tag:'Future action',t:['When I learn more, I will: '+v('fut')]},
      {h:'Version and declaration',tag:'Evidence',t:['Version: '+sel('vr'),'Date: '+v('dt'),'Initials: '+v('ini').toUpperCase(),'File name: '+fname(),'Declaration: written in my own words; no real data on this page; I can explain each rule and I am responsible for following them.']}
    ];
  }
  function render(){
    var box=$('resBox');box.textContent='';
    var m=el('div','mast done');m.appendChild(el('p','big','All 5 fields complete'));
    m.appendChild(el('p','','Mapped criteria: PC 5.1 to 5.5. Element 5 is non-compensatory, so every field must be complete.'));box.appendChild(m);
    lines().forEach(function(s){
      var d=el('div','sec'),h=el('h3','',s.h+' ');h.appendChild(el('span','kind',s.tag));d.appendChild(h);
      s.t.forEach(function(x){d.appendChild(el('p','',x))});box.appendChild(d);
    });
    box.appendChild(el('p','muted','Your work is not saved. If you close this page, it is lost.'));
  }
  function text(){
    var t=['Rulebook Section: Privacy, Disclosure and Ethics (AAI-E-MC3-S03-RULE01)','PC 5.1 to 5.5. Non-compensatory: Element 5',''];
    lines().forEach(function(s){t.push(s.h+' ['+s.tag+']');s.t.forEach(function(x){t.push('  '+x)});t.push('')});
    return t.join('\n');
  }
  $('printBtn').addEventListener('click',function(){window.print()});
  $('copyBtn').addEventListener('click',function(){
    var txt=text(),msg=$('copyMsg');
    function done(){msg.textContent='Copied. Paste it into a document or message.'}
    function fb(){
      var ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';
      document.body.appendChild(ta);ta.select();
      try{document.execCommand('copy');done()}catch(e){msg.textContent='Copy did not work. Use Print instead.'}
      document.body.removeChild(ta);
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,fb)}else{fb()}
  });

  paintKinds();updName();
  var h=parseInt((location.hash||'').replace('#',''),10);
  show(isNaN(h)||h>2?0:h-1,false);
})();
