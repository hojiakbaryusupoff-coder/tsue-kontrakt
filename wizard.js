(() => {
  'use strict';

  const steps=[
    ['degree','Ta’lim turi'],['faculty','Fakultet'],['form','Ta’lim shakli'],['name','Yo‘nalish'],
    ['course','Kurs'],['group','Guruh'],['tariff','Tarif varianti']
  ];
  const collator=new Intl.Collator('uz',{numeric:true});

  function catalogue(rows, groups){
    const records=[];
    for(const [group,entry] of Object.entries(groups)){
      for(const profile of entry.profiles||[]){
        const membership={faculty:entry.faculty,group,groupLabel:entry.code};
        if(!profile.tariffIds.length){
          records.push({...membership,degree:profile.degree,form:profile.form,name:profile.major,course:profile.course,id:null,tariff:null});
        }
        for(const id of profile.tariffIds)records.push({...rows[id],...membership,id,tariff:id});
      }
    }
    return records;
  }

  function mount(root,{data,groups,openInCalculator,computeSchedule,datefmt}){
    const records=catalogue(data,groups);
    const money=amount=>new Intl.NumberFormat('uz-UZ').format(amount)+' so‘m';
    const selections=[];

    const el=(tag, text, className)=>{
      const node=document.createElement(tag);
      if(text!==undefined)node.textContent=text;
      if(className)node.className=className;
      return node;
    };
    function optionName(key,value,row){
      if(key==='faculty')return value||'Fakulteti ko‘rsatilmagan';
      if(key==='group')return row.groupLabel||'Guruh bog‘lanishi yo‘q';
      if(key==='course')return value+'-kurs';
      if(key==='tariff'&&row.id===null)return 'Tarif kiritilmagan';
      if(key==='tariff')return row.code+' · '+money(row.fee);
      return String(value);
    }
    function optionsFor(key,candidates){
      const options=new Map();
      for(const row of candidates){
        const value=row[key];
        if(!options.has(value))options.set(value,{value,label:optionName(key,value,row),count:0});
        options.get(value).count++;
      }
      return [...options.values()].sort((a,b)=>collator.compare(a.label,b.label));
    }

    function action(label,handler,className='action secondary'){
      const button=el('button',label,className);
      button.type='button';
      button.addEventListener('click',handler);
      return button;
    }
    function restart(){selections.length=0;render();}
    function result(container,row){
      const card=el('div',undefined,'bento-card wizard-result');
      card.append(el('h3',row.name),el('p',[row.degree,row.form,row.faculty,row.course+'-kurs',row.groupLabel].filter(Boolean).join(' · ')));
      if(row.id===null){
        card.append(el('p','Bu tanlov uchun bazaviy tarif hali kiritilmagan.'),action('Boshqa tanlov',restart));
        container.append(card);
        return;
      }
      card.append(el('p',row.groupId?'Guruh bo‘yicha billing reja summasi':'Yillik bazaviy kontrakt'),el('strong',money(row.fee),'wizard-total'));
      const schedule=el('ol',undefined,'timeline');
      for(const installment of computeSchedule(row.fee)){
        const item=el('li');
        const date=el('time',datefmt(installment.due));
        date.dateTime=installment.due;
        item.append(date,el('strong',money(installment.amount)),el('span',`Jami ${installment.percent}% · ${money(installment.total)}`,'meta'));
        schedule.append(item);
      }
      const actions=el('div',undefined,'actions section-actions');
      const link=action('Kalkulyatorda ochish',()=>openInCalculator({id:row.id,group:row.group}),'action');
      actions.append(link,action('Boshqa tanlov',restart));
      card.append(el('h4','To‘lov grafigi'),schedule,el('p','Shartnomangizdagi muddatlar ustuvor.','meta'),actions);
      container.append(card);
    }

    // Recompute candidates from the recorded path. A forced step stays open when revisited.
    function render(forcedStep=-1,moveFocus=true){
      let candidates=records;
      let index=0;
      for(;index<steps.length;index++){
        const [key]=steps[index];
        if(selections[index]){
          candidates=candidates.filter(row=>row[key]===selections[index].value);
          continue;
        }
        const options=optionsFor(key,candidates);
        if(index<4||options.length!==1||index===forcedStep)break;
        const option=options[0];
        selections[index]={...option,auto:true,skipped:(key==='group'||key==='faculty')&&!option.value||key==='tariff'};
      }
      const fragment=document.createDocumentFragment();
      const crumbs=el('nav',undefined,'wizard-crumbs');
      crumbs.setAttribute('aria-label','Tanlov yo‘li');
      selections.forEach((item,step)=>{
        if(item.skipped)return;
        if(crumbs.childElementCount)crumbs.append(el('span','›','wizard-divider'));
        crumbs.append(item.auto?el('span',item.label):action(item.label,()=>{selections.length=step;render(step);},'wizard-crumb'));
      });
      if(crumbs.childElementCount)fragment.append(crumbs);
      const heading=el('h3',!candidates.length?'Mos tarif topilmadi':index<steps.length?steps[index][1]:'Natija');
      heading.tabIndex=-1;
      fragment.append(heading);
      if(!candidates.length){
        fragment.append(el('p','Oldingi bosqichga qayting yoki yangi tanlovni boshlang.'),action('Boshqa tanlov',restart));
      }else if(index===steps.length){
        result(fragment,candidates[0]);
      }else{
        const [key]=steps[index];
        const choices=el('div',undefined,'wizard-choices');
        for(const option of optionsFor(key,candidates)){
          const button=action(option.label,()=>{selections[index]=option;render();},'action secondary');
          const count=el('span',String(option.count),'wizard-count');
          count.setAttribute('aria-label',option.count+' ta mos variant');
          button.append(count);
          choices.append(button);
        }
        if(key==='faculty'&&candidates.some(row=>!row.faculty)){
          fragment.append(el('p','Ayrim tariflar uchun fakultet bog‘lanishi berilmagan. Ular «Fakulteti ko‘rsatilmagan» bandida.','meta'));
        }
        fragment.append(choices);
      }
      root.replaceChildren(fragment);
      if(moveFocus)heading.focus({preventScroll:true});
    }
    render(-1,false);
  }

  window.TSUEGroupCatalogue=catalogue;
  window.addEventListener('tsue:ready',event=>mount(document.getElementById('wizardRoot'),event.detail));
})();
