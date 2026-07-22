import { Injectable } from '@angular/core';

/**
 * Filtro de lenguaje ofensivo para comentarios.
 *
 * Estrategia: normaliza el texto (minusculas, sin tildes, leetspeak y letras
 * repetidas) y compara **por palabra completa** contra un diccionario, para
 * minimizar falsos positivos. Se excluyen a proposito terminos ambiguos de alto
 * riesgo en esta app turistica (p. ej. "concha", que aqui refiere a conchas de mar).
 *
 * Nota: es una defensa del lado del cliente (buena UX e inmediata). Para una
 * garantia a prueba de evasion se necesitaria validacion en servidor.
 */
@Injectable({ providedIn: 'root' })
export class ContentFilterService {
  // Diccionario base (espanol/LatAm + ingles). Insultos y groserias explicitas.
  // Se guardan ya normalizados (n para la enye, sin tildes) para comparar directo.
  private readonly palabras: string[] = [
    // === Espanol / LatAm: groserias e insultos ===
    'puta', 'puto', 'putos', 'putas', 'puton', 'putona', 'putazo', 'putada',
    'putamadre', 'reputa', 'reputamadre', 'recontraputa',
    'mierda', 'mierdas', 'mierdero', 'comemierda',
    'cabron', 'cabrona', 'cabrones', 'cabronazo',
    'pendejo', 'pendeja', 'pendejos', 'pendejas', 'pendejada',
    'gilipollas', 'gonorrea',
    'marica', 'maricon', 'maricona', 'maricones', 'marico', 'maricos', 'maraco', 'trolo',
    'verga', 'vergas', 'vergon', 'vergazo', 'verguero',
    'culero', 'culera', 'culo', 'culos', 'culiao', 'culiado', 'culeao', 'lameculos',
    'conyo', 'conyazo', 'conyoetumadre', 'conyoesumadre',
    'chucha', 'chuchamadre', 'chuchatumadre', 'chuchasumadre', 'chuchadetumadre', 'achucha',
    'conchatumadre', 'conchadetumadre', 'conchetumare', 'conchesumadre', 'conchudo', 'conchuda',
    'chinga', 'chingada', 'chingado', 'chingar',
    'mamon', 'mamona', 'mamada', 'mamadas',
    'mamahuevo', 'mamahuevos', 'mamaguevo', 'mamaguevos', 'mamawebo',
    'chupapollas', 'chupaverga', 'chupapinga',
    'imbecil', 'imbeciles', 'idiota', 'idiotas',
    'estupido', 'estupida', 'estupidos', 'estupidas', 'estupidez',
    'tarado', 'tarada', 'baboso', 'babosa', 'zoquete', 'mongolico',
    'retrasado', 'subnormal', 'cornudo',
    'huevon', 'huevona', 'guevon', 'guevona', 'boludo', 'pelotudo', 'sorete',
    'malparido', 'malparida', 'malnacido',
    'hijueputa', 'hijoputa', 'hijodeputa', 'hijaputa', 'hijadeputa', 'jueputa', 'juemadre',
    'zorra', 'perra', 'carajo', 'joder', 'jodido',
    // === Ecuador / regional ===
    'cojudo', 'cojuda', 'cojudos', 'cojudez',
    'pajero', 'pajera', 'pajudo', 'pajuo', 'pajua',
    'punyeta', 'punyetero', 'pinga', 'pingaso',
    'cagada', 'cagadas', 'cagon', 'cagones',
    'garca', 'garcha', 'longo', 'longa', 'longos', 'longas', 'carishina',
    'weon', 'weona', 'weones', 'aweonao', 'aweonado',
    // === Abreviaturas / siglas ofensivas ===
    'ctm', 'ctmr', 'hp', 'hpta', 'hptm', 'hdp', 'hdmp', 'csm', 'ptm', 'ptmr',
    'mmg', 'mmgv', 'vrg', 'vrga', 'qlo', 'qliao',
    // === Ingles ===
    'fuck', 'fucking', 'fucker', 'motherfucker', 'shit', 'bullshit', 'bitch',
    'asshole', 'bastard', 'bastardo', 'bastarda', 'dick', 'dickhead', 'cunt',
    'whore', 'slut', 'faggot', 'nigger', 'retard', 'moron', 'prick', 'twat',
    'wanker', 'bollocks'
  ];

  private readonly bloqueadas: Set<string>;

  constructor() {
    this.bloqueadas = new Set(this.palabras.map(p => this.normalizar(p)));
  }

  /** Devuelve true si el texto contiene alguna palabra ofensiva. */
  esOfensivo(texto: string | null | undefined): boolean {
    if (!texto) return false;
    return this.tokens(texto).some(token => this.bloqueadas.has(token));
  }

  /** Lista de palabras ofensivas detectadas (util para mensajes o pruebas). */
  detectar(texto: string | null | undefined): string[] {
    if (!texto) return [];
    return [...new Set(this.tokens(texto).filter(token => this.bloqueadas.has(token)))];
  }

  private tokens(texto: string): string[] {
    const limpio = this.normalizar(texto);
    return limpio ? limpio.split(' ') : [];
  }

  private normalizar(texto: string): string {
    return texto
      .toLowerCase()
      // La enye se mapea a "ny" para no colisionar al quitar tildes (cono != conyo).
      .replace(/ñ/g, 'ny')
      // Quitar tildes/acentos (caracteres literales, no escapes Unicode).
      .replace(/[áàäâã]/g, 'a')
      .replace(/[éèëê]/g, 'e')
      .replace(/[íìïî]/g, 'i')
      .replace(/[óòöôõ]/g, 'o')
      .replace(/[úùüû]/g, 'u')
      // Leetspeak: caracteres que sustituyen letras.
      .replace(/[@4]/g, 'a')
      .replace(/3/g, 'e')
      .replace(/[1¡!|]/g, 'i')
      .replace(/0/g, 'o')
      .replace(/[5$]/g, 's')
      .replace(/7/g, 't')
      // Todo lo que no sea letra o espacio se vuelve separador (mantiene fronteras).
      .replace(/[^a-z\s]/g, ' ')
      // Colapsar elongaciones: "putooo" -> "puto" (3+ repeticiones -> 1).
      .replace(/(.)\1{2,}/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }
}
