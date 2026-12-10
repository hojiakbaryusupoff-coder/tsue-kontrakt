(() => {
  'use strict';
  const uzMoney=new Intl.NumberFormat('uz-UZ');
  const money=value=>uzMoney.format(Math.round(value))+' so‘m';

  function academicFilters(root,app,config,onSelect){
    const opts=typeof config==='boolean'?{firstYear:config}:(config||{});
    const firstYear=Boolean(opts.firstYear);
    const records=window.TSUEGroupCatalogue(app.data,app.groups);
    const mapped=new Set(records.map(record=>record.id));
    app.data.forEach((row,id)=>{
      if(!mapped.has(id))records.push({...row,id,faculty:'Fakulteti ko‘rsatilmagan'});
    });
    const columns=[['degree','Ta’lim turi'],['faculty','Fakultet'],['form','Ta’lim shakli'],
      ['course','Kurs'],['name','Yo‘nalish'],['id','Tarif varianti']];
    const filters=root.querySelector('[data-filters]');
    const eligible=records.filter(row=>
      (!firstYear||(row.course===1&&row.degree==='Bakalavriat'))&&
      (!opts.filter||opts.filter(row))
    );
    const quick=document.createElement('select');
    const quickLabel=document.createElement('label');
    quickLabel.append('Guruh bo‘yicha hisoblash',quick);
    const byGroup=eligible.filter(row=>row.groupId);
    if(byGroup.length){
      filters.append(quickLabel);
      quick.add(new Option('Guruhni tanlang',''));
      for(const row of byGroup.sort((a,b)=>a.code.localeCompare(b.code,'uz',{numeric:true}))){
        quick.add(new Option([row.code,row.faculty,row.course+'-kurs',money(row.fee)].join(' · '),row.id));
      }
    }
    quick.addEventListener('change',()=>{
      if(!quick.value){refresh(0);return;}
      const record=byGroup.find(row=>String(row.id)===quick.value);
      for(const select of selects)select.parentElement.hidden=true;
      onSelect({id:record.id,row:app.data[record.id]});
    });
    const selects=columns.map(([key,title],index)=>{
      const label=document.createElement('label'), select=document.createElement('select');
      label.append(title,select);filters.append(label);
      select.addEventListener('change',()=>refresh(index+1));
      return select;
    });
    function refresh(start){
      for(const select of selects)select.parentElement.hidden=false;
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
        }else if(opts.lockedForm&&key==='form'){
          select.replaceChildren(new Option(opts.lockedForm,opts.lockedForm));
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
    const banks=[
      {name:'Agrobank',badge:'0% / 14%',desc:'Xotin-qizlar uchun 0%, standart kredit 14%. Muddat: o‘qish + 7 yil.',href:'https://agrobank.uz/'},
      {name:'SQB (Sanoatqurilishbank)',badge:'Imtiyozli',desc:'Kunduzgi ta’lim talabalari uchun 7 yilgacha, 7-oydan qaytarish.',href:'https://sqb.uz/'},
      {name:'Asakabank',badge:'0% / 14%',desc:'Davlat dasturi asosida barcha OTMlarning kunduzgi yo‘nalishlari uchun.',href:'https://asakabank.uz/'},
      {name:'Xalq banki',badge:'Respublika bo‘ylab',desc:'Barcha hududiy filiallarda rasmiylashtirish va qulay grafik.',href:'https://xb.uz/'},
      {name:'Ipoteka-bank',badge:'100% kontrakt',desc:'Kontrakt summasini to‘liq qoplash va qulay oylik to‘lovlar.',href:'https://www.ipotekabank.uz/'},
      {name:'O‘zmilliybank (NBU)',badge:'0% / MB stavka',desc:'O‘qish davri + 6 oy imtiyozli davr, 84 oygacha qaytarish muddati.',href:'https://nbu.uz/'},
      {name:'Hamkorbank',badge:'Tezkor ariza',desc:'Talabalar va ota-onalar uchun tezkor ko‘rib chiqish shartlari.',href:'https://hamkorbank.uz/'},
      {name:'Turonbank',badge:'Imtiyozli',desc:'Bakalavriat va magistratura kunduzgi talabalari uchun ta’lim krediti.',href:'https://turonbank.uz/'}
    ];
    root.innerHTML=`
      <p class="meta">Bir xil yillik summa asosida hisoblanadi. Annuitet qarz qaytarish bosqichini taxmin qiladi. O‘qish davridagi foiz va aniq jadval bank shartlariga bog‘liq.</p>
      <div class="feature-fields" data-filters></div>
      <div class="feature-fields">
        <label>Kredit rejimi <select data-mode><option value="standard">Standart</option><option value="zero">Xotin-qizlar uchun · 0%</option></select></label>
        <label>Yillik stavka (%) <input data-rate type="number" min="0" max="100" step="any" value="14"></label>
        <label>O‘qish yillari <input data-years type="number" min="1" max="10" value="4"></label>
        <label>Qaytarish oylari <input data-months type="number" min="1" max="360" value="84"></label>
      </div>
      <p class="feature-output" aria-live="polite"></p>
      <p class="meta">Rasmiy tartibda asosiy qarzni qaytarish o‘qish tugaganidan keyingi yettinchi oydan boshlanadi. <a href="https://gov.uz/oz/edu/news/view/214742" target="_blank" rel="noopener noreferrer">Ta’lim krediti tartibi</a> · <a href="https://cbu.uz/" target="_blank" rel="noopener noreferrer">Markaziy bank stavkasi</a></p>
      <div class="loan-guide">
        <div class="bento-card loan-steps-card">
          <h3>Ta’lim kreditini olish bo‘yicha qisqa yo‘riqnoma</h3>
          <ol>
            <li><strong>Kimlar olishi mumkin:</strong> Kunduzgi ta’limda kontrakt asosida o‘qiydigan barcha kurs talabalari.</li>
            <li><strong>Shartlari:</strong> Standart stavka — Markaziy bank asosiy stavkasi (14%); xotin-qizlar uchun — <strong>0% foizsiz</strong>. Qaytarish o‘qish tugagach 7-oydan boshlanib 7 yilga bo‘linadi.</li>
            <li><strong>Kerakli hujjatlar:</strong> ID karta/pasport, to‘lov-kontrakt shartnomasi, birgalikda qarz oluvchi (ota-ona/kafil) daromad ma’lumotnomasi (ijtimoiy reestrdagi oilalarga kafil shart emas).</li>
            <li><strong>Ariza yuborish:</strong> OneID orqali <code>my.gov.uz</code> ga kiring, bankni tanlang va shartnoma imzolang — mablag‘ to‘g‘ridan-to‘g‘ri TDIU hisobiga o‘tkaziladi.</li>
          </ol>
          <div class="section-actions">
            <a class="action" href="https://my.gov.uz/uz/service/677" target="_blank" rel="noopener noreferrer">my.gov.uz orqali ariza berish</a>
          </div>
        </div>
        <div>
          <h3>Eng ommabop banklardagi ta’lim kreditlari</h3>
          <div class="bank-ads-grid">
            ${banks.map(bank=>`
              <article class="bento-card bank-ad-card">
                <div class="bank-ad-head">
                  <strong>${bank.name}</strong>
                  <span class="bank-ad-badge">${bank.badge}</span>
                </div>
                <p>${bank.desc}</p>
                <a class="action secondary" href="${bank.href}" target="_blank" rel="noopener noreferrer">Batafsil / Ariza</a>
              </article>
            `).join('')}
          </div>
          <p class="meta">Eslatma: foiz stavkalari va bank shartlari o‘zgarishi mumkin, yakuniy shartlarni tanlangan bank sahifasidan tekshiring.</p>
        </div>
      </div>`;
    const mode=root.querySelector('[data-mode]'),rate=root.querySelector('[data-rate]');
    const years=root.querySelector('[data-years]'),months=root.querySelector('[data-months]');
    const output=root.querySelector('.feature-output');
    let selection=null;
    function render(){
      rate.disabled=mode.value==='zero';
      if(!selection||[years,months,...(rate.disabled?[]:[rate])].some(input=>!input.value||!input.validity.valid)){
        output.textContent='Ta’lim turi, fakultet, kurs va yo‘nalishni tanlang.';
        return;
      }
      const principal=selection.row.fee*Number(years.value);
      const monthlyRate=rate.disabled?0:Number(rate.value)/1200;
      const term=Number(months.value);
      const payment=monthlyRate?principal*monthlyRate/(-Math.expm1(-term*Math.log1p(monthlyRate))):principal/term;
      output.textContent='1 yillik kontrakt '+money(selection.row.fee)+' · Oyiga taxminan '+money(payment)+' · Jami asosiy qarz '+money(principal);
    }
    [rate,years,months].forEach(input=>input.addEventListener('input',render));
    mode.addEventListener('change',render);
    academicFilters(root,app,{filter:row=>row.form==='Kunduzgi',lockedForm:'Kunduzgi'},value=>{selection=value;render();});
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
