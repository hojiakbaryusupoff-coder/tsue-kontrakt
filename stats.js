(() => {
  'use strict';
  const number=new Intl.NumberFormat('uz-UZ');
  const collator=new Intl.Collator('uz',{numeric:true});
  const money=value=>number.format(Math.round(value))+' so‘m';
  const average=rows=>rows.reduce((sum,row)=>sum+row.fee,0)/rows.length;
  const distinct=(rows,key)=>[...new Set(rows.map(row=>row[key]))].sort(collator.compare);
  const by=(rows,key)=>distinct(rows,key).map(label=>({label,value:average(rows.filter(row=>row[key]===label))}));
  const el=(tag,text,className)=>{
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=text;
    if(className)node.className=className;
    return node;
  };
  function card(heading){
    const section=el('section',undefined,'bento-card stats-card');
    section.append(el('h3',heading));
    return section;
  }
  const descriptor=row=>[row.degree,row.form,row.course+'-kurs'].join(' · ');
  function ranking(ordered){
    const seen=new Set();
    return ordered.filter(row=>{
      if(seen.has(row.name))return false;
      seen.add(row.name);
      return true;
    }).slice(0,10);
  }

  function histogram(sorted){
    const low=sorted[0].fee, high=sorted.at(-1).fee;
    const count=Math.min(8,Math.ceil(1+Math.log2(sorted.length)));
    const width=Math.max(1,Math.ceil((high-low+1)/count));
    const buckets=Array.from({length:Math.ceil((high-low+1)/width)},(_,index)=>({
      label:number.format(low+index*width)+'–'+number.format(Math.min(high,low+(index+1)*width-1)),value:0
    }));
    for(const row of sorted)buckets[Math.floor((row.fee-low)/width)].value++;
    return buckets;
  }

  const charts=[];
  let chartScript;
  function loadCharts(){
    if(window.Chart)return Promise.resolve(true);
    if(!chartScript)chartScript=new Promise(resolve=>{
      const script=el('script');
      script.src='https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js';
      script.integrity='sha384-vsrfeLOOY6KuIYKDlmVH5UiBmgIdB1oEf7p01YgWHuqmOHfZr374+odEv96n9tNC';
      script.crossOrigin='anonymous';
      script.onload=()=>resolve(Boolean(window.Chart));
      script.onerror=()=>{chartScript=null;resolve(false);};
      document.head.append(script);
    });
    return chartScript;
  }
  function chart(title,entries,format,type='bar'){
    const section=card(title);
    const plot=el('div',undefined,'stats-canvas');
    const canvas=el('canvas');
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',title);
    plot.append(canvas);
    const values=el('details'), list=el('ul');
    values.append(el('summary','Diagramma qiymatlari'),list);
    for(const item of entries)list.append(el('li',item.label+' · '+format(item.value)));
    section.append(plot,values);
    loadCharts().then(loaded=>{
      if(!canvas.isConnected)return;
      if(!loaded){
        plot.replaceWith(el('p','Diagramma uchun internet kerak. Qiymatlar quyidagi ro‘yxatda.','meta'));
        values.open=true;
        return;
      }
      const colors=getComputedStyle(document.documentElement);
      const ink=colors.getPropertyValue('--ink').trim();
      const line=colors.getPropertyValue('--line').trim();
      charts.push(new window.Chart(canvas,{
        type,
        data:{labels:entries.map(item=>item.label),datasets:[{
          data:entries.map(item=>item.value),borderColor:'#378bba',backgroundColor:'#47aab8',
          borderRadius:5,tension:.25
        }]},
        options:{responsive:true,maintainAspectRatio:false,animation:false,color:ink,plugins:{legend:{display:false},
          tooltip:{callbacks:{label:context=>format(context.parsed.y)}}},
          scales:{x:{ticks:{color:ink},grid:{display:false}},y:{beginAtZero:true,ticks:{color:ink},grid:{color:line}}}}
      }));
    });
    return section;
  }

  function matrix(rows){
    const section=card('Shakl va daraja bo‘yicha o‘rtacha summa');
    const wrapper=el('div',undefined,'stats-table-scroll');
    const table=el('table',undefined,'stats-table');
    const head=el('thead'), body=el('tbody'), header=el('tr');
    const degrees=distinct(window.TSUEApp.data,'degree');
    header.append(el('th','Ta’lim shakli'));
    for(const degree of degrees){
      const th=el('th',degree);
      th.scope='col';
      header.append(th);
    }
    head.append(header);
    const max=Math.max(...rows.map(row=>row.fee),1);
    for(const form of distinct(rows,'form')){
      const tr=el('tr'), th=el('th',form);
      th.scope='row';
      tr.append(th);
      for(const degree of degrees){
        const matches=rows.filter(row=>row.form===form&&row.degree===degree);
        const value=matches.length?average(matches):null;
        const td=el('td',value===null?'—':money(value));
        if(value!==null)td.style.setProperty('--heat',Math.round(9+30*value/max)+'%');
        tr.append(td);
      }
      body.append(tr);
    }
    table.append(head,body);wrapper.append(table);section.append(wrapper);
    return section;
  }

  function rankCard(title,rows,openInCalculator){
    const section=card(title);
    const list=el('ol',undefined,'stats-ranking');
    for(const row of rows){
      const item=el('li');
      const link=el('button','Kalkulyatorda ochish','action secondary');
      link.type='button';
      link.addEventListener('click',()=>openInCalculator({id:row.id}));
      link.setAttribute('aria-label',row.name+' tarifini kalkulyatorda ochish');
      item.append(el('strong',row.name),el('span',descriptor(row),'meta'),el('b',money(row.fee)),link);
      list.append(item);
    }
    section.append(list);
    return section;
  }

  function exportCsv(rows){
    const quote=value=>'"'+String(value).replaceAll('"','""')+'"';
    const lines=[['Yo‘nalish','Kod','Daraja','Shakl','Kurs','Yillik summa (so‘m)'],
      ...rows.map(row=>[row.name,row.code,row.degree,row.form,row.course,row.fee])];
    const blob=new Blob(['\uFEFF',lines.map(line=>line.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
    const href=URL.createObjectURL(blob), link=el('a');
    link.href=href;link.download='tsue-tariflar.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(href),1000);
  }

  function mount(root,{data,openInCalculator}){
    const entries=data.map((row,id)=>({...row,id})).filter(row=>!row.groupId&&Number.isFinite(row.fee));
    const controls=el('div',undefined,'stats-controls'), results=el('div',undefined,'stats-results');
    const status=el('p',undefined,'meta');
    status.setAttribute('role','status');
    const exportButton=el('button','CSV yuklab olish','action secondary');
    exportButton.type='button';
    const filters=[['degree','Ta’lim darajasi'],['form','Ta’lim shakli'],['course','Kurs']].map(([key,label])=>{
      const field=el('label',label), select=el('select');
      const option=el('option','Barchasi');option.value='';select.append(option);
      for(const value of distinct(entries,key)){
        const choice=el('option',key==='course'?value+'-kurs':String(value));
        choice.value=String(value);select.append(choice);
      }
      field.append(select);controls.append(field);
      select.addEventListener('change',render);
      return {key,select};
    });
    const reset=el('button','Filtrlarni tozalash','action secondary');
    reset.type='button';
    reset.addEventListener('click',()=>{
      for(const {select} of filters)select.value='';
      render();
    });
    controls.append(reset,exportButton);
    root.replaceChildren(controls,status,results);
    let filtered=[];
    exportButton.addEventListener('click',()=>exportCsv(filtered));

    function render(){
      filtered=entries.filter(row=>filters.every(({key,select})=>!select.value||String(row[key])===select.value));
      exportButton.disabled=!filtered.length;
      status.textContent=filtered.length?number.format(filtered.length)+' ta tarif · CSV tanlangan tarif qatorlarini yuklaydi':'Bu tanlov bo‘yicha tarif topilmadi. Filtrlarni o‘zgartirib ko‘ring.';
      charts.splice(0).forEach(chart=>chart.destroy());
      results.replaceChildren();
      if(!filtered.length)return;
      const sorted=[...filtered].sort((a,b)=>a.fee-b.fee||collator.compare(a.name,b.name));
      const low=sorted[0],high=sorted.at(-1), middle=Math.floor(sorted.length/2);
      const median=sorted.length%2?sorted[middle].fee:(sorted[middle-1].fee+sorted[middle].fee)/2;
      const metrics=el('div',undefined,'stats-metrics');
      for(const [title,value,detail] of [
        ['Eng katta yillik summa',money(high.fee),high.name+' · '+descriptor(high)],
        ['Eng kichik yillik summa',money(low.fee),low.name+' · '+descriptor(low)],
        ['O‘rtacha yillik summa',money(average(sorted))],['Median summa',money(median)],
        ['Jami tariflar',number.format(sorted.length)],['Yo‘nalishlar soni',number.format(distinct(sorted,'name').length)]
      ]){
        const tile=card(title);
        tile.append(el('strong',value));
        if(detail)tile.append(el('p',detail,'meta'));
        metrics.append(tile);
      }
      const grid=el('div',undefined,'stats-grid');
      grid.append(
        rankCard('Eng qimmat 10 yo‘nalish',ranking([...sorted].reverse()),openInCalculator),
        rankCard('Eng arzon 10 yo‘nalish',ranking(sorted),openInCalculator),
        chart('Ta’lim shakllari bo‘yicha o‘rtacha summa',by(sorted,'form'),money),
        chart('Ta’lim darajalari bo‘yicha o‘rtacha summa',by(sorted,'degree'),money),
        chart('Kurslar bo‘yicha o‘rtacha summa',by(sorted,'course').map(item=>({...item,label:item.label+'-kurs'})),money,'line'),
        chart('Narxlar taqsimoti (so‘m)',histogram(sorted),value=>number.format(value)+' ta'),
        matrix(sorted)
      );
      results.append(metrics,el('p','O‘rtacha va median tarif qatorlaridan hisoblanadi. Reytingda har yo‘nalishning tanlangan tariflar orasidagi eng yuqori yoki eng past summasi olinadi.','meta'),grid);
    }
    const section=root.closest('[data-section-view]');
    const visibility=new MutationObserver(()=>{
      if(!section.hidden)render();
      else charts.splice(0).forEach(chart=>chart.destroy());
    });
    visibility.observe(section,{attributes:true,attributeFilter:['hidden']});
    new MutationObserver(()=>{if(!section.hidden)render();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    if(!section.hidden)render();
  }
  window.addEventListener('tsue:ready',event=>mount(document.getElementById('statsRoot'),event.detail));
})();
