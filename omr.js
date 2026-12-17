// Módulo OMR (Leitor de Cartão-Resposta, Gabaritos e Impressão)
// =========================================================================
      // OMR - LEITOR DE CARTÃO-RESPOSTA & GABARITOS DA RECUPERAÇÃO
      // =========================================================================
      const OMR_ALT_LABELS = ['I', 'II', 'III', 'IV'];
      const OMR_CFG_KEY = 'omr_rec_2026_cfg_v2';
      let omrStream = null;
      let omrState = null;

      const OMR_MODELOS = {
        '1col10': { id: '1col10', nome: '1 Coluna Central (até 10 itens)', maxItens: 10, cols: 1 },
        '2col20': { id: '2col20', nome: '2 Colunas Médias (11 a 20 itens)', maxItens: 20, cols: 2 },
        '2col40': { id: '2col40', nome: '2 Colunas Densas (21 a 40 itens)', maxItens: 40, cols: 2 }
      };

      function getOmrGridConfig() {
        const def = {
          threshold: 0.36,
          // 1 coluna central (calibrado exatamente pelo PDF V1)
          c1X: 212,
          c1StepX: 82.8,
          c1StartY: 214,
          c1StepY: 61.2,
          c1R: 14,
          // 2 colunas (20 itens - calibrado exatamente pelo PDF V2/V3)
          col1X: 86.5,
          col2X: 379.8,
          bubbleStepX: 58,
          startY20: 214,
          rowStepY20: 61.2,
          bubbleR: 12.5,
          // 2 colunas (40 itens)
          startY40: 172,
          rowStepY40: 30.5,
          r40: 10.5,
          // 2 quadrados ópticos no canto inferior direito (calibrado pelo PDF)
          cal1X: 515.5,
          cal2X: 541.8,
          calY: 812
        };
        try {
          const raw = localStorage.getItem(OMR_CFG_KEY);
          if (raw) return { ...def, ...JSON.parse(raw) };
        } catch (e) {}
        return def;
      }

      function saveOmrGridConfig(cfg) {
        try { localStorage.setItem(OMR_CFG_KEY, JSON.stringify(cfg)); } catch (e) {}
      }

      function getModeloVersao(versao, itemsCount) {
        const rec = garantirEstadoRecuperacao();
        const m = rec.modelos && rec.modelos[versao];
        if (m && OMR_MODELOS[m]) return m;
        if (itemsCount <= 10) return '1col10';
        if (itemsCount <= 20) return '2col20';
        return '2col40';
      }

      function getLayoutForModelo(modelo, cfg, itemsCount) {
        if (modelo === '1col10') {
          return {
            cols: 1,
            rowsPerCol: Math.max(1, itemsCount),
            col1X: cfg.c1X,
            col2X: cfg.c1X,
            stepX: cfg.c1StepX,
            startY: cfg.c1StartY,
            stepY: cfg.c1StepY,
            r: cfg.c1R
          };
        }
        if (modelo === '2col20') {
          return {
            cols: 2,
            rowsPerCol: Math.max(1, Math.ceil(itemsCount / 2)),
            col1X: cfg.col1X,
            col2X: cfg.col2X,
            stepX: cfg.bubbleStepX,
            startY: cfg.startY20,
            stepY: cfg.rowStepY20,
            r: cfg.bubbleR
          };
        }
        return {
          cols: 2,
          rowsPerCol: Math.max(1, Math.ceil(itemsCount / 2)),
          col1X: cfg.col1X,
          col2X: cfg.col2X,
          stepX: cfg.bubbleStepX,
          startY: cfg.startY40,
          stepY: cfg.rowStepY40,
          r: cfg.r40
        };
      }

      function buildCardSvg(versao) {
        const cfg = getOmrGridConfig();
        const items = getRecItemsMeta(versao);
        const modelo = getModeloVersao(versao, items.length);
        const lay = getLayoutForModelo(modelo, cfg, items.length);
        const sq1 = versao === 'V1' || versao === 'V3';
        const sq2 = versao === 'V2' || versao === 'V3';

        const rowsSvg = items.map((it, idx) => {
          const col = lay.cols === 1 ? 0 : (idx < lay.rowsPerCol ? 0 : 1);
          const row = lay.cols === 1 ? idx : (idx < lay.rowsPerCol ? idx : idx - lay.rowsPerCol);
          const baseX = col === 0 ? lay.col1X : lay.col2X;
          const cy = lay.startY + row * lay.stepY;
          const lblX = baseX - (lay.cols === 1 ? 58 : 48);
          const fontSize = modelo === '2col40' ? 11 : 13;
          const bubFont = modelo === '2col40' ? 9 : 10;

          const bubbles = OMR_ALT_LABELS.map((alt, aIdx) => {
            const cx = baseX + aIdx * lay.stepX;
            return `
              <circle cx="${cx}" cy="${cy}" r="${lay.r}" fill="#ffffff" stroke="#111111" stroke-width="1.8" />
              <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${bubFont}" font-weight="bold" fill="#333333">${alt}</text>
            `;
          }).join('');

          return `
            <text x="${lblX}" y="${cy + 4.5}" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="bold" fill="#111111">${escapeHtml(it.label)}</text>
            ${bubbles}
          `;
        }).join('');

        return `
          <svg viewBox="0 0 600 840" class="card-svg" xmlns="http://www.w3.org/2000/svg">
            <rect x="2" y="2" width="596" height="836" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" />
            <!-- 4 Marcadores Fiduciais nos cantos -->
            <rect x="12" y="12" width="32" height="32" fill="#000000" />
            <rect x="556" y="12" width="32" height="32" fill="#000000" />
            <rect x="12" y="796" width="32" height="32" fill="#000000" />
            <rect x="556" y="796" width="32" height="32" fill="#000000" />

            <!-- Cabeçalho -->
            <text x="300" y="40" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#111111">CARTÃO-RESPOSTA · RECUPERAÇÃO</text>
            <line x1="60" y1="84" x2="415" y2="84" stroke="#333333" stroke-width="1.2" />
            <text x="60" y="78" font-family="Arial, sans-serif" font-size="11" fill="#333333">Estudante:</text>
            <line x1="428" y1="84" x2="540" y2="84" stroke="#333333" stroke-width="1.2" />
            <text x="428" y="78" font-family="Arial, sans-serif" font-size="11" fill="#333333">Turma:</text>
            <text x="300" y="114" text-anchor="middle" font-family="Arial, sans-serif" font-size="10.5" fill="#475569">Preencha completamente a bolha correspondente (I, II, III ou IV)</text>
            <line x1="56" y1="130" x2="544" y2="130" stroke="#94a3b8" stroke-width="1" />

            <!-- Grade de bolhas -->
            ${rowsSvg}

            <!-- 2 Quadrados ópticos de identificação de versão (canto inferior direito) -->
            <rect x="${cfg.cal1X - 13}" y="${cfg.calY - 13}" width="26" height="26" fill="${sq1 ? '#000000' : '#ffffff'}" stroke="#000000" stroke-width="2.5" />
            <rect x="${cfg.cal2X - 13}" y="${cfg.calY - 13}" width="26" height="26" fill="${sq2 ? '#000000' : '#ffffff'}" stroke="#000000" stroke-width="2.5" />
          </svg>
        `;
      }

      function abrirModalImprimirCartoes() {
        let modo = 'V1';
        function renderPrintModal() {
          const cardsPreview = modo === 'MISTO' ? ['V1', 'V1', 'V2', 'V3'] : [modo, modo, modo, modo];
          abrirModal(`
            <div class="space-y-3 text-white">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <h3 class="font-extrabold text-base">Imprimir Cartões-Resposta (4 por folha A4)</h3>
                  <p class="text-[11px] text-gray-400">Os cartões saem nas medidas exatas da câmera, sem expor o nome da versão ao estudante.</p>
                </div>
                <button id="btn-prt-fechar" class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold">Fechar</button>
              </div>

              <div class="flex flex-wrap gap-1.5">
                ${[
                  ['V1', '4× Versão 1 (■□)'],
                  ['V2', '4× Versão 2 (□■)'],
                  ['V3', '4× Versão 3 (■■)'],
                  ['MISTO', 'Misto (2×V1 + V2 + V3)']
                ].map(([k, lbl]) => `
                  <button data-prt-modo="${k}" class="btn-prt-modo px-3 py-1.5 rounded-xl text-xs font-bold transition ${modo === k ? 'bg-amarelo text-slate-950' : 'bg-white/10 text-gray-200 hover:bg-white/15'}">${lbl}</button>
                `).join('')}
              </div>

              <div class="rounded-2xl bg-white p-2 max-h-[52vh] overflow-y-auto">
                <div class="grid grid-cols-2 gap-2">
                  ${cardsPreview.map(v => `<div class="border border-dashed border-slate-400">${buildCardSvg(v)}</div>`).join('')}
                </div>
              </div>

              <div class="flex justify-end gap-2 pt-1">
                <button id="btn-prt-imprimir" class="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs">
                  🖨️ Abrir Folha A4 para Imprimir / PDF
                </button>
              </div>
            </div>
          `);
          document.getElementById('btn-prt-fechar').onclick = () => fecharModal();
          document.querySelectorAll('.btn-prt-modo').forEach(b => {
            b.onclick = () => { modo = b.dataset.prtModo; renderPrintModal(); };
          });
          document.getElementById('btn-prt-imprimir').onclick = () => {
            const cards = modo === 'MISTO' ? ['V1', 'V1', 'V2', 'V3'] : [modo, modo, modo, modo];
            const w = window.open('', '_blank');
            if (!w) { toast('Permita pop-ups para abrir a folha de impressão.', 'erro'); return; }
            w.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8" /><title>Cartões-Resposta A4 (4 por folha)</title>
              <style>
                @page { size: A4 portrait; margin: 6mm; }
                * { box-sizing: border-box; margin: 0; padding: 0; }
                body { background: #fff; font-family: Arial, sans-serif; }
                .sheet { width: 198mm; height: 284mm; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 3mm; margin: 0 auto; }
                .cell { border: 0.4mm dashed #94a3b8; display: flex; align-items: center; justify-content: center; padding: 1.5mm; overflow: hidden; }
                .card-svg { width: 100%; height: 100%; max-width: 100%; max-height: 100%; display: block; }
              </style></head><body>
              <div class="sheet">${cards.map(v => `<div class="cell">${buildCardSvg(v)}</div>`).join('')}</div>
              <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 250); };<\/script>
              </body></html>`);
            w.document.close();
          };
        }
        renderPrintModal();
      }

      function getRecItemsMeta(versao) {
        const rec = garantirEstadoRecuperacao();
        return getRecItemsMetaFromEstrutura(rec.estrutura[versao] || []);
      }

      let omrLiveTimer = null;
      function stopOmrCamera() {
        if (omrLiveTimer) {
          clearInterval(omrLiveTimer);
          omrLiveTimer = null;
        }
        if (omrStream) {
          try { omrStream.getTracks().forEach(t => t.stop()); } catch (e) {}
          omrStream = null;
        }
      }

      function abrirModalGabaritos(versaoInicial = 'V1') {
        const mc = document.getElementById('modal-content');
        if (mc) { mc.classList.remove('max-w-md'); mc.classList.add('max-w-3xl'); }
        let versaoAtual = versaoInicial;

        function renderGabaritoModal() {
          const rec = garantirEstadoRecuperacao();
          const items = getRecItemsMeta(versaoAtual);
          const gab = rec.gabaritos[versaoAtual] || [];
          const preenchidos = gab.filter(x => x !== null && x !== undefined).length;

          const grupos = REC_2026_CONTEUDOS.map((c, cIdx) => {
            const sub = items.filter(it => it.cIdx === cIdx);
            return `
              <div class="rounded-2xl bg-white/5 border border-white/10 p-3">
                <div class="text-xs font-extrabold text-amber-300 mb-2">${c.num}. ${escapeHtml(c.label)}</div>
                <div class="space-y-1.5">
                  ${sub.map(it => {
                    const val = gab[it.idx];
                    return `
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-bold text-gray-200 w-9">${it.label}</span>
                        <div class="flex gap-1 flex-1 justify-end">
                          ${OMR_ALT_LABELS.map((lbl, aIdx) => `
                            <button data-gab-idx="${it.idx}" data-gab-alt="${aIdx}" class="btn-gab-opt px-2.5 py-1 rounded-lg text-xs font-extrabold border transition ${
                              val === aIdx
                                ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                                : 'bg-black/30 text-gray-300 border-white/15 hover:bg-white/10'
                            }">${lbl}</button>
                          `).join('')}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('');

          abrirModal(`
            <div class="space-y-3 text-white">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <h3 class="font-extrabold text-base">Gabaritos da Prova (OMR)</h3>
                  <p class="text-[11px] text-gray-400">Preenchidos nesta versão: <strong class="text-emerald-300">${preenchidos} / ${items.length}</strong></p>
                </div>
                <button id="btn-gab-fechar" class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold">Fechar</button>
              </div>

              <div class="flex flex-wrap gap-1.5">
                ${[
                  ['V1', `Versão 1 (${getRecItemsMeta('V1').length} itens · ■□)`],
                  ['V2', `Versão 2 (${getRecItemsMeta('V2').length} itens · □■)`],
                  ['V3', `Versão 3 (${getRecItemsMeta('V3').length} itens · ■■)`]
                ].map(([vk, vlbl]) => `
                  <button data-gab-ver="${vk}" class="btn-gab-ver px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    versaoAtual === vk ? 'bg-amarelo text-slate-950' : 'bg-white/10 text-gray-200 hover:bg-white/15'
                  }">${vlbl}</button>
                `).join('')}
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[54vh] overflow-y-auto pr-1">
                ${grupos}
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                <button id="btn-gab-limpar" class="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-rose-200 text-xs font-bold">Limpar ${versaoAtual}</button>
                <button id="btn-gab-salvar" class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold">Salvar e Fechar</button>
              </div>
            </div>
          `);

          document.getElementById('btn-gab-fechar').onclick = () => fecharModal();
          document.getElementById('btn-gab-salvar').onclick = () => {
            garantirEstadoRecuperacao().updatedAt = Date.now();
            salvarEstado();
            toast(`Gabarito ${versaoAtual} salvo!`, 'sucesso');
            fecharModal();
          };
          document.getElementById('btn-gab-limpar').onclick = () => {
            const rec2 = garantirEstadoRecuperacao();
            rec2.gabaritos[versaoAtual] = Array(items.length).fill(null);
            rec2.updatedAt = Date.now();
            salvarEstado();
            renderGabaritoModal();
          };
          document.querySelectorAll('.btn-gab-ver').forEach(b => {
            b.onclick = () => { versaoAtual = b.dataset.gabVer; renderGabaritoModal(); };
          });
          document.querySelectorAll('.btn-gab-opt').forEach(b => {
            b.onclick = () => {
              const rec2 = garantirEstadoRecuperacao();
              const idx = Number(b.dataset.gabIdx);
              const alt = Number(b.dataset.gabAlt);
              rec2.gabaritos[versaoAtual][idx] = rec2.gabaritos[versaoAtual][idx] === alt ? null : alt;
              rec2.updatedAt = Date.now();
              salvarEstadoLocalOnly();
              renderGabaritoModal();
            };
          });
        }

        renderGabaritoModal();
      }

      // --- Pure JS Linear Algebra (8x8 Homography) & Image Processing ---
      function solveLinearSystem(A, b) {
        const n = b.length;
        const M = A.map((row, i) => [...row, b[i]]);
        for (let col = 0; col < n; col++) {
          let maxRow = col;
          for (let r = col + 1; r < n; r++) {
            if (Math.abs(M[r][col]) > Math.abs(M[maxRow][col])) maxRow = r;
          }
          [M[col], M[maxRow]] = [M[maxRow], M[col]];
          const piv = M[col][col];
          if (Math.abs(piv) < 1e-10) return null;
          for (let j = col; j <= n; j++) M[col][j] /= piv;
          for (let r = 0; r < n; r++) {
            if (r === col) continue;
            const factor = M[r][col];
            for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
          }
        }
        return M.map(row => row[n]);
      }

      function computeHomography(srcPts, dstPts) {
        // Maps dst (u, v) -> src (x, y) for inverse warping
        const A = [];
        const b = [];
        for (let i = 0; i < 4; i++) {
          const u = dstPts[i].x, v = dstPts[i].y;
          const x = srcPts[i].x, y = srcPts[i].y;
          A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]);
          b.push(x);
          A.push([0, 0, 0, u, v, 1, -u * y, -v * y]);
          b.push(y);
        }
        const h = solveLinearSystem(A, b);
        if (!h) return null;
        return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1];
      }

      function detectFourCornersStrict(gray, w, h) {
        const zones = [
          { name: 'tl', x0: 0.02 * w, x1: 0.40 * w, y0: 0.02 * h, y1: 0.35 * h },
          { name: 'tr', x0: 0.60 * w, x1: 0.98 * w, y0: 0.02 * h, y1: 0.35 * h },
          { name: 'bl', x0: 0.02 * w, x1: 0.40 * w, y0: 0.65 * h, y1: 0.98 * h },
          { name: 'br', x0: 0.60 * w, x1: 0.98 * w, y0: 0.65 * h, y1: 0.98 * h }
        ];
        const win = Math.max(5, Math.round(Math.min(w, h) * 0.017));
        const half = Math.floor(win / 2);
        const step = Math.max(2, Math.floor(win / 2));

        const results = zones.map(z => {
          let bestScore = -1e9;
          let bestContrast = 0;
          let bestInner = 255;
          let bestX = (z.x0 + z.x1) / 2;
          let bestY = (z.y0 + z.y1) / 2;

          for (let cy = Math.floor(z.y0) + half + 4; cy <= Math.floor(z.y1) - half - 4; cy += step) {
            for (let cx = Math.floor(z.x0) + half + 4; cx <= Math.floor(z.x1) - half - 4; cx += step) {
              let innerSum = 0, innerCnt = 0;
              for (let dy = -half; dy <= half; dy += 2) {
                for (let dx = -half; dx <= half; dx += 2) {
                  innerSum += gray[(cy + dy) * w + (cx + dx)];
                  innerCnt++;
                }
              }
              const innerMean = innerSum / innerCnt;
              if (innerMean > 155) continue;

              const ringR = Math.max(10, Math.round(Math.min(w, h) * 0.036));
              let ringSum = 0, brightCount = 0;
              for (let a = 0; a < 8; a++) {
                const ang = (a * Math.PI) / 4;
                const rx = Math.min(w - 1, Math.max(0, Math.round(cx + Math.cos(ang) * ringR)));
                const ry = Math.min(h - 1, Math.max(0, Math.round(cy + Math.sin(ang) * ringR)));
                const rv = gray[ry * w + rx];
                ringSum += rv;
                if (rv - innerMean >= 38) brightCount++;
              }
              if (brightCount < 4) continue; // Exige papel branco ao redor do quadrado preto
              // Verifica os 4 sub-cantos internos para distinguir quadrado cheio de círculo/bolha marcada
              const ch = Math.max(2, Math.floor(half * 0.68));
              const cTL = gray[(cy - ch) * w + (cx - ch)];
              const cTR = gray[(cy - ch) * w + (cx + ch)];
              const cBL = gray[(cy + ch) * w + (cx - ch)];
              const cBR = gray[(cy + ch) * w + (cx + ch)];
              const subCornersDark = [cTL, cTR, cBL, cBR].filter(v => v <= innerMean + 45).length;
              const ringMean = ringSum / 8;
              const contrast = ringMean - innerMean;
              if (contrast < 40) continue;
              const cornerBias = z.name === 'br'
                ? (cx / w + cy / h) * 450
                : z.name === 'tl'
                  ? (-cx / w - cy / h) * 450
                  : z.name === 'tr'
                    ? (cx / w - cy / h) * 450
                    : (-cx / w + cy / h) * 450;
              const score = Math.min(120, contrast) * 0.35 + subCornersDark * 8 - innerMean * 0.15 + cornerBias;
              if (score > bestScore) {
                bestScore = score;
                bestContrast = contrast;
                bestInner = innerMean;
                bestX = cx;
                bestY = cy;
              }
            }
          }

          let sumX = 0, sumY = 0, cnt = 0;
          let minX = w, maxX = 0, minY = h, maxY = 0;
          const refR = Math.max(6, Math.round(win * 1.15));
          let minVal = 255, maxVal = 0;
          for (let dy = -refR; dy <= refR; dy++) {
            const yy = Math.min(h - 1, Math.max(0, bestY + dy));
            for (let dx = -refR; dx <= refR; dx++) {
              const xx = Math.min(w - 1, Math.max(0, bestX + dx));
              const v = gray[yy * w + xx];
              if (v < minVal) minVal = v;
              if (v > maxVal) maxVal = v;
            }
          }
          const cut = minVal + (maxVal - minVal) * 0.38;
          for (let dy = -refR; dy <= refR; dy++) {
            const yy = Math.min(h - 1, Math.max(0, bestY + dy));
            for (let dx = -refR; dx <= refR; dx++) {
              const xx = Math.min(w - 1, Math.max(0, bestX + dx));
              if (gray[yy * w + xx] <= cut) {
                sumX += xx; sumY += yy; cnt++;
                if (xx < minX) minX = xx; if (xx > maxX) maxX = xx;
                if (yy < minY) minY = yy; if (yy > maxY) maxY = yy;
              }
            }
          }
          const bw = Math.max(1, maxX - minX + 1);
          const bh = Math.max(1, maxY - minY + 1);
          const squareLike = Math.max(bw / bh, bh / bw) <= 2.3;
          const pt = cnt > 8 ? { x: sumX / cnt, y: sumY / cnt } : { x: bestX, y: bestY };
          const ok = bestContrast >= 36 && bestInner <= 145 && cnt >= 6 && squareLike;
          return { pt, ok };
        });

        const corners = results.map(r => r.pt);
        const allOk = results.every(r => r.ok);
        const topW = Math.hypot(corners[1].x - corners[0].x, corners[1].y - corners[0].y);
        const botW = Math.hypot(corners[3].x - corners[2].x, corners[3].y - corners[2].y);
        const leftH = Math.hypot(corners[2].x - corners[0].x, corners[2].y - corners[0].y);
        const rightH = Math.hypot(corners[3].x - corners[1].x, corners[3].y - corners[1].y);
        const avgW = (topW + botW) / 2;
        const avgH = (leftH + rightH) / 2;
        const geomOk = (
          corners[0].x < corners[1].x &&
          corners[2].x < corners[3].x &&
          corners[0].y < corners[2].y &&
          corners[1].y < corners[3].y &&
          avgW > w * 0.34 &&
          avgH > h * 0.38 &&
          Math.abs(topW - botW) / Math.max(1, avgW) < 0.28 &&
          Math.abs(leftH - rightH) / Math.max(1, avgH) < 0.28
        );
        return { corners, valid: allOk && geomOk };
      }

      function detectFourCorners(gray, w, h) {
        return detectFourCornersStrict(gray, w, h).corners;
      }

      function warpCardToCanvas(srcImgData, corners, dstW = 600, dstH = 840) {
        const dstPts = [
          { x: 28, y: 28 },
          { x: dstW - 28, y: 28 },
          { x: 28, y: dstH - 28 },
          { x: dstW - 28, y: dstH - 28 }
        ];
        const H = computeHomography(corners, dstPts);
        const out = new ImageData(dstW, dstH);
        if (!H) return out;
        const sw = srcImgData.width, sh = srcImgData.height;
        const sdata = srcImgData.data, ddata = out.data;

        for (let v = 0; v < dstH; v++) {
          for (let u = 0; u < dstW; u++) {
            const denom = H[6] * u + H[7] * v + H[8];
            const sx = (H[0] * u + H[1] * v + H[2]) / denom;
            const sy = (H[3] * u + H[4] * v + H[5]) / denom;
            const dIdx = (v * dstW + u) * 4;
            if (sx >= 0 && sx < sw - 1 && sy >= 0 && sy < sh - 1) {
              const x0 = sx | 0, y0 = sy | 0;
              const fx = sx - x0, fy = sy - y0;
              const i00 = (y0 * sw + x0) * 4;
              const i10 = i00 + 4;
              const i01 = i00 + sw * 4;
              const i11 = i01 + 4;
              const w00 = (1 - fx) * (1 - fy);
              const w10 = fx * (1 - fy);
              const w01 = (1 - fx) * fy;
              const w11 = fx * fy;
              ddata[dIdx]     = sdata[i00] * w00 + sdata[i10] * w10 + sdata[i01] * w01 + sdata[i11] * w11;
              ddata[dIdx + 1] = sdata[i00 + 1] * w00 + sdata[i10 + 1] * w10 + sdata[i01 + 1] * w01 + sdata[i11 + 1] * w11;
              ddata[dIdx + 2] = sdata[i00 + 2] * w00 + sdata[i10 + 2] * w10 + sdata[i01 + 2] * w01 + sdata[i11 + 2] * w11;
              ddata[dIdx + 3] = 255;
            } else {
              ddata[dIdx] = 255; ddata[dIdx + 1] = 255; ddata[dIdx + 2] = 255; ddata[dIdx + 3] = 255;
            }
          }
        }
        return out;
      }

      function samplePatchMean(imgData, cx, cy, rx, ry) {
        const w = imgData.width, h = imgData.height, d = imgData.data;
        let sum = 0, cnt = 0;
        const x0 = Math.max(0, Math.round(cx - rx)), x1 = Math.min(w - 1, Math.round(cx + rx));
        const y0 = Math.max(0, Math.round(cy - ry)), y1 = Math.min(h - 1, Math.round(cy + ry));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const idx = (y * w + x) * 4;
            sum += 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
            cnt++;
          }
        }
        return cnt ? sum / cnt : 255;
      }

      function sampleCircleMean(imgData, cx, cy, r) {
        const w = imgData.width, h = imgData.height, d = imgData.data;
        let sum = 0, cnt = 0;
        const r2 = r * r;
        const x0 = Math.max(0, Math.round(cx - r)), x1 = Math.min(w - 1, Math.round(cx + r));
        const y0 = Math.max(0, Math.round(cy - r)), y1 = Math.min(h - 1, Math.round(cy + r));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) {
              const idx = (y * w + x) * 4;
              const rr = d[idx], gg = d[idx + 1], bb = d[idx + 2];
              const lum = 0.299 * rr + 0.587 * gg + 0.114 * bb;
              const blueInkAware = 0.65 * rr + 0.35 * gg;
              sum += Math.min(lum, blueInkAware);
              cnt++;
            }
          }
        }
        return cnt ? sum / cnt : 255;
      }

      function analyzeWarpedCard(warpedImgData, cfg, forcedVersao = null) {
        // 1. Referência de preto nos 4 marcadores fiduciais e branco global no papel
        const brBlack = samplePatchMean(warpedImgData, 572, 812, 7, 7);
        const blackRef = (
          samplePatchMean(warpedImgData, 28, 28, 7, 7) +
          samplePatchMean(warpedImgData, 572, 28, 7, 7) +
          samplePatchMean(warpedImgData, 28, 812, 7, 7) +
          brBlack
        ) / 4;

        const whiteRef = Math.max(
          blackRef + 40,
          (
            samplePatchMean(warpedImgData, 300, 145, 30, 8) +
            samplePatchMean(warpedImgData, 300, 812, 30, 8)
          ) / 2
        );

        // Referência local no canto inferior direito para leitura robusta dos 2 quadradinhos
        const brLocalWhite = Math.max(
          brBlack + 35,
          samplePatchMean(warpedImgData, 528, 788, 22, 6)
        );
        const normDark = (val) => Math.max(0, Math.min(1.2, (whiteRef - val) / Math.max(25, whiteRef - blackRef)));
        const normDarkBR = (val) => Math.max(0, Math.min(1.2, (brLocalWhite - val) / Math.max(25, brLocalWhite - brBlack)));

        // 2. Leitura do núcleo (6x6 -> 12x12px) dos 2 quadrados ópticos (ignora a borda preta do quadrado branco!)
        const sq1Score = normDarkBR(samplePatchMean(warpedImgData, cfg.cal1X, cfg.calY, 4, 4));
        const sq2Score = normDarkBR(samplePatchMean(warpedImgData, cfg.cal2X, cfg.calY, 4, 4));
        const sq1Dark = sq1Score > 0.45;
        const sq2Dark = sq2Score > 0.45;

        let detectedVersao = 'V1';
        if (sq1Dark && !sq2Dark) detectedVersao = 'V1';
        else if (!sq1Dark && sq2Dark) detectedVersao = 'V2';
        else if (sq1Dark && sq2Dark) detectedVersao = 'V3';
        else detectedVersao = sq1Score >= sq2Score ? 'V1' : 'V2';

        const versao = forcedVersao || detectedVersao;
        const items = getRecItemsMeta(versao);
        const modelo = getModeloVersao(versao, items.length);
        const lay = getLayoutForModelo(modelo, cfg, items.length);

        const bubbles = [];
        const answers = items.map((it, idx) => {
          const col = lay.cols === 1 ? 0 : (idx < lay.rowsPerCol ? 0 : 1);
          const row = lay.cols === 1 ? idx : (idx < lay.rowsPerCol ? idx : idx - lay.rowsPerCol);
          const baseX = col === 0 ? lay.col1X : lay.col2X;
          const cy = lay.startY + row * lay.stepY;

          const scores = OMR_ALT_LABELS.map((_, aIdx) => {
            const cx = baseX + aIdx * lay.stepX;
            const lum = sampleCircleMean(warpedImgData, cx, cy, lay.r * 0.68);
            return normDark(lum);
          });

          bubbles.push({ baseX, cy, stepX: lay.stepX, r: lay.r, scores });

          const marked = [];
          scores.forEach((sc, aIdx) => {
            if (sc >= cfg.threshold) marked.push(aIdx);
          });

          if (marked.length === 1) return marked[0];
          if (marked.length >= 2) return 'DUPLA';
          return null;
        });

        return { versao, detectedVersao, modelo, sq1Dark, sq2Dark, answers, bubbles, items };
      }

      function abrirModalOMR(preselectedStudentKey = null) {
        const mc = document.getElementById('modal-content');
        if (mc) { mc.classList.remove('max-w-md'); mc.classList.add('max-w-3xl'); }
        omrState = {
          reEnvioStudentKey: preselectedStudentKey || null,
          step: 'capture', // 'capture' | 'corners' | 'verify'
          autoCapture: true,
          srcCanvas: null,
          srcImgData: null,
          corners: null,
          warpedImgData: null,
          versao: 'V1',
          detectedVersao: 'V1',
          sq1Dark: true,
          sq2Dark: false,
          answers: [],
          bubbles: [],
          items: [],
          checkedContents: {},
          alunoBusca: '',
          selectedStudentKey: preselectedStudentKey || (() => {
            const pend = getRecParticipantes().filter(al => {
              const st = getRecStudentStats(al);
              return !st.aprovado && !st.temCartaoLido;
            });
            return pend.length ? `${pend[0].turma}|${pend[0].nome}` : '';
          })(),
          showCalib: false
        };

        function recomputeConcludedContents() {
          const rec = garantirEstadoRecuperacao();
          const gab = rec.gabaritos[omrState.versao] || [];
          const recCfgOmr = garantirEstadoRecuperacao().config;
          const reqBase = omrState.versao === 'V1' ? Number(recCfgOmr.reqV1 || 1) : Number(recCfgOmr.reqV2V3 || 2);
          const map = {};
          REC_2026_CONTEUDOS.forEach(c => {
            const sub = omrState.items.filter(it => it.contentKey === c.key);
            if (!sub.length) { map[c.key] = false; return; }
            let hits = 0;
            sub.forEach(it => {
              if (typeof omrState.answers[it.idx] === 'number' && gab[it.idx] !== null && omrState.answers[it.idx] === gab[it.idx]) {
                hits++;
              }
            });
            map[c.key] = hits >= Math.min(sub.length, reqBase);
          });
          omrState.checkedContents = map;
        }

        function refineCornersAfterWarp(srcImgData, corners) {
          const w1 = warpCardToCanvas(srcImgData, corners, 600, 840);
          const targets = [{ x: 28, y: 28 }, { x: 572, y: 28 }, { x: 28, y: 812 }, { x: 572, y: 812 }];
          const H = computeHomography(corners, targets);
          if (!H) return w1;
          let moved = false;
          const refined = corners.map((c, idx) => {
            const t = targets[idx];
            let minV = 255, maxV = 0;
            for (let dy = -16; dy <= 16; dy++) {
              for (let dx = -16; dx <= 16; dx++) {
                const px = Math.min(599, Math.max(0, t.x + dx));
                const py = Math.min(839, Math.max(0, t.y + dy));
                const i = (py * 600 + px) * 4;
                const v = 0.299 * w1.data[i] + 0.587 * w1.data[i + 1] + 0.114 * w1.data[i + 2];
                if (v < minV) minV = v; if (v > maxV) maxV = v;
              }
            }
            if (maxV - minV < 35) return c;
            const cut = minV + (maxV - minV) * 0.35;
            let sx = 0, sy = 0, cnt = 0;
            for (let dy = -14; dy <= 14; dy++) {
              for (let dx = -14; dx <= 14; dx++) {
                const px = Math.min(599, Math.max(0, t.x + dx));
                const py = Math.min(839, Math.max(0, t.y + dy));
                const i = (py * 600 + px) * 4;
                const v = 0.299 * w1.data[i] + 0.587 * w1.data[i + 1] + 0.114 * w1.data[i + 2];
                if (v <= cut) { sx += px; sy += py; cnt++; }
              }
            }
            if (cnt < 25) return c;
            const cu = sx / cnt, cv = sy / cnt;
            if (Math.hypot(cu - t.x, cv - t.y) >= 1.5) {
              const den = H[6] * cu + H[7] * cv + H[8];
              moved = true;
              return { x: (H[0] * cu + H[1] * cv + H[2]) / den, y: (H[3] * cu + H[4] * cv + H[5]) / den };
            }
            return c;
          });
          if (moved) {
            omrState.corners = refined;
            return warpCardToCanvas(srcImgData, refined, 600, 840);
          }
          return w1;
        }

        function processFromCorners(forcedVersao = null) {
          const cfg = getOmrGridConfig();
          const warped = forcedVersao
            ? warpCardToCanvas(omrState.srcImgData, omrState.corners, 600, 840)
            : refineCornersAfterWarp(omrState.srcImgData, omrState.corners);
          const res = analyzeWarpedCard(warped, cfg, forcedVersao);
          omrState.warpedImgData = warped;
          omrState.versao = res.versao;
          omrState.detectedVersao = res.detectedVersao;
          omrState.sq1Dark = res.sq1Dark;
          omrState.sq2Dark = res.sq2Dark;
          omrState.answers = res.answers;
          omrState.bubbles = res.bubbles;
          omrState.items = res.items;
          recomputeConcludedContents();
          omrState.step = 'verify';
          renderOmrModal();
        }

        function loadSourceImage(imgOrVideo, width, height, preCorners = null) {
          stopOmrCamera();
          const maxW = 900;
          const scale = Math.min(1, maxW / width);
          const sw = Math.round(width * scale);
          const sh = Math.round(height * scale);
          const c = document.createElement('canvas');
          c.width = sw;
          c.height = sh;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(imgOrVideo, 0, 0, sw, sh);
          const imgData = ctx.getImageData(0, 0, sw, sh);
          const gray = new Uint8Array(sw * sh);
          const d = imgData.data;
          for (let i = 0, j = 0; i < d.length; i += 4, j++) {
            gray[j] = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
          }
          omrState.srcCanvas = c;
          omrState.srcImgData = imgData;
          const det = detectFourCornersStrict(gray, sw, sh);
          if (!det.valid && preCorners) {
            omrState.corners = preCorners.map(pt => ({ x: pt.x * scale, y: pt.y * scale }));
            processFromCorners(null);
            return;
          }
          omrState.corners = det.corners;
          if (!det.valid) {
            omrState.step = 'corners';
            toast('Ajuste os 4 cantos nos quadrados pretos antes de processar.', 'roxo');
            renderOmrModal();
          } else {
            processFromCorners(null);
          }
        }

        function drawVerifyCanvas() {
          const canvas = document.getElementById('omr-verify-canvas');
          if (!canvas || !omrState.warpedImgData) return;
          const ctx = canvas.getContext('2d');
          ctx.putImageData(omrState.warpedImgData, 0, 0);
          const cfg = getOmrGridConfig();
          const rec = garantirEstadoRecuperacao();
          const gab = rec.gabaritos[omrState.versao] || [];

          [
            { x: cfg.cal1X, y: cfg.calY, dark: omrState.sq1Dark },
            { x: cfg.cal2X, y: cfg.calY, dark: omrState.sq2Dark }
          ].forEach(sq => {
            ctx.strokeStyle = sq.dark ? '#10b981' : '#38bdf8';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(sq.x - 13, sq.y - 13, 26, 26);
          });

          omrState.items.forEach((it, idx) => {
            const b = omrState.bubbles[idx];
            if (!b) return;
            const ans = omrState.answers[idx];
            const key = gab[idx];
            const isCorrect = typeof ans === 'number' && key !== null && ans === key;
            const isNull = ans === null || ans === 'DUPLA';

            const bStep = b.stepX || cfg.bubbleStepX;
            const bRad = b.r || cfg.bubbleR;
            OMR_ALT_LABELS.forEach((_, aIdx) => {
              const cx = b.baseX + aIdx * bStep;
              const cy = b.cy;
              ctx.beginPath();
              ctx.arc(cx, cy, bRad, 0, Math.PI * 2);

              if (ans === aIdx) {
                ctx.strokeStyle = key === null ? '#38bdf8' : (isCorrect ? '#10b981' : '#ef4444');
                ctx.lineWidth = 3.2;
                ctx.stroke();
              } else if (isNull) {
                ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
                ctx.lineWidth = 1.5;
                ctx.stroke();
              } else if (key === aIdx && !isCorrect) {
                ctx.strokeStyle = 'rgba(16, 185, 129, 0.75)';
                ctx.setLineDash([3, 3]);
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.setLineDash([]);
              } else {
                ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
                ctx.lineWidth = 1;
                ctx.stroke();
              }
            });
          });
        }

        function drawCornersCanvas() {
          const canvas = document.getElementById('omr-corners-canvas');
          if (!canvas || !omrState.srcCanvas) return;
          canvas.width = omrState.srcCanvas.width;
          canvas.height = omrState.srcCanvas.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(omrState.srcCanvas, 0, 0);

          const pts = omrState.corners;
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          ctx.lineTo(pts[1].x, pts[1].y);
          ctx.lineTo(pts[3].x, pts[3].y);
          ctx.lineTo(pts[2].x, pts[2].y);
          ctx.closePath();
          ctx.stroke();

          const labels = ['SE', 'SD', 'IE', 'ID'];
          pts.forEach((pt, idx) => {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 18, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
            ctx.fill();
            ctx.strokeStyle = '#34d399';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(labels[idx], pt.x, pt.y);
          });
        }

        function renderOmrModal() {
          if (omrState.step === 'capture') {
            abrirModal(`
              <div class="space-y-3 text-white">
                <div class="flex items-center justify-between gap-2">
                  <div>
                    <h3 class="font-extrabold text-base">Leitor de Cartão-Resposta (OMR)</h3>
                    <p class="text-[11px] text-gray-400">Enquadre os 4 quadrados pretos dos cantos para captura automática ou envie uma foto.</p>
                  </div>
                  <button id="btn-omr-fechar" class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold">Fechar</button>
                </div>

                <div class="relative rounded-2xl overflow-hidden bg-black aspect-[3/4] max-h-[55vh] mx-auto flex items-center justify-center border border-white/15">
                  <video id="omr-video" autoplay playsinline muted class="w-full h-full object-cover"></video>
                  <canvas id="omr-live-overlay" class="pointer-events-none absolute inset-0 w-full h-full"></canvas>
                  <div class="pointer-events-none absolute inset-4 border-2 border-dashed border-emerald-400/50 rounded-xl">
                    <div class="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl"></div>
                    <div class="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr"></div>
                    <div class="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl"></div>
                    <div class="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br"></div>
                  </div>
                  <div id="omr-live-badge" class="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/70 text-[11px] font-bold text-amber-300 border border-white/15 whitespace-nowrap">
                    Procurando os 4 cantos...
                  </div>
                  <div id="omr-cam-status" class="hidden absolute inset-0 flex items-center justify-center bg-black/80 text-xs text-amber-300 p-4 text-center"></div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-2 text-xs bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                  <span class="font-bold text-gray-200">Captura automática ao detectar os 4 cantos</span>
                  <button id="btn-omr-autocap" class="px-3 py-1 rounded-lg font-extrabold text-[11px] ${omrState.autoCapture ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-gray-300'}">
                    ${omrState.autoCapture ? 'Ativada ✓' : 'Desativada'}
                  </button>
                </div>

                <div class="flex flex-wrap gap-2 justify-center">
                  <button id="btn-omr-capturar" class="flex-1 min-w-[160px] px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/20">
                    📸 Capturar Agora
                  </button>
                  <label class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer flex items-center gap-1.5">
                    <span>🖼️ Escolher Foto</span>
                    <input id="inp-omr-file" type="file" accept="image/*" class="hidden" />
                  </label>
                </div>
              </div>
            `);

            document.getElementById('btn-omr-fechar').onclick = () => fecharModal();
            document.getElementById('btn-omr-autocap').onclick = () => {
              omrState.autoCapture = !omrState.autoCapture;
              const b = document.getElementById('btn-omr-autocap');
              if (b) {
                b.textContent = omrState.autoCapture ? 'Ativada ✓' : 'Desativada';
                b.className = `px-3 py-1 rounded-lg font-extrabold text-[11px] ${omrState.autoCapture ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-gray-300'}`;
              }
            };

            const video = document.getElementById('omr-video');
            const camStatus = document.getElementById('omr-cam-status');
            const liveOverlay = document.getElementById('omr-live-overlay');
            const liveBadge = document.getElementById('omr-live-badge');

            const startLiveLoop = () => {
              if (omrLiveTimer) clearInterval(omrLiveTimer);
              const probeW = 300;
              const probeH = 400;
              const probeCanvas = document.createElement('canvas');
              probeCanvas.width = probeW;
              probeCanvas.height = probeH;
              const pCtx = probeCanvas.getContext('2d', { willReadFrequently: true });
              let stableHits = 0;
              let lastStableCorners = null;

              omrLiveTimer = setInterval(() => {
                if (!video || !video.videoWidth || !video.videoHeight || omrState.step !== 'capture') return;
                // Compute object-cover crop rectangle in video space
                const vw = video.videoWidth, vh = video.videoHeight;
                const boxRatio = 3 / 4;
                const vidRatio = vw / vh;
                let sx = 0, sy = 0, sw = vw, sh = vh;
                if (vidRatio > boxRatio) {
                  sw = vh * boxRatio;
                  sx = (vw - sw) / 2;
                } else {
                  sh = vw / boxRatio;
                  sy = (vh - sh) / 2;
                }

                pCtx.drawImage(video, sx, sy, sw, sh, 0, 0, probeW, probeH);
                const imgD = pCtx.getImageData(0, 0, probeW, probeH);
                const gray = new Uint8Array(probeW * probeH);
                const d = imgD.data;
                for (let i = 0, j = 0; i < d.length; i += 4, j++) {
                  gray[j] = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
                }

                const det = detectFourCornersStrict(gray, probeW, probeH);
                if (liveOverlay) {
                  liveOverlay.width = probeW;
                  liveOverlay.height = probeH;
                  const octx = liveOverlay.getContext('2d');
                  octx.clearRect(0, 0, probeW, probeH);
                  if (det.valid) {
                    const pts = det.corners;
                    octx.strokeStyle = '#10b981';
                    octx.lineWidth = 3;
                    octx.beginPath();
                    octx.moveTo(pts[0].x, pts[0].y);
                    octx.lineTo(pts[1].x, pts[1].y);
                    octx.lineTo(pts[3].x, pts[3].y);
                    octx.lineTo(pts[2].x, pts[2].y);
                    octx.closePath();
                    octx.stroke();
                    pts.forEach(pt => {
                      octx.beginPath();
                      octx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
                      octx.fillStyle = '#34d399';
                      octx.fill();
                    });
                  }
                }

                if (det.valid) {
                  const isSteady = lastStableCorners && det.corners.every((pt, idx) =>
                    Math.hypot(pt.x - lastStableCorners[idx].x, pt.y - lastStableCorners[idx].y) <= 12
                  );
                  stableHits = isSteady ? (stableHits + 1) : 1;
                  lastStableCorners = det.corners.map(pt => ({ x: pt.x, y: pt.y }));
                  if (liveBadge) {
                    liveBadge.textContent = omrState.autoCapture
                      ? `4 cantos detectados (${stableHits}/6) · Segure firme...`
                      : '4 cantos detectados ✓ Clique em Capturar';
                    liveBadge.className = 'pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-emerald-600/90 text-[11px] font-extrabold text-white border border-emerald-300 whitespace-nowrap';
                  }
                  if (omrState.autoCapture && stableHits >= 6) {
                    try { if (navigator.vibrate) navigator.vibrate(60); } catch (_) {}
                    // Capture cropped video region at high resolution using detected corners
                    const capC = document.createElement('canvas');
                    capC.width = Math.round(sw);
                    capC.height = Math.round(sh);
                    capC.getContext('2d').drawImage(video, sx, sy, sw, sh, 0, 0, capC.width, capC.height);
                    const scaledCorners = det.corners.map(pt => ({
                      x: pt.x * (capC.width / probeW),
                      y: pt.y * (capC.height / probeH)
                    }));
                    loadSourceImage(capC, capC.width, capC.height, scaledCorners);
                  }
                } else {
                  stableHits = 0;
                  lastStableCorners = null;
                  if (liveBadge) {
                    liveBadge.textContent = 'Alinhe os 4 quadrados pretos na moldura';
                    liveBadge.className = 'pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/70 text-[11px] font-bold text-amber-300 border border-white/15 whitespace-nowrap';
                  }
                }
              }, 180);
            };

            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
              navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1920 } },
                audio: false
              }).then(stream => {
                omrStream = stream;
                video.srcObject = stream;
                video.onloadedmetadata = () => startLiveLoop();
              }).catch(() => {
                if (camStatus) {
                  camStatus.classList.remove('hidden');
                  camStatus.textContent = 'Câmera indisponível neste navegador/permissão. Use "Escolher Foto" para enviar da galeria.';
                }
              });
            } else if (camStatus) {
              camStatus.classList.remove('hidden');
              camStatus.textContent = 'Câmera não suportada. Use "Escolher Foto" para enviar da galeria.';
            }

            document.getElementById('btn-omr-capturar').onclick = () => {
              if (!video || !video.videoWidth) {
                toast('Aguarde a câmera iniciar ou escolha uma foto.', 'erro');
                return;
              }
              const vw = video.videoWidth, vh = video.videoHeight;
              const boxRatio = 3 / 4;
              const vidRatio = vw / vh;
              let sx = 0, sy = 0, sw = vw, sh = vh;
              if (vidRatio > boxRatio) { sw = vh * boxRatio; sx = (vw - sw) / 2; }
              else { sh = vw / boxRatio; sy = (vh - sh) / 2; }
              const capC = document.createElement('canvas');
              capC.width = Math.round(sw);
              capC.height = Math.round(sh);
              capC.getContext('2d').drawImage(video, sx, sy, sw, sh, 0, 0, capC.width, capC.height);
              loadSourceImage(capC, capC.width, capC.height);
            };

            document.getElementById('inp-omr-file').onchange = (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const img = new Image();
              img.onload = () => {
                loadSourceImage(img, img.naturalWidth, img.naturalHeight);
                URL.revokeObjectURL(img.src);
              };
              img.src = URL.createObjectURL(file);
            };
            return;
          }

          if (omrState.step === 'corners') {
            abrirModal(`
              <div class="space-y-3 text-white">
                <div class="flex items-center justify-between gap-2">
                  <div>
                    <h3 class="font-extrabold text-base">Ajustar 4 Cantos (Marcadores)</h3>
                    <p class="text-[11px] text-gray-400">Arraste os círculos SE, SD, IE, ID exatamente para o centro dos 4 quadrados pretos.</p>
                  </div>
                  <button id="btn-omr-fechar" class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold">Fechar</button>
                </div>

                <div class="rounded-2xl overflow-hidden bg-black/50 border border-white/15 flex justify-center">
                  <canvas id="omr-corners-canvas" class="max-h-[58vh] w-auto touch-none cursor-crosshair"></canvas>
                </div>

                <div class="flex flex-wrap gap-2 justify-between">
                  <button id="btn-omr-voltar-cam" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold">Nova Foto</button>
                  <button id="btn-omr-processar-cantos" class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold">Processar Cartão ✓</button>
                </div>
              </div>
            `);
            drawCornersCanvas();
            document.getElementById('btn-omr-fechar').onclick = () => fecharModal();
            document.getElementById('btn-omr-voltar-cam').onclick = () => { omrState.step = 'capture'; renderOmrModal(); };
            document.getElementById('btn-omr-processar-cantos').onclick = () => processFromCorners(null);

            const canvas = document.getElementById('omr-corners-canvas');
            let dragIdx = -1;
            const getPos = (ev) => {
              const rect = canvas.getBoundingClientRect();
              const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
              const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
              return {
                x: (clientX - rect.left) * (canvas.width / rect.width),
                y: (clientY - rect.top) * (canvas.height / rect.height)
              };
            };
            const onDown = (ev) => {
              const p = getPos(ev);
              let best = -1, bestD = 55 * (canvas.width / 350);
              omrState.corners.forEach((c, i) => {
                const d = Math.hypot(c.x - p.x, c.y - p.y);
                if (d < bestD) { bestD = d; best = i; }
              });
              dragIdx = best;
            };
            const onMove = (ev) => {
              if (dragIdx < 0) return;
              ev.preventDefault();
              const p = getPos(ev);
              omrState.corners[dragIdx] = {
                x: Math.max(0, Math.min(canvas.width, p.x)),
                y: Math.max(0, Math.min(canvas.height, p.y))
              };
              drawCornersCanvas();
            };
            const onUp = () => { dragIdx = -1; };
            canvas.addEventListener('mousedown', onDown);
            canvas.addEventListener('mousemove', onMove);
            window.addEventListener('mouseup', onUp);
            canvas.addEventListener('touchstart', onDown, { passive: false });
            canvas.addEventListener('touchmove', onMove, { passive: false });
            window.addEventListener('touchend', onUp);
            return;
          }

          // Step: 'verify'
          const rec = garantirEstadoRecuperacao();
          const gab = rec.gabaritos[omrState.versao] || [];
          const cfg = getOmrGridConfig();
          let acertos = 0, erros = 0, nulas = 0;
          omrState.items.forEach((it, idx) => {
            const ans = omrState.answers[idx];
            const key = gab[idx];
            if (ans === null || ans === 'DUPLA') nulas++;
            else if (key !== null && ans === key) acertos++;
            else if (key !== null) erros++;
          });
          const gabPreenchido = gab.some(x => x !== null);
          const calPattern = `${omrState.sq1Dark ? '■' : '□'}${omrState.sq2Dark ? '■' : '□'}`;
          const todosAlunos = getRecParticipantes();
          const alunosPendentes = todosAlunos.filter(al => {
            const st = getRecStudentStats(al);
            if (omrState.reEnvioStudentKey && `${al.turma}|${al.nome}` === omrState.reEnvioStudentKey) return true;
            return !st.aprovado && !st.temCartaoLido;
          });
          const listaSelect = alunosPendentes.length > 0 ? alunosPendentes : todosAlunos;
          if (listaSelect.length && !listaSelect.some(al => `${al.turma}|${al.nome}` === omrState.selectedStudentKey)) {
            omrState.selectedStudentKey = `${listaSelect[0].turma}|${listaSelect[0].nome}`;
          }
          const valorItemPF = Number(rec.config.valorItemPF !== undefined ? rec.config.valorItemPF : 0.5);
          const metaPF = Number(rec.config.metaPF !== undefined ? rec.config.metaPF : 5.0);
          const pontosPF = Math.round(acertos * valorItemPF * 100) / 100;
          const maxPontosCard = Math.round(omrState.items.length * valorItemPF * 100) / 100;
          const faltaPF = Math.max(0, Math.round((metaPF - pontosPF) * 100) / 100);

          abrirModal(`
            <div class="space-y-3 text-white">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="font-extrabold text-base">Conferência Visual · <span class="text-emerald-300">${omrState.versao}</span> <span class="text-xs font-normal text-gray-400">(${calPattern})</span></h3>
                  <p class="text-[11px] text-gray-400">
                    ${gabPreenchido
                      ? `<strong class="text-emerald-300">${acertos} acertos</strong> · <strong class="text-rose-300">${erros} erros</strong> · <strong class="text-amber-300">${nulas} nulas/branco</strong> (de ${omrState.items.length})`
                      : `<span class="text-amber-300">Gabarito ${omrState.versao} ainda vazio — cadastre em "Gabaritos da Prova".</span>`}
                  </p>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  <button id="btn-omr-ajustar-cantos" class="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold">Ajustar Cantos</button>
                  <button id="btn-omr-nova-foto" class="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold">Nova Foto</button>
                  <button id="btn-omr-fechar" class="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold">Fechar</button>
                </div>
              </div>

              <!-- Identificação do estudante (somente pendentes, sem filtro) -->
              <div class="rounded-2xl bg-white/5 border border-amber-400/30 p-3 space-y-2">
                <div class="flex items-center justify-between gap-2 text-[11px] flex-wrap">
                  <span class="font-extrabold text-amarelo">Estudante deste cartão</span>
                  <span class="text-[10px] font-bold ${alunosPendentes.length ? 'text-emerald-300' : 'text-amber-300'}">
                    ${alunosPendentes.length ? `${alunosPendentes.length} pendente(s) para leitura` : 'Todos os pendentes já possuem cartão lançado ✓'}
                  </span>
                </div>
                <select id="sel-omr-aluno" class="w-full rounded-xl bg-black/40 border border-white/20 px-3 py-2 text-xs font-bold text-white outline-none">
                  ${listaSelect.map(al => {
                    const k = `${al.turma}|${al.nome}`;
                    const st = getRecStudentStats(al);
                    const tag = st.temCartaoLido ? ' (Cartão já lançado)' : (st.aprovado ? ' (Já aprovado)' : '');
                    return `<option value="${escapeHtml(k)}" ${omrState.selectedStudentKey === k ? 'selected' : ''}>${al.turma} — ${escapeHtml(al.nome)}${tag}</option>`;
                  }).join('')}
                </select>
              </div>

              ${omrState.showCalib ? (() => {
                const mod = getModeloVersao(omrState.versao, omrState.items.length);
                const is1c = mod === '1col10';
                const kStartY = is1c ? 'c1StartY' : (mod === '2col20' ? 'startY20' : 'startY40');
                const kStepY = is1c ? 'c1StepY' : (mod === '2col20' ? 'rowStepY20' : 'rowStepY40');
                return `
                <div class="rounded-2xl bg-black/40 border border-amber-400/30 p-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <label class="flex flex-col gap-1">Limiar escuro (${cfg.threshold.toFixed(2)})
                    <input type="range" min="0.20" max="0.65" step="0.02" value="${cfg.threshold}" data-cfg-key="threshold" class="inp-omr-cfg accent-amber-400" />
                  </label>
                  ${is1c ? `
                    <label class="flex flex-col gap-1">Coluna Central X (${cfg.c1X})
                      <input type="range" min="120" max="320" step="2" value="${cfg.c1X}" data-cfg-key="c1X" class="inp-omr-cfg accent-amber-400" />
                    </label>
                    <label class="flex flex-col gap-1">Passo bolha X (${cfg.c1StepX})
                      <input type="range" min="36" max="100" step="1" value="${cfg.c1StepX}" data-cfg-key="c1StepX" class="inp-omr-cfg accent-amber-400" />
                    </label>
                  ` : `
                    <label class="flex flex-col gap-1">Coluna 1 X (${cfg.col1X})
                      <input type="range" min="50" max="200" step="2" value="${cfg.col1X}" data-cfg-key="col1X" class="inp-omr-cfg accent-amber-400" />
                    </label>
                    <label class="flex flex-col gap-1">Coluna 2 X (${cfg.col2X})
                      <input type="range" min="300" max="460" step="2" value="${cfg.col2X}" data-cfg-key="col2X" class="inp-omr-cfg accent-amber-400" />
                    </label>
                    <label class="flex flex-col gap-1">Passo bolha X (${cfg.bubbleStepX})
                      <input type="range" min="30" max="75" step="1" value="${cfg.bubbleStepX}" data-cfg-key="bubbleStepX" class="inp-omr-cfg accent-amber-400" />
                    </label>
                  `}
                  <label class="flex flex-col gap-1">Início Y (${cfg[kStartY]})
                    <input type="range" min="110" max="300" step="2" value="${cfg[kStartY]}" data-cfg-key="${kStartY}" class="inp-omr-cfg accent-amber-400" />
                  </label>
                  <label class="flex flex-col gap-1">Passo linha Y (${cfg[kStepY]})
                    <input type="range" min="22" max="90" step="0.5" value="${cfg[kStepY]}" data-cfg-key="${kStepY}" class="inp-omr-cfg accent-amber-400" />
                  </label>
                </div>`;
              })() : ''}

              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-[11px] text-gray-400 mr-1">Versão:</span>
                ${['V1', 'V2', 'V3'].map(vk => `
                  <button data-omr-ver="${vk}" class="btn-omr-ver px-2.5 py-1 rounded-lg text-xs font-bold ${omrState.versao === vk ? 'bg-amarelo text-slate-950' : 'bg-white/10 text-gray-300'}">${vk}</button>
                `).join('')}
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div class="rounded-2xl bg-black/50 border border-white/15 p-2 flex items-center justify-center">
                  <canvas id="omr-verify-canvas" width="600" height="840" class="max-h-[45vh] w-auto rounded-xl"></canvas>
                </div>

                <div class="space-y-2 max-h-[45vh] overflow-y-auto pr-1">
                  ${omrState.items.map((it, idx) => {
                    const ans = omrState.answers[idx];
                    const key = gab[idx];
                    const ok = typeof ans === 'number' && key !== null && ans === key;
                    const isNull = ans === null || ans === 'DUPLA';
                    const rowCls = isNull ? 'border-amber-400/40 bg-amber-500/10' : (key === null ? 'border-white/10 bg-white/5' : (ok ? 'border-emerald-400/40 bg-emerald-500/10' : 'border-rose-400/40 bg-rose-500/10'));
                    return `
                      <div class="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl border ${rowCls}">
                        <div class="text-xs font-bold">
                          <span>${it.label}</span>
                          ${key !== null ? `<span class="text-[10px] text-gray-400 ml-1">(Gab: ${OMR_ALT_LABELS[key]})</span>` : ''}
                        </div>
                        <div class="flex gap-1">
                          ${OMR_ALT_LABELS.map((lbl, aIdx) => `
                            <button data-omr-item="${idx}" data-omr-alt="${aIdx}" class="btn-omr-edit px-2 py-0.5 rounded text-[11px] font-extrabold ${
                              ans === aIdx ? 'bg-sky-400 text-slate-950' : 'bg-black/30 text-gray-300 hover:bg-white/15'
                            }">${lbl}</button>
                          `).join('')}
                          <button data-omr-item="${idx}" data-omr-alt="null" class="btn-omr-edit px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            isNull ? 'bg-amber-400 text-slate-950' : 'bg-black/30 text-gray-400 hover:bg-white/15'
                          }">Nula</button>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>

              <div class="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div class="text-xs font-extrabold text-amber-300">
                      Prova Final: ${acertos} acerto(s) × 0,5 pt = <span class="text-white text-sm">${pontosPF.toFixed(1).replace('.', ',')} pts</span>
                      <span class="text-[11px] font-normal text-gray-400">(máx. ${maxPontosCard.toFixed(1).replace('.', ',')} pts)</span>
                    </div>
                    <div class="text-[11px] ${pontosPF >= metaPF - 0.001 ? 'text-emerald-300 font-bold' : 'text-amber-200'}">
                      ${pontosPF >= metaPF - 0.001 ? `Aprovado na Prova Final ✓ (atingiu ${metaPF.toFixed(1).replace('.', ',')} pts)` : `Faltam ${faltaPF.toFixed(1).replace('.', ',')} pt(s) para atingir ${metaPF.toFixed(1).replace('.', ',')} pts`}
                    </div>
                  </div>
                  <button id="btn-omr-calib-toggle" class="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-[10px] font-bold text-gray-400 border border-white/10">
                    ${omrState.showCalib ? 'Ocultar calibração avançada ▲' : '⚙️ Calibração avançada ▼'}
                  </button>
                </div>

                <div class="flex flex-wrap justify-end gap-2 pt-1">
                  <button id="btn-omr-aplicar" class="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold border border-white/15">
                    Salvar e Fechar ✓
                  </button>
                  <button id="btn-omr-aplicar-proximo" class="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow-lg shadow-emerald-500/20">
                    Salvar e Ler Próximo 📷
                  </button>
                </div>
              </div>
            </div>
          `);

          drawVerifyCanvas();

          document.getElementById('btn-omr-fechar').onclick = () => fecharModal();
          document.getElementById('btn-omr-nova-foto').onclick = () => { omrState.step = 'capture'; renderOmrModal(); };
          document.getElementById('btn-omr-ajustar-cantos').onclick = () => { omrState.step = 'corners'; renderOmrModal(); };
          document.getElementById('btn-omr-calib-toggle').onclick = () => { omrState.showCalib = !omrState.showCalib; renderOmrModal(); };



          document.querySelectorAll('.inp-omr-cfg').forEach(inp => {
            inp.oninput = () => {
              const c = getOmrGridConfig();
              c[inp.dataset.cfgKey] = parseFloat(inp.value);
              saveOmrGridConfig(c);
              processFromCorners(omrState.versao);
            };
          });

          document.querySelectorAll('.btn-omr-ver').forEach(b => {
            b.onclick = () => processFromCorners(b.dataset.omrVer);
          });

          document.querySelectorAll('.btn-omr-edit').forEach(b => {
            b.onclick = () => {
              const idx = Number(b.dataset.omrItem);
              const val = b.dataset.omrAlt === 'null' ? null : Number(b.dataset.omrAlt);
              omrState.answers[idx] = val;
              recomputeConcludedContents();
              renderOmrModal();
            };
          });

          document.getElementById('sel-omr-aluno').onchange = (e) => {
            omrState.selectedStudentKey = e.target.value;
          };

          const gerarFotoCompactaOMR = () => {
            try {
              if (!omrState.warpedImgData) return '';
              const tmp = document.createElement('canvas');
              tmp.width = omrState.warpedImgData.width;
              tmp.height = omrState.warpedImgData.height;
              tmp.getContext('2d').putImageData(omrState.warpedImgData, 0, 0);
              const outC = document.createElement('canvas');
              outC.width = 420;
              outC.height = 588;
              outC.getContext('2d').drawImage(tmp, 0, 0, 420, 588);
              return outC.toDataURL('image/jpeg', 0.68);
            } catch (e) { return ''; }
          };

          const salvarLeituraPF = () => {
            const rec2 = garantirEstadoRecuperacao();
            const k = omrState.selectedStudentKey;
            if (!k) { toast('Selecione um estudante.', 'erro'); return false; }
            if (!rec2.pfRegistros || typeof rec2.pfRegistros !== 'object') rec2.pfRegistros = {};
            const prev = rec2.pfRegistros[k] || {};
            const temPrevAberta = prev.notaAberta !== undefined && prev.notaAberta !== null && prev.notaAberta !== '';
            const notaAberta = temPrevAberta ? Number(prev.notaAberta) : null;
            const fotoDataUrl = gerarFotoCompactaOMR() || prev.fotoDataUrl || '';
            const totalComAberta = Math.round((pontosPF + (temPrevAberta ? notaAberta : 0)) * 100) / 100;
            rec2.pfRegistros[k] = {
              versao: omrState.versao,
              acertos,
              totalItens: omrState.items.length,
              notaEscaneada: pontosPF,
              notaAberta,
              pontos: totalComAberta,
              fotoDataUrl,
              fotoExpiraEm: '2027-01-01',
              updatedAt: Date.now()
            };
            rec2.updatedAt = Date.now();
            try {
              salvarEstado();
            } catch (err) {
              delete rec2.pfRegistros[k].fotoDataUrl;
              salvarEstado();
              toast('Nota salva (armazenamento cheio para foto).', 'info');
              return true;
            }
            toast(`Cartão e foto salvos até 01/01: ${acertos} ac. = ${pontosPF.toFixed(1).replace('.', ',')} pts!`, 'sucesso');
            return true;
          };

          document.getElementById('btn-omr-aplicar').onclick = () => {
            if (!salvarLeituraPF()) return;
            fecharModal();
            render();
          };

          const btnProx = document.getElementById('btn-omr-aplicar-proximo');
          if (btnProx) {
            btnProx.onclick = () => {
              if (!salvarLeituraPF()) return;
              const pend = getRecParticipantes().filter(al => {
                const st = getRecStudentStats(al);
                return !st.aprovado && !st.temCartaoLido;
              });
              omrState.reEnvioStudentKey = null;
              omrState.step = 'capture';
              omrState.srcCanvas = null;
              omrState.srcImgData = null;
              omrState.corners = null;
              omrState.warpedImgData = null;
              omrState.answers = [];
              omrState.bubbles = [];
              omrState.items = [];
              omrState.checkedContents = {};
              omrState.selectedStudentKey = pend.length ? `${pend[0].turma}|${pend[0].nome}` : '';
              renderOmrModal();
            };
          }
        }

        renderOmrModal();
      }
