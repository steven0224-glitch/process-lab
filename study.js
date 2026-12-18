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
    friction:"Wilkes, Fluid Mechanics for Chemical Engineers 3판 3.4절 · Fanning 기준",
    fogler:"Fogler, Essentials of Chemical Reaction Engineering 국제판(2011) 2.4·2.5절",
    fick:"Bergman & Lavine, Fundamentals of Heat and Mass Transfer 8판 14.1.3절 · 총 몰농도 일정",
    catalyst:"Levenspiel, 화학반응공학 3판 18.3절 · 구형 φ = 3M, 평판 φ = M",
    polymer:"Young & Lovell, 고분자과학 3판 3.2.3.1절",
    rtd:"Levenspiel, 화학반응공학 3판 16.1절 · 완전혼합 모형",
    seborg7:"Seborg 외, Process Dynamics and Control 4판 7.2절",
    seborg1:"Seborg 외, Process Dynamics and Control 4판 7.1절 · 원점 회귀로 단순화",
    maxwell:"Rosen, Fundamental Principles of Polymeric Materials 2판 18.2A절 · 전단식을 일축 변형으로 바꾼 예",
    nernst:'<a href="https://openstax.org/books/chemistry-2e/pages/17-4-potential-free-energy-and-equilibrium" target="_blank" rel="noopener noreferrer">OpenStax, Chemistry 2e 17.4절</a>',
    faraday:'<a href="https://openstax.org/books/chemistry-2e/pages/17-7-electrolysis" target="_blank" rel="noopener noreferrer">OpenStax, Chemistry 2e 17.7절</a>',
    capacity:"설계 응용 · 단계별 정상상태 수지에서 유도한 처리량 상한"
  };
  const byId=id=>document.getElementById(id),drafts=new Map(),done=new Set();
  const number=x=>String(Math.abs(x)<1e-12?0:Number(x.toPrecision(4)));
  const val=(x,unit)=>number(x)+(unit?" "+unit:"");
  const defaults=l=>l.fields.map(f=>f[5]);
  const url=l=>"#study/"+l.id;
  let lesson,params,axis,visible;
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
      const all=points.flatMap(p=>p.slice(0,n));
      let upper=Math.max(...all),lower=Math.min(...all);
      if(upper===lower){upper+=1;lower-=1}
      else if(lower>0){
        // Ease the origin into view rather than snapping at a threshold.
        const t=clamp((lower/upper-.55)/.2,0,1);
        lower*=t*t*(3-2*t);
      }
      const labels=[upper,(upper+lower)/2,lower].map(number);
      const left=76,right=width-22,bottom=height-48;
      const x=i=>left+(right-left)*i/count,y=z=>12+(bottom-12)*(upper-z)/(upper-lower);
      axis={left,right,lo,hi,x,y,others,width,height};
      if(resize || !el.firstElementChild){
        el.setAttribute("viewBox",`0 0 ${width} ${height}`);
        const tick=(a,b,t,anchor="middle")=>`<text x="${a}" y="${b}" text-anchor="${anchor}">${t}</text>`;
        el.innerHTML=labels.map((t,i)=>{
          const row=12+(bottom-12)*i/2;
          return tick(left-9,row+4,t,"end")+`<path class="gridline" d="M${left} ${row}H${right}"/>`;
        }).join("")+[0,.5,1].map(i=>tick(x(i*count),bottom+19,number(lo+i*(hi-lo)))).join("")+
        tick((left+right)/2,height-4,name+(unit?" ("+unit+")":""))+
        `<path id="sweepGuide" d="M0 9V${bottom}" stroke="var(--quiet)" stroke-dasharray="3 3"/>`+
        Array.from({length:n},(_,j)=>`<g stroke="${j?"var(--orange)":"var(--blue)"}" fill="none" stroke-width="2.5">
        <path stroke-dasharray="${j?"7 4":"none"}"/>
        <circle r="${j?7:4}" fill="${j?"none":"var(--paper)"}"/></g>`).join("");
      }
      labels.forEach((t,i)=>setReading(el.children[2*i],t));
      el.querySelectorAll("g path").forEach((path,j)=>{
        path.setAttribute("d",points.map((p,i)=>(i?"L":"M")+x(i).toFixed(2)+" "+y(p[j]).toFixed(2)).join(""));
      });
    }
    const current=axis.x((values[0]-lo)/step);
    byId("sweepGuide").setAttribute("transform",`translate(${current} 0)`);
    el.querySelectorAll("circle").forEach((dot,j)=>{
      dot.setAttribute("cx",current);
      dot.setAttribute("cy",axis.y(result[j]));
    });
    if(final)el.setAttribute("aria-label",name+"에 따른 "+lesson.outputs.slice(0,n).map(([t,z],i)=>t+" "+val(result[i],z)).join(", "));
  }
  function paint(values,final){
    // Keep electron counts integral. Limit transient precision in SVG labels.
    visible=final?values:values.map((x,i)=>{
      if(i===1 && (lesson.id==="potential"||lesson.id==="charge"))return Math.round(x);
      return +number(x);
    });
    const result=lesson.calc(...visible);
    visible.forEach((x,i)=>setReading(byId("studyRead"+i),val(x,lesson.fields[i][1])));
    const drawing=byId("plate"),readings=byId("values");
    drawing.innerHTML=plate(lesson.art,visible,result,number);
    flow.lesson(drawing,lesson.art,visible,result);
    readings.querySelectorAll("dd span").forEach((node,i)=>setReading(node,number(result[i])));
    graph(visible,result,final);
    if(final){
      const desc=lesson.outputs.map(([t,z],i)=>t+" "+val(result[i],z)).join(", ");
      drawing.setAttribute("aria-label",lesson.title+". "+[...drawing.querySelectorAll("text")].map(t=>t.textContent).join(", ")+". "+desc);
      readings.removeAttribute("aria-busy");
    }
  }
  function update(instant=false){
    params.forEach((x,i)=>{
      const field=byId("variable"+i);
      field.value=x;
      field.style.setProperty("--pos",100*(x-field.min)/(field.max-field.min)+"%");
      field.setAttribute("aria-valuetext",val(x,lesson.fields[i][1]));
    });
    byId("values").setAttribute("aria-busy","true");
    motion.move(params,paint,instant);
  }
  function open(id){
    lesson=lessons.find(l=>l.id===id)||lessons[0];
    const l=lesson,group=lessons.filter(item=>item.year===l.year),index=lessons.indexOf(l),next=lessons[index+1];
    const state=drafts.get(l.id)||{values:defaults(l),answer:"",message:""};
    drafts.set(l.id,state);params=state.values;
    const target=defaults(l);target[0]=l.check;
    const correct=l.calc(...target)[0],[goal,unit]=l.outputs[0];
    const link=(item,text)=>`<a href="${url(item)}" ${item===l?'aria-current="page"':""}>${text}</a>`;
    document.title=l.title+" | Process Lab";
    byId("learn").dataset.lesson=l.id;
    byId("study").innerHTML=`
      <div class="syllabus">
        <h2>학년별 실습</h2>
        <div class="years" aria-label="학년 선택">${[1,2,3,4].map(y=>link(y===l.year?l:lessons.find(item=>item.year===y),y+"학년")).join("")}</div>
        <div class="topics">${group.map((item,i)=>link(item,`<span>${String(i+1).padStart(2,"0")}</span>${item.title}`)).join("")}</div>
        <select id="topic" aria-label="실습 선택">${group.map((item,i)=>`<option value="${url(item)}" ${item===l?"selected":""}>${i+1}. ${item.title}</option>`).join("")}</select>
        <p id="progress"></p>
      </div>
      <div class="lesson">
        <div class="problem">
          <p>${l.year}학년　/　${l.course}</p>
          <h1 id="studyTitle" tabindex="-1">${l.title}</h1>
          <p>${l.ask}</p>
        </div>
        <div class="visual">
          <svg id="plate" role="img" viewBox="0 0 580 196"></svg>
          <dl id="values" aria-live="polite" aria-atomic="true">${l.outputs.map(([t,z])=>`<div><dt>${t}</dt><dd><span></span> <small>${z}</small></dd></div>`).join("")}</dl>
        </div>
        <div class="variables">
          <div class="heading"><h2>조건 바꾸기</h2><button id="restore" class="textbtn">초기화</button></div>
          ${l.fields.map(([name,unit,min,max,step],i)=>`<div class="studyField"><label for="variable${i}">${name}</label><strong id="studyRead${i}"></strong>
          <input id="variable${i}" type="range" min="${min}" max="${max}" step="${step}"></div>`).join("")}
          <p class="rule">${l.rule}</p>
        </div>
        <div class="curve">
          <div class="lines">${l.outputs.slice(0,l.pair?2:1).map(([n,z])=>`<span>${n}${z?" ("+z+")":""}</span>`).join("")}</div>
          <svg id="sweep" role="img"></svg>
        </div>
        <form class="quiz" id="quiz" novalidate>
          <h2>직접 계산하기</h2>
          <p>${target.map((x,i)=>l.fields[i][0]+" "+val(x,l.fields[i][1])).join(", ")} 조건에서 <b>${goal}</b> 값을 구하세요.</p>
          <div><input id="prediction" type="text" autocomplete="off" inputmode="decimal" aria-label="${goal} ${unit}" aria-describedby="tolerance"> <span>${unit}</span>
          <button type="submit">확인</button></div>
          <small id="tolerance">유효숫자 3자리 이상 · 허용 오차 0.5%</small>
          <p id="verdict" role="status"></p>
          <button id="applyTarget" type="button">문제 조건을 그림에 적용</button>
        </form>
        <div class="reasoning">
          <h2>풀이와 가정</h2><div class="explanation"><p>${l.why}</p><p>${l.limit}</p></div>
          <p class="book">참고　${books[l.book]}</p>
          <p class="book">숫자는 연습용이며 그림은 원리를 보여 주는 모식도입니다.</p>
          <div class="more"><a href="#${l.lab}">${{tank:"수위 제어",reactor:"반응기",membrane:"막 여과"}[l.lab]} 실험 열기</a>
          ${next?link(next,"다음 실습　"+next.title+" →"):link(lessons[0],"첫 실습으로 돌아가기")}</div>
        </div>
      </div>`;
    const progress=()=>{byId("progress").textContent="이번에 맞힌 문제　"+group.filter(i=>done.has(i.id)).length+" / "+group.length};
    progress();
    byId("topic").onchange=e=>{location.hash=e.target.value};
    l.fields.forEach((f,i)=>{byId("variable"+i).oninput=e=>{params[i]=+e.target.value;update()}});
    byId("restore").onclick=()=>{params=state.values=defaults(l);update()};
    byId("applyTarget").onclick=()=>{params=state.values=target.slice();update();byId("variable0").focus({preventScroll:true});byId("plate").scrollIntoView({block:"start"})};
    const answer=byId("prediction"),verdict=byId("verdict");
    answer.value=state.answer;verdict.textContent=state.message;
    answer.oninput=()=>{state.answer=answer.value;verdict.textContent=state.message=""};
    byId("quiz").onsubmit=e=>{
      e.preventDefault();
      const raw=answer.value.trim().replace("−","-"),x=Number(raw);
      if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)||!Number.isFinite(x))state.message="단위를 빼고 숫자를 입력하세요.";
      else if(Math.abs(x-correct)<=.005*Math.abs(correct)+1e-10){
        state.message="맞았습니다. "+goal+" 값은 "+val(correct,unit)+"입니다.";done.add(l.id);progress();
      }else state.message=(x>correct?"계산값보다 큽니다. ":"계산값보다 작습니다. ")+l.hint;
      verdict.textContent=state.message;
    };
    byId("sweep").onclick=e=>{
      if(!axis)return;
      const {left,right,lo,hi}=axis,field=byId("variable0");
      field.value=lo+(hi-lo)*(e.clientX-e.currentTarget.getBoundingClientRect().left-left)/(right-left);
      params[0]=+field.value;update();
    };
    axis=null;
    update(true);
    window.scrollTo(0,0);
    byId("studyTitle").focus({preventScroll:true});
  }
  new ResizeObserver(()=>{if(lesson&&!byId("study").hidden)graph(visible,lesson.calc(...visible),!byId("values").hasAttribute("aria-busy"),true)}).observe(byId("study"));
  return {open};
})();
