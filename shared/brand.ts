export const APP_NAME = 'Maki Studio';

/** Aplica o nome do fork ao texto herdado, preservando a marca do serviço Habblaud World. */
export function brandText(text: string): string {
  return text.replace(/\bHabblaud\b(?! World)/g, APP_NAME);
}
