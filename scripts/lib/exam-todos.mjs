// Source-based exam checklist. Dates below identify materials, not study slots.
const config = {
  advmech: {
    first: 23, preview: 43,
    lectures: [['m1102'], ['m1103'], ['m1109'], ['m1111'], ['dm1116'], ['dm1123'], ['dm1125'], ['m1130'], ['m1207'], ['dm1207'], ['dm1209'], ['m1209']],
    homework: [['HW3', '2026-11-24']],
    goal: '가정과 좌표를 적고 운동방정식부터 결과까지 백지 유도. 경계조건·초기조건을 바꾼 문제를 다시 풀고 오류를 메모한다.',
  },
  emwaves: {
    first: 20, preview: Infinity,
    lectures: [['hn1102'], ['hn1104'], ['hn1109'], ['de1116', 'hn1116'], ['de1123a', 'de1123b', 'hn1123'], ['de1125', 'hn1125'], ['de1130'], ['de1202'], ['de1207'], ['de1209'], ['hn1209']],
    homework: [['eh1102', '2026-11-02'], ['eh1104', '2026-11-04'], ['eh1109', '2026-11-09'], ['eh1116', '2026-11-16'], ['eh1118', '2026-11-18'], ['eh1123', '2026-11-23'], ['eh1125', '2026-11-25'], ['eh1130', '2026-11-30'], ['eh1202', '2026-12-02'], ['eh1207', '2026-12-07']],
    goal: '가정·근사·좌표계를 먼저 쓰고 시작 식부터 마지막 식까지 유도한다. 해당 단원 예제를 답 없이 풀고 차원·극한·물리적 의미를 확인한다. 12/9 공지에 따라 중간고사 실제 문제 1문제 재출제도 대비한다(문항 미공개).',
  },
  astro1: {
    first: 22, preview: Infinity,
    lectures: [['1022'], ['a15', 'da1029'], ['a16', 'da1103'], ['a17'], ['a18', 'da1110'], ['a19'], ['da1117', 'a20'], ['a21'], ['da1124', 'a22'], ['da1126', 'a23'], ['da1201', 'a24'], ['da1203', 'a25'], ['da1208', 'a26']],
    homework: [['HW5', '2026-11-10'], ['HW6', '2026-11-19'], ['HW7', '2026-12-01']],
    goal: '가정과 지배방정식을 적고 핵심 유도·극한·안정 조건을 설명한다. 사이트 예제의 조건을 바꿔 계산하고 물리적 해석까지 쓴다.',
  },
  mechexp: {
    lectures: [['dx1204']], homework: [],
  },
};
const clean = (text = '') => text.replace(/\[\[[^\]]+\]\]/g, '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const md = (date) => `${Number(date.slice(5, 7))}/${Number(date.slice(8))}`;
const link = (route, key, label) => ({ route, key, label });

export function buildExamTodos(courses, labChecklist) {
  const rows = [];
  for (const { slug, data: d, lectures, homework } of courses) {
    const c = config[slug];
    if (!c) continue;
    const add = (key, fields) => rows.push({ id: `dated:exam:${slug}:${key}`, slug, date: '', kind: 'study', units: [], reading: '', details: '', sources: [], ...fields });
    const findLecture = (id) => {
      const l = lectures.find((l) => l.id === id);
      if (!l) throw new Error(`Missing exam lecture ${slug}/${id}`);
      return l;
    };
    if (slug === 'mechexp') {
      for (const { category, items } of labChecklist) {
        for (const { id, title, section, details } of items) {
          const [type, key] = id.split(':');
          const example = type === 'quiz' ? d.examples.find((e) => e.num === key) : null;
          if (type === 'quiz' && !example) throw new Error(`Missing lab quiz ${key}`);
          add(id, {
            category, title, details, reading: `기계공학실험_기말정리.html · ${category} ${section}`,
            units: example ? [example.unit] : type === 'unit' ? [key] : [],
            sources: example ? [link('examples', key, `사이트 예상 퀴즈 ${key} · 문제·풀이`)] : [],
          });
        }
      }
    }
    for (const u of d.units.filter((u) => c.first != null && Number(u.id.slice(1)) >= c.first)) {
      const partialEM = slug === 'emwaves' && u.id === 'u30';
      const optional = slug === 'advmech' && Number(u.ch) < 12;
      const videoPending = slug === 'advmech' && ['u35', 'u36', 'u37'].includes(u.id);
      const planned = Number(u.id.slice(1)) >= c.preview;
      const examples = d.examples.filter((e) => e.unit === u.id);
      add(`unit:${u.id}`, {
        category: optional ? '선택 연결 복습' : '교재·사이트 노트', units: [u.id],
        title: `${u.ch}장 §${u.secs} · ${clean(u.title)}${optional ? ' [Ch.12 이전·선택]' : videoPending ? ' [영상 전체 대조 대기]' : partialEM ? ' [강의 핵심+교재 보충]' : planned ? ' [예정 범위]' : ''}`,
        reading: optional ? '12/7 확정 범위는 Ch.12부터. 이 항목은 기존 기록 보존용 선택 연결 복습' : videoPending ? '교재 Ch.13 · Wave2·3 실제 영상 전체 대조 미완료. 12/7 파동묶음 정정은 U38과 별도 녹음 참조' : slug === 'astro1' && u.id === 'u34' ? 'Lecture24 PDF p.7–13 + Lecture25 전9쪽 + Lecture26 전3쪽 · 12/1·3·8 실제 수업 · 조석 근사의 계수 구분' : partialEM ? '최신 기말필기 p.7 우상(12/7) · Aμ·Lorenz 조건·게이지 불변. 상세 지연해는 교재 보충' : slug === 'emwaves' && u.id === 'u29' ? '최신 기말필기 p.7–8(12/7·9) · 4전류·F/G·Maxwell 4식·Minkowski 힘 성분 전개' : planned ? '12/9 Ch.14 개정안 p.8–9 및 이후 교재 · 실제 강의 완료 미확인' : '',
        details: `${c.goal}${planned ? ' 현재 단원 전체의 강의 완료로 체크하지 않은 예정 단원이다. 추후 진도·시험 공지에 따라 범위를 확인한다.' : ''}${examples.length ? ' 연결 예제: ' + examples.map((e) => e.num).join(', ') + '.' : ''}`,
        sources: examples.map((e) => link('examples', e.num, `예제 ${e.num} · ${clean(e.title)}`)),
      });
    }
    if (slug === 'emwaves') add('notice:en1209:midterm', {
      category: '공지에 따른 시험 대비', title: '중간고사 실제 문제 재풀이 · 기말에 1문제 출제',
      reading: '12/9 eTL 「몇 가지 안내」 · 중간고사 실제 문항 또는 본인 복기',
      details: '어떤 문항인지는 미공개다. 실제 문제를 확인해 풀이를 가리고 재현하고, 기억이 불확실한 복기는 표시한다. 기존 중간 범위 전체를 새 기말 범위로 확대하지 않는다.',
      sources: [link('lecture', 'en1209', '12/9 기말 공지')],
    });
    if (slug === 'advmech') add('notice:dm1209:last-hw', {
      category: '게시 확인 필요', title: '마지막 숙제 게시 확인 · 두 단원 문항 공개 대기',
      reading: '12/9 강의 00:02–00:50 · eTL 과제 게시 대기',
      details: '교수는 두 단원 약6문항, 시험 날/시험 시간까지 제출 예정이라고 안내했다. 점검 당시 번호·문항·정확한 마감은 미게시이므로 임의 문항을 배치하지 않았다. 게시 후 지정 문제를 확인한다.',
      sources: [link('lecture', 'dm1209', '12/9 수업 안내')],
    });
    for (const ids of c.lectures) {
      const ls = ids.map(findLecture), first = ls[0];
      const title = clean(first.title).replace(/^\d{1,2}\/\d{1,2}\s*/, '');
      const recorded = /다글로/.test(first.file || '');
      const handwritten = /손필기/.test(first.file || '');
      const label = /결석/.test(title) ? '결석 보충 자료' : recorded || handwritten ? '수업 필기' : '강의자료';
      add(`lecture:${first.id}`, {
        category: '수업 필기·강의자료', sourceDate: first.date,
        title: `${md(first.date)} ${label} · ${first.id === 'de1123a' ? '전·후반 · Lorentz 변환·속도 합성·4-벡터' : title.replace(/^(실제 강의|결석 보충)\s*·\s*/, '')}`,
        units: [...new Set(ls.flatMap((l) => Object.keys(l.unitNotes || {})))],
        reading: ls.map((l) => `${md(l.date)} ${clean(l.file || '강의자료')}`).filter((v, i, a) => a.indexOf(v) === i).join(' + '),
        details: `${recorded || handwritten ? '수업에서 다룬 유도와 예제를 필기를 가리고 재현한다.' : '해당 날짜의 자료를 읽고 핵심 유도·예제를 재현한다. 자료 날짜가 실제 수업일·완료 진도를 보장하지 않는다.'} ${ls.flatMap((l) => l.summary || []).map(clean).join(' ')}`,
        sources: ls.map((l) => link('lecture', l.id, `${md(l.date)} · ${clean(l.title)}`)),
      });
    }
    for (const [id, date] of c.homework) {
      const h = homework.find((h) => h.id === id);
      if (!h || ['bank', 'ref'].includes(h.kind)) throw new Error(`Missing assigned homework ${slug}/${id}`);
      const prefix = `${md(date)} 과제${/^HW/.test(id) ? ' ' + id : ''}`;
      if (id === 'eh1102' || id === 'eh1104') {
        const electric = id === 'eh1102';
        add(`hw:${id}:derive`, {
          category: '지정 과제 재풀이', sourceDate: date, units: [electric ? 'u20' : 'u21'],
          title: `${prefix} · ${electric ? '전기' : '자기'} 쌍극자 복사 유도`,
          reading: `${md(date)} 출제 · Griffiths 11장 · 문항 번호 없는 유도 과제`,
          details: `퍼텐셜, E·B, Poynting 벡터, 시간평균과 총 복사 출력을 시작 식부터 끝까지 답을 가리고 유도한다.${electric ? '' : ' 자기·전기 쌍극자의 평균 출력비까지 구한다.'} 제출 여부와 별도로 시험 대비 재풀이를 체크한다.`,
          sources: [link('hw', '', `${prefix} · 지정 과제 목록`)],
        });
      }
      for (const p of h.probs) {
        add(`hw:${id}:${p.num}`, {
          category: p.tag === 'opt' ? '선택 문제 연습' : '지정 과제 재풀이', sourceDate: date,
          title: `${prefix} · ${/^HW/.test(p.num) || p.num === 'D1118' ? clean(p.title) : p.num === '12.112-proof' ? '식 (12.112) 장 변환 유도' : p.num === '12.160-proof' ? '식 (12.160) 직교성 증명' : '문제 ' + p.num}${p.tag === 'opt' ? ' [선택]' : ''}`,
          units: p.unit ? [p.unit] : [],
          reading: `${md(date)} 출제 · ${/^HW/.test(id) ? id + ' · ' : ''}${/^HW/.test(p.num) || p.num === 'D1118' ? clean(p.title) : p.num === '12.112-proof' ? '교재 식 (12.112) 유도' : p.num === '12.160-proof' ? '교재 식 (12.160) 증명' : '교재 문제 ' + p.num}${p.tag === 'opt' ? ' · 선택 문제' : ''}`,
          details: `문항은 아래 지정 과제 링크에서 확인하고 풀이를 가린 채 처음부터 다시 푼다. 틀린 단계와 적용 조건을 메모한다. 제출 완료와 별도의 시험 공부 체크다.${!p.unit ? ' 문항 원문과 단원 연결은 미확인: 임의로 단원을 배정하지 않았다.' : ''}`,
          sources: [link('hw', p.num, `${prefix} · ${p.num}`)],
        });
      }
    }
  }
  return rows;
}
