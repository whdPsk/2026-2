import { asset, esc } from '../util.js';
import '../../styles/handout.css';

// Resolve the same unmodified files on Pages and in the single-file edition.
const urls = new Map();
function file(name) {
  if (urls.has(name)) return urls.get(name);
  const embedded = document.getElementById('hn-file-' + name);
  if (!embedded) return asset('advmech-notes/' + name);
  const bytes = Uint8Array.from(atob(embedded.textContent), c => c.charCodeAt(0));
  const type = name.endsWith('.pdf') ? 'application/pdf' : 'text/javascript';
  const url = URL.createObjectURL(new Blob([bytes], {type}));
  urls.set(name, url);
  return url;
}

let lib;
const documents = new Map();
async function openPdf(tag) {
  if (!lib) {
    const moduleUrl = file('pdfjs/pdf.min.mjs');
    lib = import(/* @vite-ignore */ moduleUrl);
  }
  const pdf = await lib;
  pdf.GlobalWorkerOptions.workerSrc = file('pdfjs/pdf.worker.min.mjs');
  if (!documents.has(tag)) {
    documents.set(tag, pdf.getDocument({ url: file(tag + '.pdf'), isEvalSupported: false }).promise);
  }
  return documents.get(tag);
}

const link = p => '#/' + p.unit + '?note=' + p.page;
const range = p => p.ch + '.' + p.first + (p.first === p.last ? '' : '–' + p.ch + '.' + p.last);
const date = tag => tag.slice(0,2) + '/' + tag.slice(2);
const download = (tag, e) => '<a data-hn-file="' + tag + '" download="' + esc(e.name) +
  '" href="' + file(tag + '.pdf') + '">' + date(tag) + ' · ' + e.count + '쪽 PDF ↓</a>';

function panel(page, pages, editions) {
  const {tag, ch, unit, title, labels, help, links} = page;
  const i = pages.indexOf(page);
  const to = (n, txt) => pages[n] ? '<a href="' + link(pages[n]) + '">' + txt + '</a>' : '<span></span>';
  return `<section class="hn-part" id="${unit}-note-${page.page}">
    <div class="hn-id"><b>${ch}장 · ${page.page} / ${editions[tag].count}쪽</b><span>식 ${range(page)}</span></div>
    <h5>${esc(title)}</h5>
    <div class="hn-tools">
      <a class="hn-open" href="${file(tag+'.pdf')}#page=${page.page}" target="_blank" rel="noopener">원본 열기 ↗</a>
      <button type="button" data-zoom="-1" aria-label="원문 축소" disabled>−</button>
      <button type="button" data-zoom="0" title="너비에 맞춤">100%</button>
      <button type="button" data-zoom="1" aria-label="원문 확대">＋</button>
    </div>
    <div class="hn-sheet" data-tag="${tag}" data-page="${page.page}" tabindex="0" aria-label="${ch}장 원문 ${page.page}쪽">
      <div class="hn-paper"><span role="status">강의노트 불러오는 중…</span></div>
    </div>
    <div class="hn-aside"><div><strong>보충설명</strong> <span>${labels.map(esc).join(' · ')}</span></div>
      <p>${help}</p>
      <div class="hn-sources">${links.map(x=>'<span>'+x+'</span>').join('')}</div>
    </div>
    <nav class="hn-nav" aria-label="강의안 쪽 이동">${to(i-1,'← 이전 쪽')}<a href="#/${unit}?note=index">목차 · ${i+1}/${pages.length}</a>${to(i+1,'다음 쪽 →')}</nav>
  </section>`;
}

function indexHtml(unit, pages, editions) {
  const first = pages.find(p=>p.unit===unit);
  const ch = first.ch;
  const choices = pages.map(p=>`<option value="${link(p)}">${p.ch}장 ${p.page}쪽 · 식 ${range(p)} · ${esc(p.title)}</option>`).join('');
  const archive = Object.entries(editions).filter(([tag,e])=>e.ch===ch && tag!==first.tag)
    .map(([tag,e])=>download(tag,e)).join('');
  return `<div id="${unit}-note-index" class="hn-index">
    <div class="hn-title"><b>강의노트 원문</b> ${download(first.tag,editions[first.tag])}</div>
    <div class="hn-menu"><select aria-label="강의안 전체 목차"><option value="">전체 48쪽 목차</option>${choices}</select>
      <form><input aria-label="강의안 식 번호" type="search" placeholder="식 번호 12.42" autocomplete="off" required><button>이동</button></form>
      <a href="#/${unit}?note=review">단원 풀이 ↓</a></div>
    <div role="status" class="hn-error"></div>
    <div class="hn-links">${pages.filter(p=>p.unit===unit).map(p=>'<a href="'+link(p)+'">'+p.page+'쪽</a>').join('')}
    <details><summary>이전 강의안</summary><div>${archive}</div></details></div>
  </div>`;
}

// Only keep canvases near the viewport. Limit backing-store size on phones.
const scales = [1,1.25,1.5,2,2.5,3];
async function paint(sheet) {
  const paper = sheet.firstElementChild;
  const token = sheet.ticket = (sheet.ticket || 0) + 1;
  const {tag,page} = sheet.dataset;
  const valid = () => sheet.ticket === token && sheet.offsetWidth;
  try {
    const doc = await openPdf(tag);
    if (!valid()) return;
    const pdfPage = await doc.getPage(Number(page));
    if (!valid()) return;
    const size = pdfPage.getViewport({scale:1});
    paper.style.aspectRatio = size.width + '/' + size.height;
    const pixels = Math.min(2200, Math.max(1180, paper.offsetWidth * Math.max(1.5, devicePixelRatio)));
    const viewport = pdfPage.getViewport({scale:pixels/size.width});
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    canvas.setAttribute('aria-label', sheet.getAttribute('aria-label'));
    canvas.setAttribute('role','img');
    await pdfPage.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
    if (valid()) paper.replaceChildren(canvas);
  } catch (error) {
    if (!valid()) return;
    documents.delete(tag);
    lib = null;
    console.error(error);
    paper.innerHTML = '<span role="alert">이 쪽을 불러오지 못했습니다. <button type="button" data-retry>다시 시도</button> 또는 위의 원본 열기를 이용하세요.</span>';
  }
}

export function initHandout(D) {
  const {pages, editions} = D.handout;
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) paint(target);
      else {
        target.ticket = (target.ticket || 0) + 1;
        target.querySelector('canvas')?.remove();
      }
    }
  }, {rootMargin:'850px 0px'});
  for (const unit of new Set(pages.map(p=>p.unit))) {
    const body = document.querySelector('#'+unit+' .unit-body');
    const reader = document.createElement('div');
    reader.className = 'handout';
    reader.innerHTML = indexHtml(unit,pages,editions) +
      pages.filter(p=>p.unit===unit).map(p=>panel(p,pages,editions)).join('') +
      '<div class="hn-review" id="'+unit+'-note-review">단원 풀이와 복습</div>';
    body.prepend(reader);
    reader.querySelectorAll('.hn-sheet').forEach(el=>observer.observe(el));
    const jump = href => {
      if (href === location.hash) document.getElementById(unit+'-note-'+href.split('note=')[1])?.scrollIntoView();
      else location.hash = href;
    };
    reader.querySelector('select').onchange = e => {
      if (e.target.value) jump(e.target.value);
      e.target.selectedIndex=0;
    };
    reader.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const input = e.target.querySelector('input');
      const match = input.value.match(/^\s*\(?\s*(12|13|14)\s*\.\s*(\d+)\s*\)?\s*$/);
      const p = match && pages.find(x=>x.ch===+match[1] && x.first<=+match[2] && x.last>=+match[2]);
      reader.querySelector('.hn-error').textContent = p ? '' : '강의안 식 번호를 입력하세요. 예) 13.24';
      if (p) { input.blur(); jump(link(p)); }
    };
    reader.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (a && a.getAttribute('href') === location.hash) {e.preventDefault(); jump(location.hash);}
      const btn = e.target.closest('[data-zoom],[data-retry]');
      if (!btn) return;
      const part = btn.closest('.hn-part');
      const sheet = part.querySelector('.hn-sheet');
      if (btn.hasAttribute('data-retry')) {paint(sheet);return;}
      const step = +btn.dataset.zoom;
      const ix = step ? Math.min(scales.length-1, Math.max(0, (sheet.ix||0)+step)) : 0;
      sheet.ix = ix;
      const percent = (100*scales[ix])+'%';
      sheet.firstElementChild.style.width = percent;
      part.querySelector('[data-zoom="0"]').textContent = percent;
      part.querySelector('[data-zoom="-1"]').disabled = !ix;
      part.querySelector('[data-zoom="1"]').disabled = ix===scales.length-1;
      paint(sheet);
    });
  }
  const lecture = document.querySelector('#v-lecture .page');
  if (lecture) lecture.insertAdjacentHTML('afterbegin', '<div class="hn-title hn-lecture"><b>기말 강의노트</b>' +
    pages.filter(p=>p.page===1).map(p=>'<a href="'+link(p)+'">'+p.ch+'장 원문</a>').join('')+'</div>');
}
