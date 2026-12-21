import { expect, it } from 'vitest';
import { tr } from './i18n';

it('usa a marca do fork no texto da interface e preserva o nome do serviço e os dados da sessão', () => {
  expect(tr('Habblaud · {0} · Habblaud World', ['Habblaud API'])).toBe('Maki Studio · Habblaud API · Habblaud World');
});
