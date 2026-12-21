import { GameMode, Participant } from '../types';

function acceptsPartner(self: Participant, other: Participant): boolean {
  if (self.interactsWithAll) return true;
  if (
    self.orientation === 'bi_pan' ||
    self.orientation === 'flexivel' ||
    self.orientation === 'lgbtqia'
  ) {
    return true;
  }
  if (self.orientation === 'hetero') {
    if (self.gender.includes('homem')) return other.gender.includes('mulher');
    if (self.gender.includes('mulher')) return other.gender.includes('homem');
    return true;
  }
  if (self.orientation === 'gay') {
    return other.gender.includes('homem');
  }
  if (self.orientation === 'lesbica') {
    return other.gender.includes('mulher');
  }
  return true;
}

/**
 * Verifica compatibilidade mútua de orientação/interação entre dois participantes.
 * No modo 'amigos' (sem cunho sexual), todos interagem livremente.
 */
export function canParticipantsInteract(
  a: Participant,
  b: Participant,
  gameMode?: GameMode
): boolean {
  if (a.id === b.id) return false;
  if (gameMode === 'amigos') return true;
  return acceptsPartner(a, b) && acceptsPartner(b, a);
}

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
// Superfícies sem alvo (Eu Nunca, Mais Provável, Prefere, Pacotes):
// "coladinho(a)" não pode aparecer literal na carta.
export function neutralGender(text: string): string {
  return text
    .replace(/\bele\(a\)/gi, 'elu')
    .replace(/([A-Za-zÀ-ÿ]+)o\(a\)/g, '$1e')
    .replace(/([A-Za-zÀ-ÿ]+)a\(o\)/g, '$1e');
}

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
    .replace(/\bele\(a\)/gi, '\uE000') // placeholder: não pode virar nome do alvo abaixo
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

  // Concordância genérica das cartas: "surpreendido(a)", "coladinho(a)",
  // "chamada(o)" viram a forma do gênero de quem responde (Mari não é
  // "surpreendido(a)"). Sem gênero definido, forma neutra com -e.
  const genderSuffix = isFemale ? 'a' : isMale ? 'o' : 'e';
  res = res
    .replace(/([A-Za-zÀ-ÿ]+)o\(a\)/g, `$1${genderSuffix}`)
    .replace(/([A-Za-zÀ-ÿ]+)a\(o\)/g, `$1${genderSuffix}`);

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

  return res.replace(/\uE000/g, isFemale ? 'ela' : isMale ? 'ele' : 'elu');
}
