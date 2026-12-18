export function normalizeJob(job, states) {
    const clean = value => String(value ?? '').normalize('NFC').trim().replace(/\s+/g,' ');
    const field = value => /^(?:unknown|n\/a|not specified|未提供|未知|無資料)$|^(?:城市|類別|州|薪資|工作型態|職稱|公司)\s*[:：]/i.test(clean(value)) ? '' : clean(value);
    const key = value => field(value).toLowerCase().replace(/[ _-]/g,'');
    const canonical = (value, choices) => choices.find(x => key(x) === key(value));
    const casing = value => field(value).replace(/\b[a-z]+\b/gi, word => {
        const known = canonical(word,['SQL','AI','ML','BI','UX','UI','IT','USA','AWS','SaaS','iOS','LinkedIn','Google','Amazon','Microsoft','TJX','IBM','LLC','Inc','OpenAI','ChatGPT','eBay','GitHub','YouTube','Data','York','New','San','City','Lead','Head']);
        if (known) return known;
        if (/^[a-z]+$|^[A-Z]{5,}$/.test(word)) return word[0].toUpperCase()+word.slice(1).toLowerCase();
        return word;
    });
    const codes = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
    const state = field(job.state);
    const style = job.workStyle || job.type;
    const mode = canonical(style,['Remote','On-site','Hybrid']) || '';
    return {...job, title:casing(job.title), company:casing(job.company), city:casing(job.city),
        state:canonical(state,states) || states[codes.indexOf(state.toUpperCase())] || '',
        type:mode, workStyle:mode, category:key(job.category)==='internship'?'Intern':
            canonical(job.category,['Intern','Full-time','Part-time','Contract','Temporary']) || casing(job.category),
        salary:field(job.salary).replace(/\b(usd|eur|gbp|cad)\b/gi,s=>s.toUpperCase()),
        jobUrl:String(job.jobUrl || '').trim()};
}

export function matchesRole(job, query) {
    return [job.title,job.company].some(s=>String(s || '').toLowerCase().includes(query.trim().toLowerCase()));
}

export function showReader(job, contacts) {
    const el=id=>document.getElementById(id);
    const editor=el('in-job-description'), copy=el('jd-copy');
    function display(edit) {
        editor.hidden=!edit;
        copy.hidden=edit;
        el('jd-switch').textContent=edit?'Preview':'Edit';
        copy.replaceChildren();
        for(const line of editor.value.split(/\r?\n/)){
            const heading=/^(about .{1,50}|job description|responsibilities|requirements|(?:minimum |preferred |basic |required )?qualifications|benefits|what you.ll do|what we offer|skills|compensation):?$/i.test(line.trim());
            const row=document.createElement(heading?'h4':'div');
            row.textContent=line || ' ';
            copy.append(row);
        }
        if(!editor.value.trim()) copy.textContent='No description yet. Choose Edit to add one.';
    }
    el('jd-switch').onclick=()=>display(editor.hidden);
    display(!job);
    el('in-personal-notes').value=job?.personalNotes || '';
    el('job-metadata').open=!job;
    el('reader-company').textContent=job ? [job.company,job.city,job.state,job.type].filter(Boolean).join(' · ') : '';
    const aside=el('app-pane').parentElement;
    for (const tab of aside.querySelectorAll('nav button')) tab.onclick=()=>{
        for(const button of aside.querySelectorAll('nav button')){
            const active=button===tab;
            button.setAttribute('aria-pressed',String(active));
            el(button.getAttribute('aria-controls')).hidden=!active;
        }
        aside.scrollTop=0;
    };
    aside.querySelector('nav button').click();
    for(const node of [copy,editor,copy.closest('section'),aside.parentElement]) node.scrollTop=0;
    const list=el('company-people');
    const suggest=()=>{
        list.replaceChildren();
        const company=el('in-company').value.trim().toLowerCase();
        for(const c of contacts.filter(c=>company && c.company?.trim().toLowerCase()===company)){
            const button=document.createElement('button');
            button.className='text-xs font-bold text-indigo-600 block py-1';
            button.textContent='+ Link '+([c.firstName,c.lastName].filter(Boolean).join(' ') || c.preferredName || 'Contact');
            button.onclick=()=>{el('in-linked-contact').value=c.id;};
            list.append(button);
        }
    };
    el('in-company').oninput=suggest;
    suggest();
}
