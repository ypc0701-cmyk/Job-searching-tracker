import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {matchesRole, normalizeJob} from '../job-reader.js';

test('Role or Company ignores notes and field boundaries',()=>{
    const job={company:'Acme',title:'Analyst',notes:'Java'};
    for(const q of [' ACME ','analyst','']) assert.ok(matchesRole(job,q));
    for(const q of ['Java','mean']) assert.ok(!matchesRole(job,q));
});
test('normalizes imported fields without altering source text or case-sensitive URLs',()=>{
    const j=normalizeJob({company:'  the   tjx companies, inc.',title:'sql analyst',city:'new york',
        type:'ON SITE',category:'internship',jobUrl:' https://example.com/Ab ',jobDescription:'Foo  Bar'},[]);
    assert.deepEqual([j.company,j.title,j.city,j.type,j.category,j.jobUrl,j.jobDescription],
        ['The TJX Companies, Inc.','SQL Analyst','New York','On-site','Intern','https://example.com/Ab','Foo  Bar']);
});
test('rejects labels in empty fields',()=>{
    const j=normalizeJob({state:'城市:',city:'類別: Intern',type:'薪資: 未提供'},[]);
    assert.deepEqual([j.city,j.state,j.type],['','','']);
});
test('extension parser stays on one line',()=>{
    const source=readFileSync(new URL('../extension/background.js',import.meta.url),'utf8');
    const pattern=source.split('const grab = (label) => {')[1].split('return m')[0];
    assert.ok(pattern.includes(String.raw`[^\\r\\n]*`));
});
