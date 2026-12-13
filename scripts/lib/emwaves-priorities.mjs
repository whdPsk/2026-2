const priorities = [
  ['hw:eh1102:derive', '11/2 필수'],
  ['hw:eh1104:derive', '11/4 필수'],
  ['hw:eh1207:12.59', '12/7 · P12.59'],
  ['hw:eh1202:12.48', '12/2 · P12.48'],
  ['hw:eh1109:11.10', '11/9 · P11.10'],
  ['hw:eh1116:11.15', '11/16 · P11.15'],
  ['hw:eh1130:12.34', '11/30 · P12.34'],
  ['hw:eh1125:12.20', '11/25 · P12.20'],
  ['hw:eh1118:D1118', '11/18 필수'],
  ['example:12.13', '예제 12.13'],
  ['hw:eh1202:12.50', '12/2 선택 · P12.50'],
  ['example:11.3', '예제 11.3'],
  ['example:12.14', '예제 12.14'],
  ['hw:eh1123:12.16', '11/23 · P12.16'],
  ['example:12.9', '예제 12.9'],
  ['hw:eh1104:11.4', '11/4 선택 · P11.4'],
  ['hw:eh1116:11.75-proof', '11/16 선택 · 식 (11.75)'],
  ['example:11.2', '예제 11.2'],
  ['hw:eh1130:12.36', '11/30 선택 · P12.36'],
  ['example:12.12', '예제 12.12'],
  ['hw:eh1202:12.112-proof', '12/2 선택 · 식 (12.112)'],
  ['example:12.8', '예제 12.8'],
  ['hw:eh1109:11.11', '11/9 선택 · P11.11'],
  ['hw:eh1202:12.47', '12/2 선택 · P12.47'],
  ['example:11.4', '예제 11.4'],
  ['hw:eh1130:12.35', '11/30 선택 · P12.35'],
  ['hw:eh1123:lorentz-proof', '11/23 선택'],
  ['example:12.10', '예제 12.10'],
  ['example:11.5', '예제 11.5'],
  ['hw:eh1125:12.46-proof', '11/25 선택 · 식 (12.46)'],
  ['example:12.7', '예제 12.7'],
  ['example:12.4', '예제 12.4'],
  ['example:12.2', '예제 12.2'],
  ['example:12.3', '예제 12.3'],
  ['example:12.6', '예제 12.6'],
  ['example:12.15', '예제 12.15'],
  ['example:12.5', '예제 12.5'],
  ['example:12.11', '예제 12.11'],
  ['example:11.1', '예제 11.1'],
  ['example:12.1', '예제 12.1'],
];

export function rankEmwavesTodos(rows) {
  const byId = new Map(rows.map((row) => [row.id, row]));
  const ranked = priorities.map(([key, label], index) => {
    const id = 'dated:exam:emwaves:' + key;
    const row = byId.get(id);
    if (!row) throw new Error('Missing or duplicate ranked checklist item: ' + key);
    byId.delete(id);
    return {
      ...row,
      category: '11·12장 문제 우선순위',
      title: label,
      priority: index < 2 ? 1 : index + 1,
      details: row.title + '\n' + row.details,
    };
  });
  return [...ranked, ...byId.values()];
}
