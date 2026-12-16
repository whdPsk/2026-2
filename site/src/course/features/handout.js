import { asset, esc } from '../util.js';
import '../../styles/handout.css';

const link = p => '#/' + p.unit + '?note=' + p.page;
const range = p => p.ch + '.' + p.first + (p.first === p.last ? '' : '–' + p.ch + '.' + p.last);
function panel(p, pages) {
  const i = pages.indexOf(p);
  const nav = (n,label) => pages[n] ? '<a href="' + link(pages[n]) + '">' + label + '</a>' : '<span></span>';
  const sources = p.links.join(' ');
  const type = sources.includes('k-video') && sources.includes('k-transcript') ? '강의·영상 해설' :
    sources.includes('k-video') ? '보충영상 해설' : sources.includes('k-transcript') ? '수업 해설' : '풀이 보충';
  const aside = '<div class="hn-aside"><strong>'+type+'</strong><p>'+p.help+'</p><div class="hn-sources">'+sources+'</div></div>';
  return `<section class="hn-part" id="${p.unit}-note-${p.page}">
    <div class="hn-id"><b>강의안 ${p.ch}장 · ${p.page}쪽</b><span>식 ${range(p)}</span></div>
    <h5>${esc(p.title)}</h5>
    ${p.body.replace('<!--class-note-->',()=>aside)}
    <nav class="hn-nav" aria-label="강의안 순서">${nav(i-1,'← 앞 내용')}<a href="#/${p.unit}?note=index">목차 · ${i+1}/${pages.length}</a>${nav(i+1,'다음 내용 →')}</nav>
  </section>`;
}

function indexHtml(unit,pages) {
  const sharedUnits = {u28:['u27',5],u32:['u31',15],u33:['u34',2],u37:['u36',9],u38:['u37',11],u42:['u41',6],u44:['u43',9],u46:['u45',13]};
  const related = sharedUnits[unit];
  const cross = related && related[0]!==unit ? '<a href="#/'+related[0]+'?note='+related[1]+'">'+
    (unit==='u33'?'연속 극한 이어 읽기':unit==='u42'?'도플러 효과 앞부분':'이 절의 시작')+' ↗</a>' : '';
  const choices = pages.map(p=>`<option value="${link(p)}">${p.ch}장 ${p.page}쪽 · 식 ${range(p)} · ${esc(p.title)}</option>`).join('');
  return `<div id="${unit}-note-index" class="hn-index">
    <div class="hn-title"><b>강의노트</b><a href="#/${unit}?note=review">단원 풀이와 복습 ↓</a></div>
    <div class="hn-menu"><select aria-label="강의안 전체 목차"><option value="">12–14장 전체 목차</option>${choices}</select>
      <form><input aria-label="강의안 식 번호" type="search" placeholder="식 번호 12.42" autocomplete="off" required><button>이동</button></form></div>
    <div role="status" class="hn-error"></div>
    <div class="hn-links">${pages.filter(p=>p.unit===unit).map(p=>'<a href="'+link(p)+'">'+p.page+'쪽</a>').join('')}${cross}</div>
  </div>`;
}

export function initHandout(D) {
  const {pages} = D.handout;
  const widths = new ResizeObserver(entries=>{
    for (const {target} of entries) {
      const el=target.closest('.nh-scroll');
      if(el) el.classList.toggle('hn-pan', el.scrollWidth>el.clientWidth+2);
    }
  });
  for (const unit of new Set(pages.map(p=>p.unit))) {
    const body = document.querySelector('#'+unit+' .unit-body');
    const reader = document.createElement('div');
    reader.className = 'handout';
    reader.innerHTML = indexHtml(unit,pages) +
      pages.filter(p=>p.unit===unit).map(p=>panel(p,pages)).join('') +
      '<div class="hn-review" id="'+unit+'-note-review">단원 풀이와 복습</div>';
    for (const img of reader.querySelectorAll('[data-fig]')) {
      const name=img.dataset.fig;
      const embedded=document.getElementById('hn-file-'+name);
      img.src=embedded ? 'data:image/png;base64,'+embedded.textContent : asset('am-figures/'+name);
    }
    body.prepend(reader);
    body.closest('.unit').addEventListener('math-ready',()=>{
      reader.querySelectorAll('.nh-scroll mjx-container').forEach(m=>{widths.observe(m);widths.observe(m.parentElement);});
    },{once:true});
    const jump = href => {
      if (href === location.hash) window.dispatchEvent(new Event('hashchange'));
      else location.hash=href;
    };
    reader.querySelector('select').onchange = e => {
      if (e.target.value) jump(e.target.value);
      e.target.selectedIndex=0;
    };
    reader.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const input=e.target.querySelector('input');
      const match=input.value.match(/^\s*\(?\s*(12|13|14)\s*\.\s*(\d+)\s*\)?\s*$/);
      const p=match && pages.find(x=>x.ch===+match[1] && x.first<=+match[2] && x.last>=+match[2]);
      reader.querySelector('.hn-error').textContent=p?'':'강의안 식 번호를 입력하세요. 예) 13.24';
      if(p){input.blur();jump('#/'+p.unit+'?eq='+p.ch+'.'+Number(match[2]));}
    };
    reader.addEventListener('click',e=>{
      const a=e.target.closest('a');
      if (a && a.getAttribute('href')===location.hash) {e.preventDefault();jump(location.hash);}
      const img=e.target.closest('img[data-fig]');
      if(img) img.closest('figure').classList.toggle('zoomed');
    });
  }
  const lecture=document.querySelector('#v-lecture .page');
  if(lecture) lecture.insertAdjacentHTML('afterbegin','<div class="hn-title hn-lecture"><b>기말 강의노트</b>'+
    pages.filter(p=>p.page===1).map(p=>'<a href="'+link(p)+'">'+p.ch+'장 본문</a>').join('')+'</div>');
}
