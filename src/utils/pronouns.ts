import { Participant } from '../types';

export function getPronouns(p: Participant | null) {
  if (!p) return { possessivo: 'do seu par', reto: 'você', obliquo: 'o(a)', artigo: 'o(a)' };
  const isMale = p.gender === 'homem_cis' || p.gender === 'homem_trans';
  const isFemale = p.gender === 'mulher_cis' || p.gender === 'mulher_trans';
  return {
    possessivo: isMale ? 'dele' : isFemale ? 'dela' : 'do seu par',
    reto: isMale ? 'ele' : isFemale ? 'ela' : 'elu',
    obliquo: isMale ? 'o' : isFemale ? 'a' : 'elu',
    artigo: isMale ? 'o' : isFemale ? 'a' : 'e',
  };
}

/**
 * Injeta nomes e pronomes adaptativos com concordância no texto do desafio.
 */
export function injectNames(
  text: string,
  author: Participant | null,
  target: Participant | null
): string {
  const authorName = author?.name || 'Você';
  const targetName = target?.name || 'Seu Par';
  const tp = getPronouns(target);
  const isFemale = target?.gender === 'mulher_cis' || target?.gender === 'mulher_trans';
  const isMale = target?.gender === 'homem_cis' || target?.gender === 'homem_trans';

  let res = text
    .replace(/Pessoa A/g, authorName)
    .replace(/Pessoa B/g, targetName)
    .replace(/\bno corpo dela\b/gi, `no corpo ${tp.possessivo}`)
    .replace(/\bno corpo dele\b/gi, `no corpo ${tp.possessivo}`)
    .replace(/\bno ouvido dela\b/gi, `no ouvido ${tp.possessivo}`)
    .replace(/\bno ouvido dele\b/gi, `no ouvido ${tp.possessivo}`)
    .replace(/\bna frente dela\b/gi, `na frente ${tp.possessivo}`)
    .replace(/\bna frente dele\b/gi, `na frente ${tp.possessivo}`)
    .replace(/\bcom ela com os olhos vendados\b/gi, `com ${targetName} com os olhos vendados`)
    .replace(/\bcom ele com os olhos vendados\b/gi, `com ${targetName} com os olhos vendados`)
    .replace(/\bcom ela\b/gi, `com ${targetName}`)
    .replace(/\bcom ele\b/gi, `com ${targetName}`)
    .replace(/\bpara ela\b/gi, `para ${targetName}`)
    .replace(/\bpara ele\b/gi, `para ${targetName}`)
    .replace(/\ba ela\b/gi, `a ${targetName}`)
    .replace(/\ba ele\b/gi, `a ${targetName}`)
    .replace(/\bsobre ela\b/gi, `sobre ${targetName}`)
    .replace(/\bsobre ele\b/gi, `sobre ${targetName}`)
    .replace(/\bdela\b/gi, tp.possessivo)
    .replace(/\bdele\b/gi, tp.possessivo)
    .replace(/\bdo seu par\b/gi, tp.possessivo)
    .replace(/\bela\b/gi, targetName)
    .replace(/\bele\b/gi, targetName);

  if (isFemale) {
    res = res
      .replace(/\bnele\b/gi, 'nela')
      .replace(/\bo parceiro\b/gi, 'a parceira')
      .replace(/\bvendado\(a\)\b/gi, 'vendada')
      .replace(/\bvendado\b/gi, 'vendada');
  } else if (isMale) {
    res = res
      .replace(/\bnela\b/gi, 'nele')
      .replace(/\ba parceira\b/gi, 'o parceiro')
      .replace(/\bvendado\(a\)\b/gi, 'vendado')
      .replace(/\bvendada\b/gi, 'vendado');
  }

  return res;
}
