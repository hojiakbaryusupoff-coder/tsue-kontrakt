(() => {
  'use strict';
  const systems=[
    ['Click','https://click.uz','click.png'],
    ['Payme','https://payme.uz','payme.png'],
    ['Zoomrad','https://zoomrad.uz','zoomrad.png'],
    ['Uzum Bank','https://uzumbank.uz','uzum.png'],
    ['Bank kassasi']
  ];

  function read(key,fallback){
    try { return JSON.parse(localStorage.getItem(key))??fallback; }
    catch { return fallback; }
  }
  function write(key,value){
    try { localStorage.setItem(key,JSON.stringify(value)); return true; }
    catch { return false; }
  }
  function download(receipts){
    // Neutralize spreadsheet formulas in editable text before quoting CSV cells.
    const csvCell=value=>{
      const text=String(value);
      const safe=typeof value==='string'&&/^[\s\uFEFF]*[=+@-]/.test(text)?"'"+text:text;
      return '"'+safe.replaceAll('"','""')+'"';
    };
    const rows=[['Sana','Summa (so‘m)','To‘lov tizimi','Chek raqami / izoh'],
      ...receipts.map(item=>[item.date,item.amount,item.system,item.note])];
    const url=URL.createObjectURL(new Blob(['\uFEFF',rows.map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;link.download='tsue-tolovlar.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }

  function renderPaymentApps(root){
    if(!root)return;
    const ua=navigator.userAgent||'';
    const isAndroid=/Android/i.test(ua);
    const isMobile=/Android|iPhone|iPad|iPod/i.test(ua);
    const clickHref='https://my.click.uz/';
    const paymeHref='https://payme.uz/';
    const zoomradHref=isAndroid?'https://play.google.com/store/apps/details?id=uz.aloqabank.zoomrad':'https://zoomrad.uz/';
    const clickSub=isMobile?'Click ilovasi · my.click.uz':'my.click.uz';
    const paymeSub=isMobile?'Payme ilovasi · payme.uz':'payme.uz';
    const zoomradSub=isAndroid?'Zoomrad ilovasi (Google Play)':(isMobile?'Zoomrad ilovasi · zoomrad.uz':'zoomrad.uz');
    const zoomradSvg='<svg viewBox="0 0 36 36" width="28" height="28" aria-hidden="true"><rect width="36" height="36" rx="9" fill="#00A859"/><path d="M10.5 11.5h15l-10.5 13h10.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const arrowSvg='<svg class="payment-app-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
    root.innerHTML=`
      <div class="payment-apps-shell">
        <h3>Tezkor to‘lov ilovalari</h3>
        <div class="payment-apps-grid">
          <a class="bento-card payment-app payment-app-click" href="${clickHref}" target="_blank" rel="noopener noreferrer">
            <span class="payment-app-left">
              <span class="payment-app-badge"><img src="./assets/payments/click.png" alt="Click" loading="lazy"></span>
              <span class="payment-app-text">
                <strong>Click orqali to‘lash</strong>
                <span class="payment-app-sub">${clickSub}</span>
              </span>
            </span>
            ${arrowSvg}
          </a>
          <a class="bento-card payment-app payment-app-payme" href="${paymeHref}" target="_blank" rel="noopener noreferrer">
            <span class="payment-app-left">
              <span class="payment-app-badge"><img src="./assets/payments/payme.png" alt="Payme" loading="lazy"></span>
              <span class="payment-app-text">
                <strong>Payme orqali to‘lash</strong>
                <span class="payment-app-sub">${paymeSub}</span>
              </span>
            </span>
            ${arrowSvg}
          </a>
          <a class="bento-card payment-app payment-app-zoomrad" href="${zoomradHref}" target="_blank" rel="noopener noreferrer">
            <span class="payment-app-left">
              <span class="payment-app-badge">${zoomradSvg}</span>
              <span class="payment-app-text">
                <strong>Zoomrad orqali to‘lash</strong>
                <span class="payment-app-sub">${zoomradSub}</span>
              </span>
            </span>
            ${arrowSvg}
          </a>
        </div>
      </div>
    `;
  }

  async function compressReceiptImage(file){
    const drawToDataUrl=source=>{
      const width=source.width||source.naturalWidth;
      const height=source.height||source.naturalHeight;
      const scale=Math.min(1,1200/Math.max(width,height));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(width*scale));
      canvas.height=Math.max(1,Math.round(height*scale));
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#fff';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(source,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/jpeg',0.72);
    };
    try{
      const bitmap=await createImageBitmap(file);
      try{ return drawToDataUrl(bitmap); }
      finally{ bitmap.close(); }
    }catch{
      const objectUrl=URL.createObjectURL(file);
      try{
        const img=await new Promise((resolve,reject)=>{
          const el=new Image();
          el.onload=()=>resolve(el);
          el.onerror=reject;
          el.src=objectUrl;
        });
        return drawToDataUrl(img);
      }finally{
        URL.revokeObjectURL(objectUrl);
      }
    }
  }

  function mount(app){
    const year=app.rateTable.academicYear;
    const key='tsue-receipts:'+year;
    const lastKey='tsue-last-selection:'+year;
    const myGroupKey='tsue-my-group:'+year;
    const root=document.getElementById('trackerRoot');
    const home=document.getElementById('lastSelection');
    renderPaymentApps(document.getElementById('paymentApps'));

    home.innerHTML=`
      <div class="panel my-group-bar">
        <div class="my-group-quick">
          <button class="action" type="button" data-quick-group hidden></button>
          <button class="action secondary" type="button" data-pin-group hidden></button>
          <span class="meta" data-group-hint></span>
        </div>
        <label class="my-group-picker">
          <span class="visually-hidden">Mening guruhimni tanlash</span>
          <select data-my-group aria-label="Mening guruhim"><option value="">Mening guruhim: tanlang…</option></select>
        </label>
      </div>`;

    const picker=home.querySelector('[data-my-group]');
    const quickBtn=home.querySelector('[data-quick-group]');
    const pinBtn=home.querySelector('[data-pin-group]');
    const groupHint=home.querySelector('[data-group-hint]');

    for(const [id,g] of Object.entries(app.groups).sort((a,b)=>a[1].code.localeCompare(b[1].code,'uz',{numeric:true}))){
      picker.add(new Option(g.code+' · '+g.faculty,id));
    }

    let myGroup=read(myGroupKey,'');
    if(myGroup&&!app.groups[myGroup])myGroup='';
    let last=read(lastKey,null);
    if(!myGroup&&last?.group&&app.groups[last.group]){
      myGroup=last.group;
      write(myGroupKey,myGroup);
    }

    function openGroupInOneClick(groupId){
      const entry=app.groups[groupId];
      if(!entry)return;
      const tariffIds=(entry.profiles||[]).flatMap(p=>p.tariffIds||[]);
      const uniqueId=tariffIds.length===1?tariffIds[0]:null;
      const savedId=last?.group===groupId&&last?.rate
        ? app.data.findIndex(row=>[row.code,row.name,row.course,row.degree,row.form].every((v,i)=>v===last.rate[i]))
        : null;
      const targetId=uniqueId!==null?uniqueId:(savedId>=0?savedId:null);
      app.openInCalculator({id:targetId,group:groupId,details:targetId!==null&&targetId>=0});
      if(targetId===null||targetId<0){
        document.getElementById('results')?.scrollIntoView({block:'nearest',behavior:'smooth'});
      }
    }

    let suppressTrackerEmit = false;
    function notifyTrackerChange() {
      if (!suppressTrackerEmit) {
        window.dispatchEvent(new CustomEvent('tsue:tracker-change'));
      }
    }

    picker.addEventListener('change',()=>{
      if(!picker.value)return;
      myGroup=picker.value;
      write(myGroupKey,myGroup);
      notifyTrackerChange();
      openGroupInOneClick(myGroup);
    });

    quickBtn.addEventListener('click',()=>{
      if(myGroup)openGroupInOneClick(myGroup);
    });

    pinBtn.addEventListener('click',()=>{
      const active=app.getSelected();
      if(!active.groupKey||!app.groups[active.groupKey])return;
      myGroup=active.groupKey;
      write(myGroupKey,myGroup);
      renderMyGroupBar(active);
      notifyTrackerChange();
    });

    function renderMyGroupBar(state){
      picker.value=myGroup||'';
      const savedEntry=myGroup&&app.groups[myGroup];
      if(savedEntry){
        const isCurrent=state.groupKey===myGroup;
        quickBtn.hidden=false;
        quickBtn.textContent=(isCurrent?'✓ Mening guruhim: ':'📌 Mening guruhim: ')+savedEntry.code;
        quickBtn.setAttribute('aria-pressed',String(isCurrent));
        if(!isCurrent&&state.groupKey&&app.groups[state.groupKey]){
          pinBtn.hidden=false;
          pinBtn.textContent=state.group+' ni saqlash';
        }else{
          pinBtn.hidden=true;
        }
        groupHint.textContent=isCurrent?(state.row?state.row.name+' · '+state.row.course+'-kurs':savedEntry.faculty+' fakulteti'):'1 bosishda guruhingiz tarifini oching';
      }else{
        quickBtn.hidden=true;
        if(state.groupKey&&app.groups[state.groupKey]){
          pinBtn.hidden=false;
          pinBtn.textContent='📌 '+state.group+' ni Mening guruhim qilish';
          groupHint.textContent='';
        }else{
          pinBtn.hidden=true;
          groupHint.textContent='Guruhingizni tanlang — keyingi safar 1 bosishda ochiladi.';
        }
      }
    }

    root.innerHTML=`
      <p class="meta">Cheklar va rasmlar faqat shu brauzerda (${year} o‘quv yili uchun) saqlanadi — boshqa foydalanuvchilar ularni ko‘ra olmaydi. Qoldiq kalkulyatordagi joriy tanlovga nisbatan hisoblanadi.</p>
      <div class="tracker-metrics">
        <div class="bento-card">Jami to‘langan <strong data-paid></strong></div>
        <div class="bento-card">Qolgan qarz <strong data-balance></strong></div>
        <div class="bento-card">Bajarildi <strong data-progress></strong></div>
      </div>
      <p class="meta" data-target></p>
      <progress max="100" value="0" aria-label="To‘lov bajarilishi"></progress>
      <form class="feature-fields">
        <label>To‘lov sanasi <input name="date" type="date" required></label>
        <label>Summa (so‘m) <input name="amount" type="number" min="1" max="10000000000" step="1" inputmode="numeric" required></label>
        <label>To‘lov tizimi <select name="system"></select></label>
        <label>Chek raqami / izoh <input name="note" maxlength="180" placeholder="Masalan: #12456"></label>
        <label>Chek rasmi (ixtiyoriy) <input type="file" name="photo" accept="image/*"></label>
        <button class="action" type="submit">Chek qo‘shish</button>
      </form>
      <div class="receipt-preview-box" data-preview hidden>
        <img alt="Tanlangan chek rasmi" data-preview-img>
        <span class="meta">Rasm yuklashga tayyor</span>
        <button class="action secondary" type="button" data-preview-clear>Rasmni olib tashlash</button>
      </div>
      <p class="meta" role="status" data-status></p>
      <ul class="receipt-list"></ul>
      <div class="section-actions">
        <button class="action" type="button" data-transfer>Kalkulyatorga o‘tkazish</button>
        <button class="action secondary" type="button" data-csv>CSV yuklab olish</button>
        <button class="action secondary" type="button" data-clear>Barcha cheklarni o‘chirish</button>
      </div>`;

    const find=selector=>root.querySelector(selector);
    const status=find('[data-status]');
    const form=find('form');
    const previewBox=find('[data-preview]');
    const previewImg=find('[data-preview-img]');
    let pendingPhoto='';

    form.elements.date.value=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tashkent'}).format(new Date());
    for(const [name] of systems)form.elements.system.add(new Option(name,name));
    const stored=read(key,[]);
    let receipts=Array.isArray(stored)?stored.filter(item=>item&&Number.isSafeInteger(item.amount)&&item.amount>0):[];
    let sum=0;
    const display=amount=>new Intl.NumberFormat('uz-UZ').format(amount)+' so‘m';

    form.elements.photo.addEventListener('change',async ()=>{
      const file=form.elements.photo.files[0];
      if(!file){
        pendingPhoto='';
        previewBox.hidden=true;
        previewImg.removeAttribute('src');
        return;
      }
      status.textContent='Rasm tayyorlanmoqda…';
      try{
        pendingPhoto=await compressReceiptImage(file);
        previewImg.src=pendingPhoto;
        previewBox.hidden=false;
        status.textContent='Rasm biriktirildi. Endi «Chek qo‘shish» tugmasini bosing.';
      }catch{
        pendingPhoto='';
        form.elements.photo.value='';
        previewBox.hidden=true;
        status.textContent='Rasmni ochib bo‘lmadi. JPG, PNG yoki WebP rasm tanlang.';
      }
    });

    find('[data-preview-clear]').addEventListener('click',()=>{
      pendingPhoto='';
      form.elements.photo.value='';
      previewBox.hidden=true;
      previewImg.removeAttribute('src');
    });

    function refreshSelection(state){
      if(state.row||state.group){
        last={group:state.groupKey,label:[state.group,state.row?.name,state.row?.course&&state.row.course+'-kurs'].filter(Boolean).join(' · '),
          rate:state.row&&[state.row.code,state.row.name,state.row.course,state.row.degree,state.row.form]};
        write(lastKey,last);
        if(!myGroup&&state.groupKey&&app.groups[state.groupKey]){
          myGroup=state.groupKey;
          write(myGroupKey,myGroup);
          notifyTrackerChange();
        }
      }
      renderMyGroupBar(state);
      renderTotals(state);
    }

    function renderTotals({row,group,total}){
      sum=receipts.reduce((total,item)=>total+item.amount,0);
      const percent=total>0?100*sum/total:null;
      find('[data-paid]').textContent=display(sum);
      find('[data-balance]').textContent=total===null?'—':display(Math.max(0,total-sum));
      find('[data-progress]').textContent=percent===null?'—':new Intl.NumberFormat('uz-UZ',{maximumFractionDigits:1}).format(percent)+'%';
      find('progress').value=Math.min(100,percent??0);
      find('[data-target]').textContent=row?[group,row.name,row.course+'-kurs',display(total)].filter(Boolean).join(' · '):'Qoldiqni ko‘rish uchun kalkulyatorda tarif tanlang.';
      find('[data-transfer]').disabled=!row||!receipts.length||sum>1e10;
      find('[data-csv]').disabled=find('[data-clear]').disabled=!receipts.length;
    }

    function renderReceipts(){
      const list=find('ul');
      list.replaceChildren();
      if(!receipts.length){
        const empty=document.createElement('li');empty.textContent='Hozircha chek kiritilmadi.';list.append(empty);
      }
      for(const receipt of [...receipts].sort((a,b)=>b.date.localeCompare(a.date))){
        const item=document.createElement('li');
        const main=document.createElement('div');
        main.className='receipt-item-main';
        const detail=document.createElement('div');
        const title=document.createElement('strong'), note=document.createElement('p');
        title.textContent=[app.datefmt(receipt.date),receipt.system,display(receipt.amount)].join(' · ');
        note.textContent=receipt.note;
        detail.append(title,note);
        if(receipt.photo){
          const thumb=new Image();
          thumb.src=receipt.photo;
          thumb.alt='Chek rasmi';
          thumb.className='receipt-thumb';
          const preview=document.createElement('details'),label=document.createElement('summary'),img=new Image();
          label.textContent='Chek rasmini kattalashtirish';
          img.alt='To‘lov cheki';
          img.src=receipt.photo;
          preview.className='receipt-photo';
          preview.append(label,img);
          thumb.addEventListener('click',()=>{ preview.open=!preview.open; });
          detail.append(preview);
          main.append(thumb,detail);
        }else{
          main.append(detail);
        }
        const remove=document.createElement('button');
        remove.className='action secondary';remove.type='button';remove.textContent='O‘chirish';
        remove.addEventListener('click',()=>save(receipts.filter(item=>item.id!==receipt.id),'Chek o‘chirildi.'));
        item.append(main,remove);list.append(item);
      }
      renderTotals(app.getSelected());
    }

    function save(items,message){
      if(!write(key,items)){
        status.textContent='Brauzer xotirasi to‘ldi. Eski cheklarni o‘chiring yoki rasmsiz saqlang.';
        return false;
      }
      receipts=items;
      renderReceipts();
      status.textContent=message;
      notifyTrackerChange();
      return true;
    }

    form.addEventListener('submit',async event=>{
      event.preventDefault();
      const {date,amount,system,note}=Object.fromEntries(new FormData(form));
      if(!date||!Number.isSafeInteger(Number(amount))||Number(amount)<1||Number(amount)>1e10||!systems.some(([name])=>name===system))return;
      const receipt={id:crypto.randomUUID(),date,amount:Number(amount),system,note:note.trim()};
      const file=form.elements.photo.files[0];
      const submit=form.querySelector('[type=submit]');
      if(submit.disabled)return;
      if(pendingPhoto){
        receipt.photo=pendingPhoto;
      }else if(file){
        submit.disabled=true;
        try{
          receipt.photo=await compressReceiptImage(file);
        }catch{status.textContent='Rasmni ochib bo‘lmadi. JPG, PNG yoki WebP fayl tanlang.';return;}
        finally{submit.disabled=false;}
      }
      if(save([...receipts,receipt],'Chek saqlandi.')){
        pendingPhoto='';
        previewBox.hidden=true;
        previewImg.removeAttribute('src');
        form.elements.amount.value='';
        form.elements.note.value='';
        form.elements.photo.value='';
      }
    });
    find('[data-transfer]').addEventListener('click',()=>{
      if(app.setPaidAmount(sum))location.hash='paymentDetails';
      else status.textContent='Avval kalkulyatorda tarif tanlang.';
    });
    find('[data-csv]').addEventListener('click',()=>download(receipts));
    find('[data-clear]').addEventListener('click',()=>{
      if(window.confirm('Barcha cheklarni o‘chiraymi?'))save([],'Barcha cheklar o‘chirildi.');
    });
    window.addEventListener('tsue:selection',event=>refreshSelection(event.detail));

    window.TSUETracker = {
      getSyncPayload() {
        const active = app.getSelected();
        const savedGroup = (myGroup && app.groups[myGroup]) ? myGroup : (active.groupKey && app.groups[active.groupKey] ? active.groupKey : '');
        const groupEntry = savedGroup ? app.groups[savedGroup] : null;
        const matchedRow = (active.groupKey === savedGroup && active.row)
          ? active.row
          : (last?.group === savedGroup && Array.isArray(last?.rate)
            ? app.data.find(r => [r.code, r.name, r.course, r.degree, r.form].every((v, i) => v === last.rate[i]))
            : null);

        const myGroupData = savedGroup ? {
          groupKey: String(savedGroup).slice(0, 80),
          groupCode: String(groupEntry?.code || active.group || '').slice(0, 60),
          program: String(matchedRow?.name || '').slice(0, 200),
          tariffCode: String(matchedRow?.code || '').slice(0, 40),
          degree: String(matchedRow?.degree || '').slice(0, 40),
          form: String(matchedRow?.form || '').slice(0, 60),
          ...(Number.isInteger(Number(matchedRow?.course)) && Number(matchedRow.course) >= 1 && Number(matchedRow.course) <= 6
            ? { course: Number(matchedRow.course) }
            : {}),
          ...(Number.isFinite(Number(matchedRow?.fee)) && Number(matchedRow.fee) >= 0
            ? { fee: Math.round(Number(matchedRow.fee)) }
            : {})
        } : null;

        const currentPaid = typeof app.getPaidAmount === 'function' ? app.getPaidAmount() : null;
        const paidAmount = Number.isFinite(Number(currentPaid)) && Number(currentPaid) >= 0
          ? Math.round(Number(currentPaid))
          : sum;

        const cleanReceipts = receipts
          .filter(item => item && typeof item.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(String(item.date || '')) && Number(item.amount) >= 1)
          .slice(0, 50)
          .map(item => ({
            id: String(item.id).slice(0, 64),
            date: String(item.date).slice(0, 10),
            amount: Math.round(Number(item.amount)),
            system: String(item.system || 'Click').slice(0, 40),
            note: String(item.note || '').slice(0, 180)
          }));

        return {
          myGroup: myGroupData,
          paymentTracker: {
            academicYear: String(year).slice(0, 20),
            paidAmount: Math.max(0, Math.min(10000000000, paidAmount)),
            receipts: cleanReceipts
          }
        };
      },
      applySyncPayload(remote) {
        if (!remote || typeof remote !== 'object') return { needPushBack: false };
        suppressTrackerEmit = true;
        let needPushBack = false;
        try {
          // 1. Merge / restore receipts (keeping any local photo thumbnails by receipt id)
          if (remote.paymentTracker && typeof remote.paymentTracker === 'object') {
            const localPhotoById = new Map(receipts.filter(r => r?.photo).map(r => [r.id, r.photo]));
            const remoteReceipts = Array.isArray(remote.paymentTracker.receipts) ? remote.paymentTracker.receipts : [];
            const mergedMap = new Map();
            for (const item of remoteReceipts) {
              if (!item || typeof item.id !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(String(item.date || '')) || Number(item.amount) < 1) continue;
              const photo = localPhotoById.get(item.id);
              mergedMap.set(item.id, {
                id: item.id,
                date: item.date,
                amount: Math.round(Number(item.amount)),
                system: String(item.system || 'Click'),
                note: String(item.note || ''),
                ...(photo ? { photo } : {})
              });
            }
            for (const localItem of receipts) {
              if (localItem?.id && !mergedMap.has(localItem.id)) {
                mergedMap.set(localItem.id, localItem);
                needPushBack = true;
              }
            }
            receipts = Array.from(mergedMap.values()).slice(0, 50);
            write(key, receipts);
            renderReceipts();
          }

          // 2. Restore Mening guruhim + active tariff
          const mg = remote.myGroup;
          if (mg && mg.groupKey && app.groups[mg.groupKey]) {
            myGroup = mg.groupKey;
            write(myGroupKey, myGroup);
            const matchedIdx = app.data.findIndex(r =>
              (!mg.tariffCode || r.code === mg.tariffCode) &&
              (!mg.program || r.name === mg.program) &&
              (!mg.course || Number(r.course) === Number(mg.course)) &&
              (!mg.degree || r.degree === mg.degree) &&
              (!mg.form || r.form === mg.form)
            );
            const entry = app.groups[myGroup];
            const profileIds = (entry?.profiles || []).flatMap(p => p.tariffIds || []);
            const fallbackId = profileIds.length === 1 ? profileIds[0] : (matchedIdx >= 0 ? matchedIdx : null);
            const active = app.getSelected();
            if (!active.row && !active.group) {
              app.openInCalculator({ id: matchedIdx >= 0 ? matchedIdx : fallbackId, group: myGroup, details: false });
            } else {
              renderMyGroupBar(active);
            }
          } else if (myGroup && app.groups[myGroup]) {
            needPushBack = true;
          }

          // 3. Restore paidAmount if present
          const remotePaid = Number(remote.paymentTracker?.paidAmount);
          if (Number.isFinite(remotePaid) && remotePaid > 0) {
            const currentPaid = typeof app.getPaidAmount === 'function' ? app.getPaidAmount() : 0;
            if (!currentPaid) {
              app.setPaidAmount(Math.round(remotePaid));
            }
          }
        } finally {
          suppressTrackerEmit = false;
        }
        return { needPushBack };
      }
    };

    renderReceipts();
    refreshSelection(app.getSelected());
  }
  window.addEventListener('tsue:ready',event=>mount(event.detail));
})();
