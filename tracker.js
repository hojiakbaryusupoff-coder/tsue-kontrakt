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
    root.innerHTML='<h3>Tezkor to‘lov ilovalari</h3><div class="payment-apps-grid"></div>';
    for(const [name,href,asset] of systems){
      if(!href)continue;
      const link=document.createElement('a');
      const image=document.createElement('img');
      image.src='./assets/payments/'+asset;
      image.alt='';
      image.loading='lazy';
      link.href=href;
      link.target='_blank';
      link.rel='noopener noreferrer';
      link.className='bento-card payment-app';
      link.append(image,name);
      root.lastElementChild.append(link);
    }
  }

  function mount(app){
    const year=app.rateTable.academicYear;
    const key='tsue-receipts:'+year;
    const lastKey='tsue-last-selection:'+year;
    const root=document.getElementById('trackerRoot');
    const home=document.getElementById('lastSelection');
    renderPaymentApps(document.getElementById('paymentApps'));
    home.innerHTML='<div class="panel"><label>Mening guruhim<select data-my-group><option value="">Guruhni tanlang</option></select></label><p class="meta"></p><button class="action secondary" type="button" hidden>Oxirgi tanlovni ochish</button></div>';
    const picker=home.querySelector('select');
    for(const [id,g] of Object.entries(app.groups).sort((a,b)=>a[1].code.localeCompare(b[1].code,'uz',{numeric:true}))){
      picker.add(new Option(g.code+' · '+g.faculty,id));
    }
    picker.addEventListener('change',()=>{if(picker.value)app.openInCalculator({group:picker.value});});
    root.innerHTML=`
      <p class="meta">Cheklar shu brauzerda, ${year} o‘quv yili uchun saqlanadi. Qoldiq kalkulyatordagi joriy tanlovga nisbatan hisoblanadi.</p>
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
        <label>Chek raqami / izoh <input name="note" maxlength="180"></label>
        <label>Chek rasmi (ixtiyoriy)<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label><p class="meta">Cheklar shu brauzer profilida saqlanadi. Umumiy profilda boshqalar ham ularni ochishi mumkin.</p><button class="action" type="submit">Chek qo‘shish</button>
      </form>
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
    form.elements.date.value=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tashkent'}).format(new Date());
    for(const [name] of systems)form.elements.system.add(new Option(name,name));
    const stored=read(key,[]);
    let receipts=Array.isArray(stored)?stored.filter(item=>item&&Number.isSafeInteger(item.amount)&&item.amount>0):[];
    let sum=0;
    let last=read(lastKey,null);
    const display=amount=>new Intl.NumberFormat('uz-UZ').format(amount)+' so‘m';

    function refreshSelection(state){
      picker.value=state.groupKey||'';
      if(state.row||state.group){
        last={group:state.groupKey,label:[state.group,state.row?.name,state.row?.course&&state.row.course+'-kurs'].filter(Boolean).join(' · '),
          rate:state.row&&[state.row.code,state.row.name,state.row.course,state.row.degree,state.row.form]};
        write(lastKey,last);
      }
      home.querySelector('p').textContent=last?.label||'Guruh yoki tarifni tanlasangiz, bu yerda chiqadi.';
      home.querySelector('button').hidden=!last?.label;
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
        const item=document.createElement('li'), detail=document.createElement('div');
        const title=document.createElement('strong'), note=document.createElement('p');
        title.textContent=[app.datefmt(receipt.date),receipt.system,display(receipt.amount)].join(' · ');
        note.textContent=receipt.note;
        detail.append(title,note);
        if(receipt.photo){
          const preview=document.createElement('details'),label=document.createElement('summary'),img=new Image();
          label.textContent='Chek rasmini ochish';img.alt='To‘lov cheki';img.src=receipt.photo;
          preview.className='receipt-photo';preview.append(label,img);detail.append(preview);
        }
        const remove=document.createElement('button');
        remove.className='action secondary';remove.type='button';remove.textContent='O‘chirish';
        remove.addEventListener('click',()=>save(receipts.filter(item=>item.id!==receipt.id),'Chek o‘chirildi.'));
        item.append(detail,remove);list.append(item);
      }
      renderTotals(app.getSelected());
    }

    function save(items,message){
      if(!write(key,items)){
        status.textContent='Brauzerga saqlab bo‘lmadi.';
        return false;
      }
      receipts=items;
      renderReceipts();
      status.textContent=message;
      return true;
    }

    home.querySelector('button').addEventListener('click',()=>{
      const id=last.rate?app.data.findIndex(row=>[row.code,row.name,row.course,row.degree,row.form].every((value,index)=>value===last.rate[index])):null;
      app.openInCalculator({id,group:last.group});
      document.getElementById(id>=0&&id!==null?'paymentDetails':'group').scrollIntoView({block:'start'});
    });
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      const {date,amount,system,note}=Object.fromEntries(new FormData(form));
      if(!date||!Number.isSafeInteger(Number(amount))||Number(amount)<1||Number(amount)>1e10||!systems.some(([name])=>name===system))return;
      const receipt={id:crypto.randomUUID(),date,amount:Number(amount),system,note:note.trim()};
      const file=form.elements.photo.files[0];
      const submit=form.querySelector('[type=submit]');
      if(submit.disabled)return;
      if(file){
        submit.disabled=true;
        try{
          const bitmap=await createImageBitmap(file);
          const scale=Math.min(1,1800/Math.max(bitmap.width,bitmap.height));
          const canvas=document.createElement('canvas');
          canvas.width=Math.max(1,Math.round(bitmap.width*scale));
          canvas.height=Math.max(1,Math.round(bitmap.height*scale));
          const ctx=canvas.getContext('2d');
          ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
          ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
          receipt.photo=canvas.toDataURL('image/jpeg',0.85);
        }catch{status.textContent='Rasmni ochib bo‘lmadi. JPG, PNG yoki WebP fayl tanlang.';return;}
        finally{submit.disabled=false;}
      }
      if(save([...receipts,receipt],'Chek saqlandi.')){
        form.elements.amount.value='';
        form.elements.note.value='';form.elements.photo.value='';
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
    renderReceipts();
    refreshSelection(app.getSelected());
  }
  window.addEventListener('tsue:ready',event=>mount(event.detail));
})();
