(() => {
  'use strict';
  const uzMoney=new Intl.NumberFormat('uz-UZ');
  const money=value=>uzMoney.format(Math.round(value))+' so‘m';

  function tariffPicker(root,app,eligible,change){
    const select=root.querySelector('select[data-tariff]');
    const rates=app.data.map((row,id)=>({row,id})).filter(({row})=>eligible(row));
    rates.sort((a,b)=>a.row.name.localeCompare(b.row.name,'uz')||a.row.course-b.row.course||a.id-b.id);
    for(const {row,id} of rates){
      select.add(new Option([row.name,row.degree,row.form,row.course+'-kurs',money(row.fee)].join(' · '),id));
    }
    const initial=app.getSelected().id;
    if(rates.some(({id})=>id===initial))select.value=String(initial);
    const get=()=>select.value===''?null:{row:app.data[Number(select.value)],id:Number(select.value)};
    select.addEventListener('change',()=>change(get()));
    return get;
  }

  function academicFilters(root,app,firstYear,onSelect){
    const records=window.TSUEGroupCatalogue(app.data,app.groups);
    const mapped=new Set(records.map(record=>record.id));
    app.data.forEach((row,id)=>{
      if(!mapped.has(id))records.push({...row,id,faculty:'Fakulteti ko‘rsatilmagan'});
    });
    const columns=[['degree','Ta’lim turi'],['faculty','Fakultet'],['form','Ta’lim shakli'],
      ['course','Kurs'],['name','Yo‘nalish'],['id','Tarif varianti']];
    const filters=root.querySelector('[data-filters]');
    const eligible=firstYear?records.filter(row=>row.course===1&&row.degree==="Bakalavriat"):records;
    const selects=columns.map(([key,title],index)=>{
      const label=document.createElement('label'), select=document.createElement('select');
      label.append(title,select);filters.append(label);
      select.addEventListener('change',()=>refresh(index+1));
      return select;
    });
    function refresh(start){
      let candidates=eligible;
      columns.forEach(([key],index)=>{
        const select=selects[index];
        const options=new Map();
        for(const row of candidates){
          const value=String(row[key]);
          const label=key==='id'?(row.id===null?'Tarif kiritilmagan':row.code+' · '+money(row.fee)):key==='course'?value+'-kurs':value;
          options.set(value,label);
        }
        if(firstYear&&key==='course'){
          select.replaceChildren(new Option('1-kurs','1'));
          select.disabled=true;
        }else if(index>=start){
          select.replaceChildren(new Option('Tanlang',''));
          for(const [value,label] of [...options].sort((a,b)=>a[1].localeCompare(b[1],'uz',{numeric:true}))){
            select.add(new Option(label,value));
          }
          select.disabled=!options.size;
          if(options.size===1)select.selectedIndex=1;
        }
        if(key==='id')select.parentElement.hidden=options.size<2;
        candidates=candidates.filter(row=>String(row[key])===select.value);
      });
      const record=candidates[0];
      onSelect(record?.id!=null?{id:record.id,row:app.data[record.id]}:null);
      if(record&&record.id===null)root.querySelector('.feature-output').textContent='Bu tanlov uchun bazaviy tarif hali kiritilmagan.';
    }
    refresh(0);
  }

  function superContract(root,app){
    root.innerHTML=`
      <p class="meta">Yo‘nalishni tanlang va shartnomada ko‘rsatilgan barobarni kiriting. Tugmalar hisoblash ssenariylarini ko‘rsatadi. Rasmiy barobarni TDIU e’lonidan tekshiring.</p>
      <div class="feature-fields" data-filters></div><div class="feature-fields">
        <label>Barobar <input type="number" min="1" max="100" step="any" value="1" inputmode="decimal"></label></div>
      <fieldset><legend>4,05 ballgacha · ssenariylar</legend><div class="section-actions" data-low></div></fieldset>
      <fieldset><legend>4,05 balldan ortiq · ssenariylar</legend><div class="section-actions" data-high></div></fieldset>
      <p class="feature-output" aria-live="polite"></p>
      <p class="meta"><a href="https://gov.uz/oz/advice/65/document/4191">Super-kontrakt bo‘yicha rasmiy ma’lumot</a></p>`;
    const input=root.querySelector('input');
    const output=root.querySelector('.feature-output');
    let selected=null;
    function render(){
      output.textContent=selected&&input.value&&input.validity.valid?'Taxminiy jami · '+money(selected.row.fee*Number(input.value)):'Hisoblash uchun yo‘nalish va barobarni kiriting.';
      for(const button of root.querySelectorAll('[data-factor]')){
        button.setAttribute('aria-pressed',String(Boolean(input.value)&&Number(input.value)===Number(button.dataset.factor)));
      }
    }
    for(const [key,factors] of [['low',[1,1.5,2,2.5]],['high',[3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25]]]){
      for(const factor of factors){
        const button=document.createElement('button');
        button.type='button';button.className='action secondary';button.dataset.factor=factor;
        button.textContent=factor.toFixed(1).replace('.',',')+'×';
        button.addEventListener('click',()=>{input.value=String(factor);render();});
        root.querySelector('[data-'+key+']').append(button);
      }
    }
    input.addEventListener('input',render);
    academicFilters(root,app,true,value=>{selected=value;render();});
  }

  function retake(root,app){
    root.innerHTML=`
      <p class="meta">Bir kredit narxi stipendiyasiz yillik kontraktni yillik kreditlar soniga bo‘lish orqali hisoblanadi.</p>
      <div class="feature-fields" data-filters></div><div class="feature-fields">
        <label>Yillik kreditlar <input type="number" min="1" max="180" step="1" value="60"></label>
        <label>Har bir fan krediti <input type="number" min="0.5" max="180" step="0.5" value="6"></label>
        <label>Qarzdor fanlar soni <input type="number" min="1" max="100" step="1" value="1"></label>
      </div>
      <p class="feature-output" aria-live="polite"></p>
      <button type="button" class="action secondary">Asosiy kalkulyatorda ochish</button>
      <p class="meta"><a href="https://lex.uz/docs/-5193564">Vazirlar Mahkamasining 824-son qarori</a></p>`;
    const fields=[...root.querySelectorAll('input')];
    const output=root.querySelector('.feature-output');
    const button=root.querySelector('button');
    let rate=null;
    function render(){

      button.disabled=!rate;
      if(!rate||fields.some(input=>!input.value||!input.validity.valid)){
        output.textContent='Tarif va kredit sonlarini kiriting.';
        return;
      }
      const [annual,credits,subjects]=fields.map(input=>Number(input.value));
      const unit=rate.row.fee/annual;
      output.textContent='1 kredit · '+money(unit)+' | Qayta o‘qish jami · '+money(unit*credits*subjects);
    }
    fields.forEach(input=>input.addEventListener('input',render));
    button.addEventListener('click',()=>app.openInCalculator({id:rate.id}));
    academicFilters(root,app,false,value=>{rate=value;render();});
  }

  function loan(root,app){
    root.innerHTML=`
      <p class="meta">Bir xil yillik summa asosida hisoblanadi. Annuitet qarz qaytarish bosqichini taxmin qiladi. O‘qish davridagi foiz va aniq jadval bank shartlariga bog‘liq.</p>
      <div class="feature-fields">
        <label>Kunduzgi yo‘nalish <select data-tariff></select></label>
        <label>Kredit rejimi <select data-mode><option value="standard">Standart</option><option value="zero">Xotin-qizlar uchun · 0%</option></select></label>
        <label>Yillik stavka (%) <input data-rate type="number" min="0" max="100" step="any" value="14"></label>
        <label>O‘qish yillari <input data-years type="number" min="1" max="10" value="4"></label>
        <label>Qaytarish oylari <input data-months type="number" min="1" max="360" value="84"></label>
      </div>
      <p class="feature-output" aria-live="polite"></p>
      <p class="meta">Rasmiy tartibda asosiy qarzni qaytarish o‘qish tugaganidan keyingi yettinchi oydan boshlanadi. <a href="https://gov.uz/oz/edu/news/view/214742">Ta’lim krediti tartibi</a> · <a href="https://cbu.uz/">Markaziy bank stavkasi</a></p>
      <h3>Ta’lim kreditiga qanday ariza beriladi?</h3>
      <ol><li>my.gov.uz portaliga OneID orqali kiring.</li><li>Ta’lim krediti xizmatini oching, so‘ralgan ma’lumotlarni to‘ldiring va arizani yuboring.</li><li>Ariza holatini shaxsiy kabinetingizdan kuzating. Bank so‘ragan hujjatlarni taqdim eting.</li></ol>
      <a class="action secondary" href="https://my.gov.uz/uz/service/677" target="_blank" rel="noopener noreferrer">my.gov.uz orqali ariza berish</a>`;
    const mode=root.querySelector('[data-mode]'),rate=root.querySelector('[data-rate]');
    const years=root.querySelector('[data-years]'),months=root.querySelector('[data-months]');
    const output=root.querySelector('.feature-output');
    const get=tariffPicker(root,app,row=>row.form==='Kunduzgi',render);
    function render(){
      rate.disabled=mode.value==='zero';
      const selection=get();
      if(!selection||[years,months,...(rate.disabled?[]:[rate])].some(input=>!input.value||!input.validity.valid)){
        output.textContent='Tarifni tanlang va kredit shartlarini kiriting.';
        return;
      }
      const principal=selection.row.fee*Number(years.value);
      const monthlyRate=rate.disabled?0:Number(rate.value)/1200;
      const term=Number(months.value);
      const payment=monthlyRate?principal*monthlyRate/(-Math.expm1(-term*Math.log1p(monthlyRate))):principal/term;
      output.textContent='Oyiga taxminan '+money(payment)+' · Asosiy qarz '+money(principal);
    }
    [rate,years,months].forEach(input=>input.addEventListener('input',render));
    mode.addEventListener('change',render);
    render();
  }

  function tax(root){
    root.innerHTML=`
      <p>Soliq kodeksining 378-moddasi 16-bandiga ko‘ra, kontrakt uchun yo‘naltirilgan soliqqa tortilgan daromad bo‘yicha avval ushlangan daromad solig‘ini qaytarish mumkin. Kontrakt summasi o‘z holicha qoladi.</p>
      <h3>Kim ariza bera oladi?</h3>
      <ul><li>O‘z kontraktini to‘lagan talaba.</li><li>Farzandining kontraktini to‘lagan ota yoki ona.</li><li>26 yoshga to‘lmagan turmush o‘rtog‘ining kontraktini to‘lagan shaxs.</li></ul>
      <h3>Bitta PDF uchun hujjatlar</h3>
      <ul><li>To‘lov-kontrakt shartnomasi.</li><li>Arizaga tegishli to‘lov cheklari yoki bank to‘lov hujjatlari.</li></ul>
      <h3>Ariza yuborish</h3>
      <ol>
        <li>Soliq ilovasi yoki <a href="https://my3.soliq.uz/">my3.soliq.uz</a> dagi shaxsiy kabinetingizga kiring.</li>
        <li>Soliq imtiyozini qaytarish xizmatidan tegishli yil uchun deklaratsiyani to‘ldiring va bitta PDFni ilova qiling.</li>
        <li>Deklaratsiya ko‘rib chiqilgach, ortiqcha to‘langan soliqni qaytarish uchun ariza yuboring.</li>
      </ol>
      <p class="meta"><a href="https://gov.uz/oz/soliq/news/view/124167">Soliq qo‘mitasi yo‘riqnomasi</a> · <a href="https://gov.uz/oz/tertu/news/view/46704">378-modda bo‘yicha izoh</a></p>`;
  }

  window.addEventListener('tsue:ready',event=>{
    for(const [id,render] of [['superRoot',superContract],['retakeRoot',retake],['loanRoot',loan],['taxRoot',tax]]){
      render(document.getElementById(id),event.detail);
    }
  });
})();
