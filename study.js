"use strict";
const study = (()=>{
  const books={
    felder4:"Felder 외, 화학공정계산 4판 4.2·4.3절",
    felder7:"Felder 외, 화학공정계산 4판 4.7f·4.7g절",
    felder5:"Felder 외, 화학공정계산 4판 5.2a·5.2c절",
    felderE:"Felder 외, 화학공정계산 4판 7.1·7.3절",
    solen:"Solen & Harb, Introduction to Chemical Engineering 5판 10.3절",
    kreyszig1:"Kreyszig, 공업수학 10판 1.3절 예제 7",
    kreyszig21:"Kreyszig, Advanced Engineering Mathematics 9판 21.6절",
    smith7:"Smith 외, Introduction to Chemical Engineering Thermodynamics 8판 7.3절",
    smith6:"Smith 외, Introduction to Chemical Engineering Thermodynamics 8판 6.5절 및 표 B.2",
    smith15:"Smith 외, Introduction to Chemical Engineering Thermodynamics 8판 15.6절",
    hart:"Hart 외, Organic Chemistry — A Short Course 13판 6.4·6.5절",
    campbell:"Campbell 외, Biochemistry 9판 6.4·6.6절",
    atkins5:"Atkins & de Paula, Physical Chemistry 9판 5.6절",
    mccabe:"McCabe & Thiele, Ind. Eng. Chem. 17, 605 (1925) · Fenske, Ind. Eng. Chem. 24, 482 (1932)",
    npsh:"Wilkes, Fluid Mechanics for Chemical Engineers 3판 pump · 물의 Antoine 상수는 Smith 외 8판 표 B.2",
    smith9:"Smith 외, Introduction to Chemical Engineering Thermodynamics 8판 9장 refrigeration",
    colburn:"Colburn, Trans. AIChE 35, 211 (1939) · 묽은 gas의 N_OG 식",
    lev9:"Levenspiel, Chemical Reaction Engineering 3판 9장 temperature와 pressure effects",
    npv:"설계 응용 · discounted cash flow",
    felderLimit:"Felder 외, 화학공정계산 4판 4.6절 · limiting reactant와 excess",
    sander:"Sander, Atmos. Chem. Phys. 15, 4399 (2015) · CO₂의 Henry's law constant와 temperature 의존성",
    ksp:'<a href="https://openstax.org/books/chemistry-2e/pages/15-1-precipitation-and-dissolution" target="_blank" rel="noopener noreferrer">OpenStax, Chemistry 2e 15.1절</a> · AgCl K<sub>sp</sub>는 흔히 쓰는 1.8×10⁻¹⁰(같은 책 부록 J는 1.6×10⁻¹⁰)',
    stokes:"Wilkes, Fluid Mechanics for Chemical Engineers 3판 · Stokes' law",
    affinity:"Wilkes, Fluid Mechanics for Chemical Engineers 3판 pump · affinity laws",
    wlf:"Williams, Landel & Ferry, J. Am. Chem. Soc. 77, 3701 (1955) · 보편 상수 17.44와 51.6 K",
    realgas:'<a href="https://openstax.org/books/chemistry-2e/pages/9-6-non-ideal-gas-behavior" target="_blank" rel="noopener noreferrer">OpenStax, Chemistry 2e 9.6절</a>',
    calorimetry:'<a href="https://openstax.org/books/chemistry-2e/pages/5-2-calorimetry" target="_blank" rel="noopener noreferrer">OpenStax, Chemistry 2e 5.2절</a>',
    munson69:"Munson 외, Fundamentals of Fluid Mechanics 8판 6.9.2절 Couette flow",
    steamdist:'<a href="https://chem.libretexts.org/@go/page/95726" target="_blank" rel="noopener noreferrer">Nichols, Organic Chemistry Lab Techniques 5.5C절</a> · 물의 Antoine 상수는 Smith 외 8판 표 B.2',
    rubinstein7:"Rubinstein & Colby, Polymer Physics 7장 networks and gels · affine network model",
    bard11:"Bard, Faulkner & White, Electrochemical Methods 3판 11.3·11.4절",
    kinetic:'<a href="https://openstax.org/books/chemistry-2e/pages/9-5-the-kinetic-molecular-theory" target="_blank" rel="noopener noreferrer">OpenStax, Chemistry 2e 9.4·9.5절</a>',
    haldane:"생물화학공학 강의자료 Ch4 · substrate inhibition",
    mixheat:"Smith 외, Introduction to Chemical Engineering Thermodynamics 8판 11.1·11.2절",
    smith10:"Smith 외, Introduction to Chemical Engineering Thermodynamics 8판 10장 · N₂–CH₄ virial coefficient 예제",
    callister10:"Callister & Rethwisch, Materials Science and Engineering 10장 phase transformations · gold의 γ, ΔH<sub>f</sub>",
    mccabe27:"화공재료 강의자료 crystallization · MSMPR crystal size distribution",
    pfann:"Pfann, Trans. AIME 194, 747 (1952) · 한 번 훑은 zone melting",
    immob:"생물화학공학 강의자료 Ch4 · external mass transfer와 Damköhler number",
    sterile:"Stanbury 외, Principles of Fermentation Technology 5장 sterilization · k와 E<sub>a</sub>는 Deindoerfer & Humphrey 값",
    scaleup:"생물화학공학 강의자료 scale-up · constant P/V와 constant tip speed",
    friction:"Wilkes, Fluid Mechanics for Chemical Engineers 3판 3.4절 · Fanning 기준",
    fogler:"Fogler, Essentials of Chemical Reaction Engineering 국제판(2011) 2.4·2.5절",
    fick:"Bergman & Lavine, Fundamentals of Heat and Mass Transfer 8판 14.1.3절 · total molar concentration 일정",
    catalyst:"Levenspiel, Chemical Reaction Engineering 3판 18.3절 · sphere φ = 3M, slab φ = M",
    polymer:"Young & Lovell, 고분자과학 3판 3.2.3.1절",
    rtd:"Levenspiel, Chemical Reaction Engineering 3판 16.1절 · ideal mixing 모형",
    seborg7:"Seborg 외, Process Dynamics and Control 4판 7.2절",
    seborg1:"Seborg 외, Process Dynamics and Control 4판 7.1절 · 원점 회귀로 단순화",
    maxwell:"Rosen, Fundamental Principles of Polymeric Materials 2판 18.2A절 · 전단식을 일축 변형으로 바꾼 예",
    nernst:'<a href="https://openstax.org/books/chemistry-2e/pages/17-4-potential-free-energy-and-equilibrium" target="_blank" rel="noopener noreferrer">OpenStax, Chemistry 2e 17.4절</a>',
    faraday:'<a href="https://openstax.org/books/chemistry-2e/pages/17-7-electrolysis" target="_blank" rel="noopener noreferrer">OpenStax, Chemistry 2e 17.7절</a>',
    atkins6:"Atkins & de Paula, Physical Chemistry 9판 6장 chemical equilibrium",
    smith12:"Smith 외, Introduction to Chemical Engineering Thermodynamics 7판 · 공정열역학 강의자료 12.1·12.2절(VLE 자료와 Margules 모형)",
    seborg11:"Seborg 외, Process Dynamics and Control 4판 11장 · direct substitution",
    kreyszig24:"Kreyszig, Advanced Engineering Mathematics 10판 2.4절 damped oscillation · Seborg 외 4판 5장 second-order process",
    bergman5:"Bergman & Lavine, Fundamentals of Heat and Mass Transfer 8판 5.1·5.2절 · AISI 304 물성 표 A.1",
    bard6:"Bard & Faulkner, Electrochemical Methods 2판 5.2·6.2절 · 25 °C reversible 계",
    openstax14:'<a href="https://openstax.org/books/chemistry-2e/pages/14-7-acid-base-titrations" target="_blank" rel="noopener noreferrer">OpenStax, Chemistry 2e 14.6·14.7절</a>',
    wilkes2:"Wilkes, Fluid Mechanics for Chemical Engineers 3판 · mechanical energy balance와 Colebrook 식",
    kreyszig126:"Kreyszig, Advanced Engineering Mathematics 10판 12.6절 · FTCS는 9판 21.6절",
    lev8:"Levenspiel, Chemical Reaction Engineering 3판 8장 · 직렬 first-order reaction",
    lev14:"Levenspiel, Chemical Reaction Engineering 3판 14장 tanks-in-series model",
    flory:"Young & Lovell, Introduction to Polymers 3판 polymer solution 장 · Flory–Huggins 격자 이론",
    capacity:"설계 응용 · 단계별 steady state balance에서 유도한 throughput 상한",
    askeland5:"Askeland, The Science and Engineering of Materials 5장 diffusion · γ-Fe 속 carbon의 D₀·Q는 Callister 표 5.2 값",
    askeland11:"Askeland, The Science and Engineering of Materials 11장 · Pb–Sn eutectic phase diagram · 183 °C의 61.9·18.3 wt% Sn은 Callister 9장 값",
    ergun:"Wilkes, Fluid Mechanics for Chemical Engineers 4장 · Ergun 식과 minimum fluidization",
    youngRad:"Young & Lovell, Introduction to Polymers 3판 radical polymerization · AIBN k<sub>d</sub>는 고분자공학 기출 조건",
    youngCo:"Young & Lovell, Introduction to Polymers 3판 copolymerization · terminal model",
    bioKinetics:"생물화학공학 강의자료 Ch6 Kinetics of Microbial Growth · 발효공학 강의자료 Ch2 · Monod 모형",
    kla:"발효공학 강의자료 Ch9 · oxygen transfer k_La와 OUR",
    molarMass:"고분자물성 강의자료 3 Characterization of molecular weight · 고분자공학 기출",
    foxFlory:"Fox & Flory, J. Appl. Phys. 21, 581 (1950) · J. Polym. Sci. 14, 315 (1954) · Fox 식",
    bard3:"Bard & Faulkner, Electrochemical Methods 2판 3장 · Butler–Volmer 식",
    bard14:"Bard & Faulkner, Electrochemical Methods 2판 1.4절 · mass transfer limiting current"
  };
  const byId=id=>document.getElementById(id),drafts=new Map();
  const number=x=>String(Math.abs(x)<1e-12?0:Number(x.toPrecision(4)));
  const val=(x,unit)=>number(x)+(unit?" "+unit:"");
  // Slider readings keep the decimals of their step, so 1.0 → 1.5 does not change width.
  const stepPlaces=s=>{const t=String(s);return t.includes(".")?t.split(".")[1].length:0};
  // A preset between ticks (1.2471 bar) shows its own decimals, so the reading never rounds away the value in use.
  const inputLabel=(x,unit,step,target=x)=>(step===undefined?String(+x.toPrecision(8)):x.toFixed(Math.max(stepPlaces(step),Math.min(4,stepPlaces(+target.toPrecision(8))))))+(unit?" "+unit:"");
  // Each output gets fixed decimals for the whole lesson: four significant figures at its largest
  // value across the sliders and their corners (0–5 places). Outputs spanning more than four decades keep number().
  let places=[];
  // Lessons whose outputs span several decades (sig:true) keep four significant figures instead.
  const fixedPlaces=l=>{if(l.sig)return l.outputs.map(()=>null);if(l.places)return l.places;
    const base=defaults(l),seen=l.outputs.map(()=>[]);
    l.fields.forEach(([,,lo,hi,step],i)=>{
      const n=Math.round((hi-lo)/step);
      for(let k=0;k<=n;k+=Math.max(1,Math.floor(n/40))){const a=base.slice();a[i]=lo+step*k;l.calc(...a).forEach((v,j)=>seen[j].push(Math.abs(v)))}
    });
    for(let mask=0;mask<2**l.fields.length;mask++)l.calc(...l.fields.map((f,i)=>f[2+(mask>>i&1)])).forEach((v,j)=>seen[j].push(Math.abs(v)));
    return seen.map(vs=>{
      const top=Math.max(...vs),small=Math.min(...vs.filter(v=>v>1e-12));
      if(!(top>0)||top/small>1e4)return null;
      return Math.min(5,Math.max(0,3-Math.floor(Math.log10(top))));
    });
  };
  // Very large magnitudes (a diverging FTCS run) read as m×10ⁿ so the label keeps a fixed width.
  const sci=(x,digits=2)=>{const [m,e]=x.toExponential(digits).split("e");return m.replace("-","−")+"×10"+[...String(+e)].map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[c]??"⁻").join("")};
  const shown=(x,i)=>{
    const d=places[i];if(d==null)return Math.abs(x)>=1e6?sci(x):number(x);
    return (Math.abs(x)<.5*10**-d?0:x).toFixed(d);
  };
  const html=subscript.html;
  const defaults=l=>l.fields.map(f=>f[5]);
  const plainTick=(v,places)=>Math.abs(v)>=1e6?sci(v,1).replace(".0","") :(Math.abs(v)<1e-12?0:v).toLocaleString("en-US",{minimumFractionDigits:places,maximumFractionDigits:places}).replace("-","−");
  const url=l=>"#study/"+l.id;
  let lesson,params,axis,visible;
  // Progress lives only in this browser: graded results, the prediction and the drill count per lesson.
  // Storage can be blocked or hold anything, so read defensively and carry on without it.
  const storeKey="process-lab/progress";
  let saved={};
  try{const x=JSON.parse(localStorage.getItem(storeKey));if(x&&typeof x==="object"&&!Array.isArray(x))saved=x}catch{}
  const remember=(id,change)=>{
    saved[id]={...saved[id],...change};
    try{localStorage.setItem(storeKey,JSON.stringify(saved))}catch{}
  };
  const draft=l=>{
    if(!drafts.has(l.id)){
      const past=saved[l.id]&&typeof saved[l.id]==="object"?saved[l.id]:{};
      const status=i=>["right","retry"].includes(past.graded?.[i])?{status:past.graded[i]}:{};
      drafts.set(l.id,{values:defaults(l),mode:0,attempts:[status(0),status(1),{}],
        guess:[0,1,2].includes(past.guess)?past.guess:null,drilled:Number.isInteger(past.drilled)&&past.drilled>0?past.drilled:0});
    }
    return drafts.get(l.id);
  };
  function graph(values,result,final,resize=false){
    const el=byId("sweep");
    const [name,unit,lo,hi,step]=lesson.fields[0],count=Math.round((hi-lo)/step);
    const n=lesson.pair?2:1;
    const others=values.slice(1);
    if(resize || !axis || others.some((v,i)=>v!==axis.others[i])){
      const width=resize||!axis?el.clientWidth:axis.width;
      const height=resize||!axis?el.clientHeight:axis.height;
      if(!width||!height || (resize && width===axis?.width && height===axis.height))return;
      const points=Array.from({length:count+1},(_,i)=>lesson.calc(lo+i*step,...others));
      // Optional computed comparison curve (residence lesson: tracer on the Stokes section).
      const traced=lesson.trace?points.map((_,i)=>lesson.trace(lo+i*step,...others)):[];
      // Once another condition has moved, the opening curve stays behind as a dotted reference.
      const initial=defaults(lesson).slice(1),moved=others.some((v,i)=>Math.abs(v-initial[i])>1e-9);
      const start=moved?Array.from({length:count+1},(_,i)=>lesson.calc(lo+i*step,...initial)):[];
      const all=points.flatMap(p=>p.slice(0,n)).concat(traced,start.map(p=>p[0]));
      let upper=Math.max(...all),lower=Math.min(...all);
      if(upper===lower){upper+=1;lower-=1}
      else if(lower>0){
        // Ease the origin into view rather than snapping at a threshold.
        const t=clamp((lower/upper-.55)/.2,0,1);
        lower*=t*t*(3-2*t);
      }
      const left=74,right=width-16,bottom=height-48,top=26;
      const x=i=>left+(right-left)*i/count,y=z=>top+(bottom-top)*(upper-z)/(upper-lower);
      axis={left,right,lo,hi,x,y,others,width,height,middle:(upper+lower)/2};
      if(resize || !el.firstElementChild){
        el.setAttribute("viewBox",`0 0 ${width} ${height}`);
        const across=chartkit.ticks(lo,hi,width<420?4:6);
        el.innerHTML=`<g id="sweepTicks"></g>`+across.values.map(v=>{const at=x((v-lo)/step);
          return `<line class="tickmark" x1="${at}" x2="${at}" y1="${bottom}" y2="${bottom+5}"/><text x="${at}" y="${bottom+20}" text-anchor="middle">${plainTick(v,across.places)}</text>`}).join("")+
        `<line class="baseline" x1="${left}" x2="${right}" y1="${bottom}" y2="${bottom}"/>`+
        `<text x="${(left+right)/2}" y="${height-4}" text-anchor="middle">${subscript.svg(name)+(unit?" ("+unit+")":"")}</text>`+
        `<text id="sweepNow" class="selection" y="13" text-anchor="middle"></text>`+
        `<path id="sweepGuide" d="M0 20V${bottom}" stroke="var(--quiet)" stroke-dasharray="3 3"/>`+
        `<path id="sweepStart" fill="none" stroke="var(--quiet)" stroke-width="1.5" stroke-dasharray="2 4" stroke-linecap="round"/>`+
        Array.from({length:n},(_,j)=>`<g stroke="${j?"var(--orange)":"var(--blue)"}" fill="none" stroke-width="2.5" stroke-linejoin="round">
        <path stroke-dasharray="${j?"7 4":"none"}"/>
        ${j?'<circle r="7"/>':'<circle r="6" fill="var(--blue)" stroke="var(--paper)" stroke-width="2"/>'}</g>`).join("")+
        (lesson.trace?`<g stroke="var(--trace)" fill="none" stroke-width="2.5"><path stroke-dasharray="1 5" stroke-linecap="round"/><circle r="4.5" fill="var(--paper)"/></g>`:"");
      }
      const up=chartkit.ticks(lower,upper,5);
      byId("sweepTicks").innerHTML=up.values.map(v=>{const row=y(v).toFixed(1);
        return `<line class="${lower<0&&Math.abs(v)<1e-12?"baseline":"gridline"}" x1="${left}" x2="${right}" y1="${row}" y2="${row}"/><text x="${left-9}" y="${+row+4.5}" text-anchor="end">${plainTick(v,up.places)}</text>`}).join("");
      byId("sweepStart").setAttribute("d",moved?start.map((p,i)=>(i?"L":"M")+x(i).toFixed(2)+" "+y(p[0]).toFixed(2)).join(""):"");
      document.querySelector(".lines .start").classList.toggle("on",moved);
      el.querySelectorAll("g path").forEach((path,j)=>{
        const series=j<n?points.map(p=>p[j]):traced;
        path.setAttribute("d",series.map((z,i)=>(i?"L":"M")+x(i).toFixed(2)+" "+y(z).toFixed(2)).join(""));
      });
    }
    const current=axis.x((values[0]-lo)/step);
    byId("sweepGuide").setAttribute("transform",`translate(${current} 0)`);
    const now=byId("sweepNow");
    setReading(now,inputLabel(values[0],unit,step,params[0]));
    now.setAttribute("x",clamp(current,axis.left+26,axis.right-26));
    chartkit.probe(el,at=>{
      if(!axis||at<axis.left-6||at>axis.right+6)return null;
      const i=clamp(Math.round((at-axis.left)/(axis.right-axis.left)*count),0,count),at0=lo+i*step,out=lesson.calc(at0,...axis.others);
      return {x:axis.x(i),bottom:48,low:axis.y(out[0])<axis.y(axis.middle),title:subscript.plain(name)+" "+inputLabel(at0,unit,step),rows:[
        ...lesson.outputs.slice(0,n).map(([label,z],j)=>[shown(out[j],j)+(z?" "+z:"")+"　"+subscript.plain(label),j?"var(--orange)":"var(--blue)",j?"dashed":"solid"]),
        ...(lesson.trace?[[shown(lesson.trace(at0,...axis.others),0)+" "+lesson.outputs[0][1]+"　"+lesson.traceName,"var(--trace)","dotted"]]:[])]};
    });
    const traced=lesson.trace?lesson.trace(...values):undefined;
    el.querySelectorAll("circle").forEach((dot,j)=>{
      dot.setAttribute("cx",current);
      dot.setAttribute("cy",axis.y(j<n?result[j]:traced));
    });
    if(final)el.setAttribute("aria-label",subscript.plain(name+"에 따른 "+lesson.outputs.slice(0,n).map(([t,z],i)=>t+" "+val(result[i],z)).join(", "))+
      (lesson.trace?", "+lesson.traceName+" "+val(traced,lesson.outputs[0][1]):""));
  }
  function paint(values,final){
    // Keep counts (unitless, whole-number step: electrons, tanks, terms) integral mid-transition. Limit transient precision in SVG labels.
    visible=final?values:values.map((x,i)=>{
      const [,unit,,,step]=lesson.fields[i];
      if(!unit && Number.isInteger(step))return Math.round(x);
      return +number(x);
    });
    const result=lesson.calc(...visible);
    visible.forEach((x,i)=>setReading(byId("studyRead"+i),inputLabel(x,lesson.fields[i][1],lesson.fields[i][4],params[i])));
    const drawing=byId("plate"),readings=byId("values");
    // Plate labels of the three outputs use the same fixed decimals; other numbers keep number().
    drawing.innerHTML=plate(lesson.art,visible,result,x=>{const i=result.indexOf(x);return i<0?number(x):shown(x,i)});
    flow.lesson(drawing,lesson.art,visible,result);
    readings.querySelectorAll("dd span").forEach((node,i)=>{
      const x=result[i],value=shown(x,i);
      setReading(node,value.length>9&&!final?x.toExponential(2):value);
    });
    graph(visible,result,final);
    if(final){
      const desc=subscript.plain(lesson.outputs.map(([t,z],i)=>t+" "+val(result[i],z)).join(", "));
      drawing.setAttribute("aria-label",subscript.plain(lesson.title)+". "+[...drawing.querySelectorAll("text")].map(t=>t.textContent.replace(/[\u2007\u2008]/g,"")).join(", ")+". "+desc);
      readings.removeAttribute("aria-busy");
    }
  }
  function update(instant=false){
    params.forEach((x,i)=>{
      const field=byId("variable"+i);
      const [,,min,,step]=lesson.fields[i];
      const position=(x-min)/step;
      // Presets can show an exact equilibrium or a time between ordinary ticks.
      field.step=Math.abs(position-Math.round(position))<1e-7?step:"any";
      field.value=x;
      field.style.setProperty("--pos",100*(x-field.min)/(field.max-field.min)+"%");
      field.setAttribute("aria-valuetext",inputLabel(x,lesson.fields[i][1],lesson.fields[i][4]));
    });
    document.querySelectorAll(".presets button").forEach((button,i)=>{
      const preset=practice[lesson.id].compare[i];
      button.setAttribute("aria-pressed",String(params.every((v,j)=>v===preset[j+1])));
    });
    byId("values").setAttribute("aria-busy","true");
    motion.move(params,paint,instant);
  }
  const years=["","Mass balance와 energy","Transport phenomena와 reaction rate","Separation과 reactor 설계","Process response와 설계 판단"];
  // The first two are graded into the progress; the third deals fresh numbers.
  const modes=["기본","응용","새 숫자"],graded=[0,1];
  const stage=(l,i)=>draft(l).attempts[i].status;
  function open(id){
    lesson=lessons.find(l=>l.id===id)||lessons[0];
    places=fixedPlaces(lesson);
    const l=lesson,group=lessons.filter(item=>item.year===l.year),index=lessons.indexOf(l),next=lessons[index+1];
    const guide=practice[l.id],words=terms.inLesson(l);
    const [method,...results]=benchmarks[l.id];
    const state=draft(l),guess=exercise.guess(l,guide);
    params=state.values;
    const link=(item,text)=>`<a href="${url(item)}" ${item===l?'aria-current="page"':""}>${text}</a>`;
    document.title=subscript.plain(l.title)+" | Process Lab";
    byId("learn").dataset.lesson=l.id;
    byId("study").innerHTML=`
      <aside class="syllabus" aria-label="학년별 실습 선택">
        <h2>학년별 실습</h2>
        <div class="years" aria-label="학년 선택">${[1,2,3,4].map(y=>link(y===l.year?l:lessons.find(item=>item.year===y),y+"학년")).join("")}</div>
        <div class="find"><input id="find" type="search" autocomplete="off" placeholder="주제 검색" aria-label="모든 학년에서 주제 검색 (한글 또는 영어)" aria-controls="found">
          <div id="found" class="topics" role="region" aria-label="검색 결과" aria-live="polite" hidden></div></div>
        <div class="topics" id="topics">${group.map((item,i)=>link(item,`<span>${String(i+1).padStart(2,"0")}</span>${html(item.title)}<i></i>`)).join("")}</div>
        <select id="topic" aria-label="실습 선택">${group.map(item=>`<option value="${url(item)}" ${item===l?"selected":""}>${subscript.plain(item.title)}</option>`).join("")}</select>
        <div class="track">
          <div><span>맞힌 문제</span><strong id="progress"></strong></div>
          <progress id="meter" aria-label="현재 학년에서 맞힌 문제" max="${2*group.length}" value="0"></progress>
          <span class="records"><button id="review" class="textbtn" type="button" hidden></button>
          <button id="forget" class="textbtn" type="button" disabled>기록 지우기</button></span>
        </div>
      </aside>
      <div class="lesson">
        <div class="problem">
          <h1 id="studyTitle" tabindex="-1">${html(l.title)}</h1>
          <p class="ask">${html(l.ask)}</p>
          <p class="meta">${l.year}학년 · ${years[l.year]}　/　${l.course}</p>
          <div class="guess" role="group" aria-labelledby="guessLabel">
            <p id="guessLabel">${html(guide.compare[0][0])} → ${html(guide.compare[1][0])}, <b>${html(l.outputs[guess.output][0])}</b> 예상</p>
            <div>${guess.options.map(text=>`<button type="button" aria-pressed="false">${text}</button>`).join("")}</div>
            <p id="guessResult" role="status"></p>
          </div>
        </div>
        <div class="visual">
          <div class="presets" role="group" aria-label="두 조건을 번갈아 적용해 비교하기">
            <strong>조건 비교</strong>
            ${guide.compare.map(([name])=>`<button type="button" aria-pressed="false" aria-controls="plate values sweep"><span>${html(name)}</span></button>`).join("")}
          </div>
          <svg id="plate" role="img" viewBox="0 0 580 196"></svg>
          <dl id="values" class="${l.outputs.some(o=>o[1].length>4)?"stack":""}" aria-live="polite" aria-atomic="true">${l.outputs.map(([t,z])=>`<div><dt>${html(t)}</dt><dd><span></span> <small>${z}</small></dd></div>`).join("")}</dl>
        </div>
        <div class="variables">
          <div class="heading"><h2>조건 바꾸기</h2><button id="restore" class="textbtn">초기화</button></div>
          ${l.fields.map(([name,unit,min,max,step],i)=>`<div class="studyField"><label for="variable${i}">${html(name)}</label><strong id="studyRead${i}"></strong>
          <input id="variable${i}" type="range" min="${min}" max="${max}" step="${step}"></div>`).join("")}
          <p class="rule">${html(l.rule.replaceAll("　·　"," \u00a0·\u00a0 "))}</p>
        </div>
        <div class="curve">
          <div class="lines">${l.outputs.slice(0,l.pair?2:1).map(([n,z])=>`<span><bdi>${html(n)}${z?" ("+z+")":""}</bdi></span>`).join("")}${l.trace?`<span class="trace">${l.traceName} (${l.outputs[0][1]})</span>`:""}${l.fields.length>1?'<span class="start">처음 조건</span>':'<span class="start" hidden></span>'}</div>
          <svg id="sweep" role="img"></svg>
          <details class="insight"><summary>두 조건의 계산 결과와 해설</summary>
            <table aria-label="두 비교 조건의 계산 결과"><thead><tr><th scope="col">계산량</th>${guide.compare.map(([name])=>`<th scope="col">${html(name)}</th>`).join("")}</tr></thead>
            <tbody>${l.outputs.map(([name,unit],i)=>`<tr><th scope="row">${html(name)}${unit?` <small>(${unit})</small>`:""}</th>${results.map(([,row])=>`<td>${shown(row[i],i)}</td>`).join("")}</tr>`).join("")}</tbody></table>
            <p>${html(guide.insight)}</p><p class="book">표의 계산 기준　${method}</p></details>
        </div>
        <form class="quiz" id="quiz" novalidate>
          <div class="heading"><h2>직접 계산하기</h2>
            <div class="modes" role="group" aria-label="문제 선택">${modes.map(label=>`<button type="button">${label}</button>`).join("")}</div>
          </div>
          <p id="question"></p>
          <div class="entry"><button id="sign" type="button" aria-label="입력값 부호 바꾸기">±</button><input id="prediction" type="text" autocomplete="off" inputmode="decimal" aria-describedby="question tolerance verdict">
            <span id="answerUnit"></span><button type="submit">채점</button></div>
          <small id="tolerance">유효숫자 3자리 이상 권장 · 허용 오차 0.5%</small>
          <div id="drillBar" hidden><span id="drilled"></span><button id="reroll" class="textbtn" type="button">다른 숫자로</button></div>
          <p id="verdict" role="status"></p>
          <div id="afterCheck" hidden>
            <details id="worked"><summary>계산 과정 보기</summary><p id="steps"></p><strong id="result"></strong></details>
            <button id="applyTarget" type="button">문제 조건을 그림에 적용</button>
          </div>
        </form>
        <div class="reasoning">
          <div class="explanation"><section><h2>식을 세우는 법</h2><p>${html(l.why)}</p></section>
          <section><h2>적용 조건과 한계</h2><p>${html(l.limit)}</p></section></div>
          ${words.length?`<details class="terms"><summary>이 주제의 용어 ${words.length}개</summary><dl>${words.map(([en,ko,meaning])=>`<div><dt>${en}</dt><dd><b>${ko}</b> ${meaning}</dd></div>`).join("")}</dl></details>`:""}
          <p class="book">참고　${l.book==="kla"?html(books.kla):books[l.book]}</p>
          <p class="book">숫자는 연습용이며 그림은 원리를 보여 주는 모식도입니다.</p>
          <div class="more"><a class="t-learn" href="#${l.lab}">${{tank:"Level control",reactor:"Reactor",membrane:"Membrane filtration"}[l.lab]} 실험 열기${ui.chevron}</a>
          ${(next?link(next,"다음 실습　"+html(next.title)+ui.chevron):link(lessons[0],"첫 실습으로 돌아가기"+ui.chevron)).replace("<a ",'<a class="t-learn" ')}</div>
        </div>
      </div>`;
    const presets=document.querySelectorAll(".presets button"),tabs=document.querySelectorAll(".modes button");
    const answer=byId("prediction"),verdict=byId("verdict"),review=byId("review");
    const basic=defaults(l);basic[0]=l.check;
    const tasks=[[basic,0,...guide.basic],guide.extra];
    const deal=()=>{state.drill=exercise.drill(l,guide);state.attempts[2]={}};
    const drillTask=()=>{
      const {conditions,output}=state.drill;
      return [conditions,output,worked(l,conditions,output).join("<br>"),NaN,""];
    };
    let target,correct,goal,unit,attempt;
    function progress(){
      let count=0;
      const wrong=[];
      group.forEach((item,i)=>{
        const status=graded.map(j=>stage(item,j));
        const solved=status.filter(x=>x==="right").length;
        count+=solved;
        status.forEach((v,j)=>{if(v==="retry")wrong.push([item,j])});
        const mark=status.includes("retry")?"복습":solved===2?"완료":solved?"1/2":"";
        const badge=document.querySelectorAll("#topics i")[i],was=badge.dataset.mark;
        badge.textContent=mark;badge.dataset.mark=mark;
        if(was!==undefined&&was!==mark&&mark)ui.replay(badge,"pop");
        badge.classList.toggle("retry",mark==="복습");
        byId("topic").options[i].textContent=(i+1)+". "+subscript.plain(item.title)+(mark?" · "+mark:"");
      });
      const counter=byId("progress"),before=parseInt(counter.textContent);
      counter.textContent=count+" / "+group.length*2;
      if(count>before)ui.replay(counter,"pop");
      byId("meter").value=count;
      review.hidden=!wrong.length;
      byId("forget").disabled=!Object.keys(saved).length;
      review.textContent="다시 풀기 ("+wrong.length+")";
      review.onclick=()=>{
        const [item,j]=wrong.find(([q,k])=>q!==l||k!==state.mode)||wrong[0];
        const retry=draft(item);
        retry.mode=j;
        retry.attempts[j]={status:"retry"};
        if(item!==l){retry.focus=true;location.hash=url(item)}
        else{question(j);answer.focus()}
      };
      tabs.forEach((tab,j)=>{
        tab.setAttribute("aria-pressed",String(state.mode===j));
        tab.innerHTML=modes[j]+(graded.includes(j)&&stage(l,j)==="right"?'<svg class="tick" viewBox="0 0 12 12" role="img" aria-label="완료"><path d="M2 6.5l3 3 5-6.5"/></svg>':"");
      });
      requestAnimationFrame(()=>ui.slide(document.querySelector(".modes"),tabs[state.mode]));
    }
    function feedback(){
      verdict.innerHTML=html(attempt.message||"");
      if(attempt.success)verdict.insertAdjacentHTML("afterbegin",'<span class="t-success-check" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>');
      verdict.dataset.status=attempt.status||"";
      byId("afterCheck").hidden=!attempt.tried;
      answer.setAttribute("aria-invalid",String(!!attempt.message && !attempt.success));
    }
    function question(mode){
      if(mode===2){if(!state.drill)deal();tasks[2]=drillTask()}
      state.mode=mode;attempt=state.attempts[mode];
      const [conditions,column,steps]=tasks[mode];
      byId("drillBar").hidden=mode!==2;
      byId("drilled").textContent=state.drilled?state.drilled+"문제 맞힘":"";
      target=conditions;[goal,unit]=l.outputs[column];
      correct=l.calc(...target)[column];
      byId("question").innerHTML=html(target.map((x,i)=>l.fields[i][0]+" "+val(x,l.fields[i][1]).replace(" ","\u00a0")).join(", ")+
        ` 조건에서 <b>${goal}</b> 값을 구하세요.`);
      byId("answerUnit").textContent=unit;
      byId("answerUnit").hidden=!unit;
      byId("sign").hidden=!["work","diffusion","osmosis","potential","limiting","mixing","glass","vapor","tafel","npsh","npv","wlf","couette","mixheat"].includes(l.id);
      answer.setAttribute("aria-label",modes[mode]+" 문제 "+subscript.plain(goal)+" "+unit);
      answer.value=attempt.answer||"";
      byId("worked").open=false;
      byId("steps").innerHTML=html(steps);
      byId("result").innerHTML=html(goal)+" = "+val(correct,unit);
      feedback();progress();
    }
    const apply=values=>{params=state.values=values.slice();update()};
    question(state.mode);
    const finder=byId("find"),found=byId("found");
    finder.oninput=()=>{
      const list=terms.search(lessons,finder.value),asking=!!finder.value.trim();
      found.hidden=!asking;byId("topics").classList.toggle("covered",asking);
      found.innerHTML=!asking?"":list.length?list.map(item=>`<a href="${url(item)}"><span>${item.year}학년</span>${html(item.title)}</a>`).join(""):"<p>찾는 주제가 없습니다. 다른 낱말로 검색해 보세요.</p>";
    };
    finder.onkeydown=e=>{
      if(e.key==="Escape"&&finder.value){e.preventDefault();finder.value="";finder.oninput()}
      // 229: Enter that only confirms a Hangul syllable still being composed.
      if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229)found.querySelector("a")?.click();
    };
    // Choosing the lesson already on screen changes no address, so close the list here.
    found.onclick=e=>{const a=e.target.closest("a");if(a&&a.hash==="#"+url(l).slice(1)){finder.value="";finder.oninput()}};
    byId("topic").onchange=e=>{location.hash=e.target.value};
    l.fields.forEach((f,i)=>{byId("variable"+i).oninput=e=>{
      if(e.target.step==='any'){e.target.step=f[4];e.target.value=String(f[2]+Math.round((+e.target.value-f[2])/f[4])*f[4])}
      params[i]=+e.target.value;update();
    }});
    presets.forEach((button,i)=>button.onclick=()=>apply(guide.compare[i].slice(1)));
    tabs.forEach((button,i)=>button.onclick=()=>question(i));
    byId("reroll").onclick=()=>{deal();question(2);answer.focus()};
    const guessed=()=>{
      document.querySelectorAll(".guess button").forEach((button,i)=>button.setAttribute("aria-pressed",String(state.guess===i)));
      if(state.guess===null)return;
      const right=state.guess===guess.answer,unit=l.outputs[guess.output][1];
      byId("guessResult").textContent=(right?"맞았습니다. ":"예상과 다릅니다. ")+shown(guess.from,guess.output)+" → "+shown(guess.to,guess.output)+(unit?" "+unit:"");
      byId("guessResult").dataset.status=right?"right":"retry";
    };
    document.querySelectorAll(".guess button").forEach((button,i)=>button.onclick=()=>{
      state.guess=i;remember(l.id,{guess:i});guessed();ui.replay(byId("guessResult"),"swap-in");
      byId("forget").disabled=false;
      // Show the change itself: start from the first condition, then move to the second.
      params=state.values=guide.compare[0].slice(1);update(true);apply(guide.compare[1].slice(1));
    });
    guessed();
    let sure;
    byId("forget").onclick=e=>{
      const button=e.currentTarget;
      if(!sure){button.textContent="모두 지울까요?";sure=setTimeout(()=>{sure=0;button.textContent="기록 지우기"},4000);return}
      clearTimeout(sure);saved={};
      try{localStorage.removeItem(storeKey)}catch{}
      drafts.clear();open(l.id);
    };
    byId("restore").onclick=()=>apply(defaults(l));
    byId("applyTarget").onclick=()=>{
      apply(target);byId("variable0").focus({preventScroll:true});byId("plate").scrollIntoView({block:"center"});
    };
    answer.oninput=()=>{
      attempt.answer=answer.value;attempt.message="";
      byId("worked").open=false;feedback();
    };
    byId("sign").onclick=()=>{
      answer.value=/^[−-]/.test(answer.value)?answer.value.slice(1):"-"+answer.value.replace(/^\+/,"");
      answer.oninput();answer.focus();
    };
    byId("quiz").onsubmit=e=>{
      e.preventDefault();
      const raw=answer.value.trim().replace("−","-"),x=Number(raw);
      const [,,,trap,reason]=tasks[state.mode];
      attempt.success=false;
      if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)||!Number.isFinite(x)){
        attempt.message="단위를 빼고 숫자만 입력하세요.";
      }else{
        attempt.tried=true;
        const already=attempt.status==="right";
        attempt.success=Math.abs(x-correct)<=.005*Math.abs(correct)+1e-10;
        attempt.status=attempt.success?"right":"retry";
        if(attempt.success)attempt.message="맞았습니다. "+goal+" = "+val(correct,unit);
        else{
          const common=Math.abs(x-trap)<=.005*Math.abs(trap)+1e-10;
          const hint=common?reason:state.mode?"아래 계산 과정에서 대입한 값과 단위를 확인하세요.":l.hint;
          attempt.message=(x>correct?"계산값보다 큽니다. ":"계산값보다 작습니다. ")+hint;
        }
        if(state.mode===2){
          if(attempt.success&&!already){state.drilled++;remember(l.id,{drilled:state.drilled})}
          byId("drilled").textContent=state.drilled?state.drilled+"문제 맞힘":"";
        }else remember(l.id,{graded:graded.map(j=>stage(l,j)||null)});
        progress();
      }
      feedback();
      ui.replay(verdict,"swap-in");
      if(attempt.success)verdict.querySelector(".t-success-check").dataset.state="in";
      else ui.replay(answer,"is-shaking");
    };
    byId("sweep").onclick=e=>{
      if(!axis)return;
      const {left,right,lo,hi}=axis,field=byId("variable0");
      field.step=l.fields[0][4];
      field.value=lo+(hi-lo)*(e.clientX-e.currentTarget.getBoundingClientRect().left-left)/(right-left);
      params[0]=+field.value;update();
    };
    axis=null;
    update(true);
    if(state.focus){delete state.focus;answer.focus()}
    else{window.scrollTo(0,0);byId("studyTitle").focus({preventScroll:true})}
  }
  new ResizeObserver(()=>{if(lesson&&!byId("study").hidden)graph(visible,lesson.calc(...visible),!byId("values").hasAttribute("aria-busy"),true)}).observe(byId("study"));
  return {open};
})();
