// Módulo Recuperação 2026 & Prova Final
const REC_2026_CONTEUDOS = [
        { key: 'B1_3', num: '03', label: 'Adição' },
        { key: 'B1_4', num: '04', label: 'Subtração' },
        { key: 'B1_5', num: '05', label: 'Multiplicação' },
        { key: 'B1_7', num: '07', label: 'Divisão' },
        { key: 'B1_10', num: '10', label: 'MMC/MDC' },
        { key: 'B1_12', num: '12', label: 'Expressões' },
        { key: 'B1_13', num: '13', label: 'Frações' },
        { key: 'B1_15', num: '15', label: 'Decimais' },
        { key: 'B1_16', num: '16', label: 'Porcentagem' },
        { key: 'B1_19', num: '19', label: 'Inteiros' }
      ];

      const REC_2026_ALUNOS = [
        { turma: '6A', nome: 'Davi Lucas', faltam: 0.60, trilha: '○' },
        { turma: '6A', nome: 'Luiza Guimarães', faltam: 1.60, trilha: '○' },
        { turma: '6A', nome: 'Ana Laura', faltam: 4.70, trilha: '○' },
        { turma: '6A', nome: 'João Luccas Santos', faltam: 5.30, trilha: '△3' },
        { turma: '6A', nome: 'Maria Carolina', faltam: 8.30, trilha: '△12' },
        { turma: '6A', nome: 'Francisco Kassio', faltam: 10.90, trilha: '○' },
        { turma: '6A', nome: 'Emille Carolayne', faltam: 11.50, trilha: '○' },
        { turma: '6A', nome: 'Gabriella Candido', faltam: 12.00, trilha: '△2' },
        { turma: '6A', nome: 'Isaac Gabriel', faltam: 12.00, trilha: '△12' },
        { turma: '6A', nome: 'Sofia Santos', faltam: 14.00, trilha: '△12' },
        { turma: '6A', nome: 'Thaeme Vitoria', faltam: 14.50, trilha: '△12' },
        { turma: '6B', nome: 'Stefany Cruz', faltam: 3.50, trilha: '△2' },
        { turma: '6B', nome: 'M Laura Nunes', faltam: 5.30, trilha: '○' },
        { turma: '6B', nome: 'Thallyson Silva', faltam: 5.30, trilha: '○' },
        { turma: '6B', nome: 'Maxwel Paixão', faltam: 6.00, trilha: '△12' },
        { turma: '6B', nome: 'M Manuella silva', faltam: 7.00, trilha: '△1' },
        { turma: '6B', nome: 'Mickaelly Karolayne', faltam: 8.40, trilha: '△3' },
        { turma: '6B', nome: 'Elisa Vitória', faltam: 10.30, trilha: '△12' },
        { turma: '6B', nome: 'Thaysa do Amor D', faltam: 13.80, trilha: '△12' },
        { turma: '6B', nome: 'Luis Felipe', faltam: 14.50, trilha: '△1' },
        { turma: '6B', nome: 'Rafael Cardoso', faltam: 16.00, trilha: '△3' },
        { turma: '7A', nome: 'Arthur Gomes', faltam: 0.20, trilha: '△2' },
        { turma: '7A', nome: 'Gustavo V', faltam: 3.90, trilha: '△123' },
        { turma: '7A', nome: 'Elen Cristhine', faltam: 8.70, trilha: '△12' },
        { turma: '7A', nome: 'Alexia', faltam: 10.40, trilha: '○' },
        { turma: '7A', nome: 'Matheus Cardoso', faltam: 12.40, trilha: '△1' },
        { turma: '7A', nome: 'Anabelly Fernandes', faltam: 16.30, trilha: '○' },
        { turma: '7A', nome: 'Gabriel S', faltam: 17.50, trilha: '△12' },
        { turma: '7B', nome: 'Miguel', faltam: 1.20, trilha: '○' },
        { turma: '7B', nome: 'Cauan Fernandes', faltam: 7.50, trilha: '○' },
        { turma: '7B', nome: 'Davi Lucas', faltam: 8.60, trilha: '△1' },
        { turma: '7B', nome: 'Luiz Miguel', faltam: 9.80, trilha: '△2' },
        { turma: '7B', nome: 'João Pedro', faltam: 10.90, trilha: '△1' },
        { turma: '7B', nome: 'Vitor Gabriel da Conceição', faltam: 12.60, trilha: '△2' },
        { turma: '8A', nome: 'Júlia Cavalcante', faltam: 3.40, trilha: '○' },
        { turma: '8A', nome: 'Lívia Míriam', faltam: 3.60, trilha: '△2' },
        { turma: '8A', nome: 'Mariana Santos', faltam: 3.60, trilha: '△12' },
        { turma: '8A', nome: 'Samyra Santos', faltam: 7.50, trilha: '△123' },
        { turma: '8A', nome: 'Arthur Veríssimo', faltam: 10.00, trilha: '△12' },
        { turma: '8A', nome: 'Nycolas Gustavo', faltam: 11.90, trilha: '△12' },
        { turma: '8A', nome: 'Heloísa de Jesus dos Santos', faltam: 16.00, trilha: '△2' }
      ];

      function criarEstruturaPadraoVersao(v) {
        const list = [];
        for (let i = 0; i < 10; i++) {
          if (v === 'V1') {
            list.push({
              temItens: true,
              tipo: 'aberta',
              itens: [
                { letra: 'a', tipo: 'aberta' },
                { letra: 'b', tipo: 'aberta' },
                { letra: 'c', tipo: 'multipla' },
                { letra: 'd', tipo: 'aberta' }
              ]
            });
          } else {
            list.push({
              temItens: true,
              tipo: 'multipla',
              itens: [
                { letra: 'a', tipo: 'multipla' },
                { letra: 'b', tipo: 'multipla' }
              ]
            });
          }
        }
        return list;
      }

      function getRecItemsMetaFromEstrutura(estruturaVersao) {
        const items = [];
        (estruturaVersao || []).forEach((q, qIdx) => {
          const cont = REC_2026_CONTEUDOS[qIdx % REC_2026_CONTEUDOS.length];
          if (!q.temItens) {
            if (q.tipo === 'multipla') {
              items.push({
                idx: items.length,
                label: `Q${qIdx + 1}`,
                contentKey: cont.key,
                contentNum: cont.num,
                contentLabel: cont.label,
                cIdx: qIdx % REC_2026_CONTEUDOS.length,
                lIdx: 0
              });
            }
          } else {
            (q.itens || []).forEach((it, lIdx) => {
              if (it.tipo === 'multipla') {
                items.push({
                  idx: items.length,
                  label: `${qIdx + 1}.${it.letra || String.fromCharCode(97 + lIdx)}`,
                  contentKey: cont.key,
                  contentNum: cont.num,
                  contentLabel: cont.label,
                  cIdx: qIdx % REC_2026_CONTEUDOS.length,
                  lIdx
                });
              }
            });
          }
        });
        return items;
      }

      function garantirEstadoRecuperacao() {
        if (!db.recuperacao2026 || typeof db.recuperacao2026 !== 'object') {
          db.recuperacao2026 = { scores: {}, metas: {}, gabaritos: {}, dataFimConteudo: '2026-12-14', updatedAt: 0 };
        }
        if (!db.recuperacao2026.scores) db.recuperacao2026.scores = {};
        if (!db.recuperacao2026.pfRegistros || typeof db.recuperacao2026.pfRegistros !== 'object') db.recuperacao2026.pfRegistros = {};
        const hojeStr = hojeISO();
        Object.keys(db.recuperacao2026.pfRegistros).forEach(k => {
          const reg = db.recuperacao2026.pfRegistros[k];
          if (reg && reg.fotoDataUrl && reg.fotoExpiraEm && hojeStr > reg.fotoExpiraEm) {
            delete reg.fotoDataUrl;
            delete reg.fotoExpiraEm;
          }
        });
        if (!db.recuperacao2026.metas) db.recuperacao2026.metas = {};
        if (db.recuperacao2026.dataFimConteudo === undefined) db.recuperacao2026.dataFimConteudo = '2026-12-14';
        if (!db.recuperacao2026.config || typeof db.recuperacao2026.config !== 'object') {
          db.recuperacao2026.config = {};
        }
        const cfg = db.recuperacao2026.config;
        if (!cfg.modo) cfg.modo = 'ativo';
        if (cfg.dataInicio === undefined) cfg.dataInicio = '';
        if (cfg.dataFim === undefined) cfg.dataFim = '';
        if (!cfg.pontosPorConteudo || isNaN(Number(cfg.pontosPorConteudo))) cfg.pontosPorConteudo = 1.2;
        if (!cfg.reqV1 || isNaN(Number(cfg.reqV1)) || Number(cfg.reqV1) > 1) cfg.reqV1 = 1;
        if (!cfg.reqV2V3 || isNaN(Number(cfg.reqV2V3))) cfg.reqV2V3 = 2;
        if (cfg.tetoSemPF === undefined || isNaN(Number(cfg.tetoSemPF))) cfg.tetoSemPF = 12.0;
        if (cfg.valorItemPF === undefined || isNaN(Number(cfg.valorItemPF))) cfg.valorItemPF = 0.5;
        if (cfg.metaPF === undefined || isNaN(Number(cfg.metaPF))) cfg.metaPF = 5.0;
        if (cfg.descricaoFuncionamento === undefined || cfg.descricaoFuncionamento === 'Cada conteúdo concluído na recuperação vale 1,2 pt (independente do ano letivo).') {
          cfg.descricaoFuncionamento = 'Prova Final: cada item certo no cartão-resposta vale 0,5 pt (mínimo 5,0 pts para aprovação).';
        }

        if (!db.recuperacao2026.modelos || typeof db.recuperacao2026.modelos !== 'object') {
          db.recuperacao2026.modelos = { V1: '1col10', V2: '2col20', V3: '2col20' };
        }
        if (!db.recuperacao2026.modelos.V1) db.recuperacao2026.modelos.V1 = '1col10';
        if (!db.recuperacao2026.modelos.V2) db.recuperacao2026.modelos.V2 = '2col20';
        if (!db.recuperacao2026.modelos.V3) db.recuperacao2026.modelos.V3 = '2col20';

        if (!db.recuperacao2026.estrutura || typeof db.recuperacao2026.estrutura !== 'object') {
          db.recuperacao2026.estrutura = {
            V1: criarEstruturaPadraoVersao('V1'),
            V2: criarEstruturaPadraoVersao('V2'),
            V3: criarEstruturaPadraoVersao('V3')
          };
        }
        ['V1', 'V2', 'V3'].forEach(v => {
          if (!Array.isArray(db.recuperacao2026.estrutura[v]) || db.recuperacao2026.estrutura[v].length === 0) {
            db.recuperacao2026.estrutura[v] = criarEstruturaPadraoVersao(v);
          }
        });

        if (!db.recuperacao2026.gabaritos || typeof db.recuperacao2026.gabaritos !== 'object') {
          db.recuperacao2026.gabaritos = {};
        }
        const g = db.recuperacao2026.gabaritos;
        ['V1', 'V2', 'V3'].forEach(v => {
          const needed = getRecItemsMetaFromEstrutura(db.recuperacao2026.estrutura[v]).length;
          if (!Array.isArray(g[v])) {
            g[v] = Array(needed).fill(null);
          } else if (g[v].length !== needed) {
            const old = g[v];
            g[v] = Array.from({ length: needed }, (_, idx) => (idx < old.length ? old[idx] : null));
          }
        });
        return db.recuperacao2026;
      }

      function isRecuperacaoVisivel() {
        const cfg = garantirEstadoRecuperacao().config;
        if (cfg.modo === 'oculto') return false;
        if (cfg.modo === 'ativo') return true;
        const h = hojeISO();
        if (cfg.dataInicio && h < cfg.dataInicio) return false;
        if (cfg.dataFim && h > cfg.dataFim) return false;
        return true;
      }

      function getRecParticipantes() {
        const rec = garantirEstadoRecuperacao();
        if (Array.isArray(rec.participantes)) return rec.participantes;
        return REC_2026_ALUNOS;
      }

      function getRecStudentStats(al) {
        const rec = garantirEstadoRecuperacao();
        const cfg = rec.config;
        const key = `${al.turma}|${al.nome}`;
        const meta = rec.metas[key] !== undefined ? Number(rec.metas[key]) : Number(al.faltam || 0);
        const map = rec.scores[key] || {};
        let concluidos = 0;
        REC_2026_CONTEUDOS.forEach(c => {
          if (Number(map[c.key] || 0) >= 10) concluidos++;
        });
        const ptPorCont = Number(cfg.pontosPorConteudo || 1.2);
        const teto = Number(cfg.tetoSemPF !== undefined ? cfg.tetoSemPF : 12.0);
        const pontosConteudo = Math.round(concluidos * ptPorCont * 100) / 100;
        const restanteConteudo = Math.max(0, Math.round((meta - pontosConteudo) * 100) / 100);
        const aprovadoConteudo = restanteConteudo <= 0.001;

        const pfReg = (rec.pfRegistros && rec.pfRegistros[key]) ? rec.pfRegistros[key] : null;
        const valorItemPF = Number(cfg.valorItemPF !== undefined ? cfg.valorItemPF : 0.5);
        const metaPF = Number(cfg.metaPF !== undefined ? cfg.metaPF : 5.0);
        const temCartaoLido = !!(pfReg && (pfReg.versao || pfReg.fotoDataUrl || pfReg.totalItens));
        const precisaAberta = !temCartaoLido || (pfReg && pfReg.versao === 'V1');
        const temNotaAberta = !!(pfReg && pfReg.notaAberta !== undefined && pfReg.notaAberta !== null && pfReg.notaAberta !== '');
        const notaEscaneada = pfReg
          ? Math.round(Number(pfReg.notaEscaneada !== undefined ? pfReg.notaEscaneada : (temCartaoLido ? (Number(pfReg.acertos || 0) * valorItemPF) : 0)) * 100) / 100
          : 0;
        const notaAberta = temNotaAberta
          ? Math.round(Number(pfReg.notaAberta) * 100) / 100
          : null;
        const pfPontos = Math.round((notaEscaneada + (temNotaAberta ? notaAberta : 0)) * 100) / 100;
        const restantePF = Math.max(0, Math.round((metaPF - pfPontos) * 100) / 100);
        const pfCompleta = temCartaoLido && (!precisaAberta || temNotaAberta);
        const aprovadoPF = pfCompleta && pfPontos >= metaPF - 0.001;
        const reprovadoPF = !aprovadoConteudo && pfCompleta && pfPontos < metaPF - 0.001;

        const dataFim = rec.dataFimConteudo || '';
        const prazoEncerrado = !!dataFim && hojeISO() >= dataFim;
        const aprovado = aprovadoConteudo || aprovadoPF;
        const reprovado = reprovadoPF;
        const provaFinal = !aprovado && !reprovado && (meta > teto || prazoEncerrado || temCartaoLido || temNotaAberta);
        const pontos = (temCartaoLido || temNotaAberta) ? pfPontos : pontosConteudo;
        const restante = (provaFinal || reprovado || temCartaoLido || temNotaAberta) ? restantePF : restanteConteudo;
        return {
          key, meta, map, concluidos, pontos, pontosConteudo, restante,
          aprovado, aprovadoConteudo, aprovadoPF, reprovado, reprovadoPF, pfCompleta, provaFinal, prazoEncerrado,
          ptPorCont, pfReg, temCartaoLido, temNotaAberta, precisaAberta, notaEscaneada, notaAberta, pfPontos, metaPF, restantePF, valorItemPF
        };
      }

      function renderAbaRecuperacao() {
        const filtroStatus = session.recFiltroStatus || 'todos';
        const filtroTurma = session.recFiltroTurma || 'todas';
        const busca = (session.recBusca || '').trim().toLowerCase();

        const enriched = getRecParticipantes().map(al => ({ ...al, ...getRecStudentStats(al) }));
        const totalAprov = enriched.filter(a => a.aprovado).length;
        const totalReprov = enriched.filter(a => a.reprovado).length;
        const totalPF = enriched.filter(a => a.provaFinal).length;

        const filtrados = enriched.filter(a => {
          if (filtroTurma !== 'todas' && a.turma !== filtroTurma) return false;
          if (filtroStatus === 'aprovados' && !a.aprovado) return false;
          if (filtroStatus === 'reprovados' && !a.reprovado) return false;
          if (filtroStatus === 'pf' && !a.provaFinal) return false;
          if (busca && !a.nome.toLowerCase().includes(busca) && !a.turma.toLowerCase().includes(busca)) return false;
          return true;
        });

        const fmt = (n) => Number(n).toFixed(2).replace('.', ',');

        return `
          <div class="space-y-4">
            <div class="glass-card rounded-3xl p-4 border border-white/10">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 class="font-extrabold text-base text-white">Recuperação 2026 · Flashcards &amp; Checkpoints</h2>
                  <p class="text-[11px] text-gray-400">${escapeHtml(garantirEstadoRecuperacao().config.descricaoFuncionamento || "Cada conteúdo concluído na recuperação vale 1,2 pt.")}</p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                  <button id="btn-rec-imprimir" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/15 transition flex items-center gap-1.5">
                    <span>🖨️</span><span>Imprimir Cartões (4/folha)</span>
                  </button>
                  <button id="btn-rec-gabaritos" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/15 transition flex items-center gap-1.5">
                    <span>📋</span><span>Gabaritos da Prova</span>
                  </button>
                  <button id="btn-rec-omr" class="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20 transition flex items-center gap-1.5">
                    <span>📷</span><span>Ler Cartão-Resposta</span>
                  </button>
                  <span class="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">${enriched.length} estudantes</span>
                </div>
              </div>

              <div class="grid grid-cols-3 gap-2 text-center mb-3">
                <div class="rounded-2xl bg-emerald-500/15 border border-emerald-400/30 p-2">
                  <div class="text-lg font-extrabold text-emerald-300">${totalAprov}</div>
                  <div class="text-[10px] font-bold text-emerald-200/80 uppercase">Aprovados</div>
                </div>
                <div class="rounded-2xl bg-rose-500/15 border border-rose-400/30 p-2">
                  <div class="text-lg font-extrabold text-rose-300">${totalReprov}</div>
                  <div class="text-[10px] font-bold text-rose-200/80 uppercase">Reprovados</div>
                </div>
                <div class="rounded-2xl bg-amber-500/15 border border-amber-400/30 p-2">
                  <div class="text-lg font-extrabold text-amber-300">${totalPF}</div>
                  <div class="text-[10px] font-bold text-amber-200/80 uppercase">Prova Final</div>
                </div>
              </div>

              <div class="flex flex-wrap gap-1.5 mb-2">
                ${[
                  ['todos', `Todos (${enriched.length})`],
                  ['aprovados', `Aprovados (${totalAprov})`],
                  ['reprovados', `Reprovados (${totalReprov})`],
                  ['pf', `Prova Final (${totalPF})`]
                ].map(([k, lbl]) => `
                  <button data-rec-status="${k}" class="btn-rec-status px-2.5 py-1 rounded-xl text-xs font-bold transition ${filtroStatus === k ? 'bg-amarelo text-slate-950' : 'bg-white/5 text-gray-300 hover:bg-white/10'}">${lbl}</button>
                `).join('')}
              </div>

              <div class="flex flex-wrap items-center gap-2 mb-2.5">
                <div class="flex gap-1 flex-wrap">
                  ${['todas', '6A', '6B', '7A', '7B', '8A'].map(t => `
                    <button data-rec-turma="${t}" class="btn-rec-turma px-2 py-1 rounded-lg text-[11px] font-bold transition ${filtroTurma === t ? 'bg-sky-400 text-slate-950' : 'bg-white/5 text-gray-300 hover:bg-white/10'}">${t === 'todas' ? 'Todas' : t}</button>
                  `).join('')}
                </div>
                <input id="rec-busca-inp" type="text" value="${escapeHtml(session.recBusca || '')}" placeholder="Buscar estudante..." class="flex-1 min-w-[140px] rounded-xl bg-black/30 border border-white/15 px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400" />
                <button id="btn-rec-min-todos" class="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-white/10 hover:bg-white/20 text-gray-200 border border-white/15 transition">
                  ${filtrados.length > 0 && filtrados.every(a => session.recMinimizados && session.recMinimizados[a.key]) ? 'Expandir todos' : 'Minimizar todos'}
                </button>
              </div>

              ${(() => {
                const recCfg = garantirEstadoRecuperacao();
                const df = recCfg.dataFimConteudo || '';
                const enc = !!df && hojeISO() >= df;
                const dfFmt = df ? df.split('-').reverse().join('/') : '';
                return `
                  <div class="rounded-2xl bg-black/25 border border-white/10 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="font-bold text-gray-300">Fim da aprovação por conteúdo:</span>
                      <input id="inp-rec-data-fim" type="date" value="${escapeHtml(df)}" class="rounded-lg bg-black/40 border border-white/20 px-2 py-1 text-xs text-white outline-none focus:border-amber-400" />
                      ${df ? `<button id="btn-rec-limpar-data" class="text-[10px] underline text-gray-400 hover:text-white">Sem limite</button>` : ''}
                    </div>
                    <span class="font-bold ${enc ? 'text-rose-300' : 'text-emerald-300'}">
                      ${df ? (enc ? `Prazo encerrado (${dfFmt}) · não aprovados vão para Prova Final` : `Aberta até ${dfFmt}`) : 'Sem data limite'}
                    </span>
                  </div>
                `;
              })()}
            </div>

            <div class="space-y-2.5">
              ${filtrados.length === 0 ? `<div class="glass-card rounded-2xl p-6 text-center text-xs text-gray-400">Nenhum estudante encontrado neste filtro.</div>` : filtrados.map(al => {
                const minMap = session.recMinimizados || {};
                const isMin = !!minMap[al.key];
                const modoConteudoAtivo = al.aprovadoConteudo || !al.prazoEncerrado;
                const mostrarPainelPF = !al.aprovadoConteudo && (al.prazoEncerrado || al.provaFinal || al.reprovado || al.temCartaoLido || al.temNotaAberta);
                const badgeCls = al.aprovado
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                  : (al.reprovado ? 'bg-rose-500/20 text-rose-300 border-rose-400/40' : 'bg-amber-500/20 text-amber-300 border-amber-400/40');
                const badgeTxt = al.aprovado
                  ? 'APROVADO ✓'
                  : (al.reprovado ? 'REPROVADO' : 'Prova Final');
                const pct = Math.min(100, Math.round((al.pontos / Math.max(0.01, al.meta)) * 100));
                const cartaoTag = al.temCartaoLido
                  ? `<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-200 border border-sky-400/40">📄 Cartão ${escapeHtml(al.pfReg.versao || '')} lançado (${al.pfReg.acertos} ac. · ${fmt(al.notaEscaneada)} pts)</span>`
                  : '';
                const fotoBtn = (al.pfReg && al.pfReg.fotoDataUrl)
                  ? `<button data-rec-foto="${escapeHtml(al.key)}" class="btn-rec-foto text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-purple-500/25 hover:bg-purple-500/40 text-purple-200 border border-purple-400/40 transition">📷 Ver Foto</button>`
                  : '';
                const mostraParteAberta = !al.temCartaoLido || (al.pfReg && al.pfReg.versao === 'V1') || al.temNotaAberta;
                return `
                  <div class="glass-card rounded-2xl p-3 border ${al.aprovado ? 'border-emerald-400/40 bg-emerald-500/5' : (al.reprovado ? 'border-rose-400/40 bg-rose-500/5' : 'border-white/10')}">
                    <div class="flex items-start justify-between gap-2 ${isMin ? '' : 'mb-2'}">
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 flex-wrap">
                          <button data-rec-min="${escapeHtml(al.key)}" title="${isMin ? 'Expandir' : 'Minimizar'}" class="btn-rec-min w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-gray-200 text-xs font-bold flex items-center justify-center shrink-0">${isMin ? '▸' : '▾'}</button>
                          <span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-white/10 text-gray-200">${al.turma}</span>
                          <span class="font-bold text-sm text-white truncate">${escapeHtml(al.nome)}</span>
                          <span class="text-[10px] text-gray-400">${al.trilha}</span>
                          ${cartaoTag}
                          ${fotoBtn}
                        </div>
                        ${isMin ? '' : `
                          ${mostrarPainelPF ? `
                            <div class="text-[11px] text-gray-300 mt-1.5 flex items-center gap-2 flex-wrap">
                              <span>Nota final: <strong class="text-white">${(al.temCartaoLido || al.temNotaAberta) ? fmt(al.pfPontos) : '—'}</strong></span>
                              ${al.provaFinal && al.temCartaoLido && al.precisaAberta && !al.temNotaAberta ? `<span class="text-amber-300 text-[10px] font-bold">· Aguardando nota da parte aberta</span>` : ''}
                            </div>
                            <div class="mt-2 grid grid-cols-2 gap-2 text-[11px]">
                              <div class="rounded-xl bg-black/25 border border-white/10 px-2.5 py-1.5 flex items-center justify-between gap-2">
                                <span class="text-gray-400">Nota escaneada:</span>
                                <strong class="text-sky-300">${al.temCartaoLido ? fmt(al.notaEscaneada) : '—'}</strong>
                              </div>
                              ${mostraParteAberta ? `
                                <label class="rounded-xl bg-black/25 border border-white/10 px-2.5 py-1 flex items-center justify-between gap-2">
                                  <span class="text-gray-400">Parte aberta:</span>
                                  <input type="number" step="0.1" min="0" max="5" value="${al.temNotaAberta ? al.notaAberta : ''}" placeholder="—" data-rec-aberta="${escapeHtml(al.key)}" class="inp-rec-aberta w-16 rounded-lg bg-black/50 border border-white/20 px-1.5 py-0.5 text-right text-xs font-bold text-amber-300 outline-none focus:border-amber-400" />
                                </label>
                              ` : `
                                <div class="rounded-xl bg-black/20 border border-white/5 px-2.5 py-1.5 flex items-center justify-between text-gray-500">
                                  <span>Versão ${escapeHtml(al.pfReg.versao || '')}</span>
                                  <span>20 itens</span>
                                </div>
                              `}
                            </div>
                          ` : `
                            <div class="text-[11px] text-gray-300 mt-1.5 flex items-center gap-2 flex-wrap">
                              <span>Conquistado: <strong class="text-white">${fmt(al.pontos)}</strong> / Meta: <strong class="text-amber-300">${fmt(al.meta)}</strong></span>
                              <button data-rec-meta="${escapeHtml(al.key)}" class="btn-rec-meta text-[10px] underline text-sky-300 hover:text-sky-200">Editar meta</button>
                            </div>
                          `}
                        `}
                      </div>
                      <span class="shrink-0 text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${badgeCls}">${badgeTxt}</span>
                    </div>

                    ${(!isMin && modoConteudoAtivo) ? `
                      <div class="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mb-2.5">
                        <div class="h-full transition-all ${al.aprovado ? 'bg-emerald-400' : 'bg-amber-400'}" style="width:${pct}%"></div>
                      </div>

                      <div class="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                        ${REC_2026_CONTEUDOS.map(c => {
                          const done = Number(al.map[c.key] || 0) >= 10;
                          return `
                            <button data-rec-toggle="${escapeHtml(al.key)}" data-rec-topic="${c.key}" class="btn-rec-toggle px-2 py-1.5 rounded-xl text-[11px] font-bold border text-left transition flex items-center justify-between gap-1 ${
                              done
                                ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200'
                                : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                            }">
                              <span class="truncate">${c.num}. ${c.label}</span>
                              <span>${done ? '✓' : '○'}</span>
                            </button>
                          `;
                        }).join('')}
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }
