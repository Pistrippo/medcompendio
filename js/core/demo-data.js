/**
 * Dati di anteprima estratti fedelmente dalle porzioni iniziali dei due Google Docs su Drive.
 * Vengono sostituiti integralmente dai documenti completi alla prima sincronizzazione.
 */
export const DEMO_DATA = {
  compendio: {
    title: 'Compendio di Medicina Clinica (Anteprima)',
    syncedAt: null,
    isDemo: true,
    sections: [
      {
        id: 'cardiologia',
        title: 'Cardiologia',
        level: 1,
        blocks: [],
        children: [
          {
            id: 'ip-esc-2022',
            title: 'Ipertensione Polmonare (IP) — Linee Guida ESC/ERS 2022',
            level: 2,
            blocks: [],
            children: [
              {
                id: 'ip-1-1',
                title: '1.1 Novità 2022 e definizioni emodinamiche',
                level: 4,
                blocks: [
                  {
                    type: 'paragraph',
                    text: 'Le definizioni emodinamiche di ipertensione polmonare (IP) si basano sul cateterismo cardiaco destro (CCdx) a riposo, ma la diagnosi finale e la classificazione devono integrare l\'intero contesto clinico.'
                  },
                  {
                    type: 'table',
                    rows: [
                      ['Definizione emodinamica', 'Criteri al CCdx', 'Note cliniche'],
                      ['Ipertensione polmonare (IP)', 'PAPm >20 mmHg a riposo', 'Basato sul limite superiore di normalità nei sani e sull\'impatto prognostico.'],
                      ['IP pre-capillare', 'PAPm >20 mmHg, PAWP ≤15 mmHg, RVP >2 UW', 'Tipica di IAP (Gruppo 1), Gruppo 3 e Gruppo 4.'],
                      ['IP post-capillare isolata (IpcPH)', 'PAPm >20 mmHg, PAWP >15 mmHg, RVP ≤2 UW', 'Tipica della IP associata a malattie del cuore sinistro (Gruppo 2).'],
                      ['IP combinata pre- e post-capillare (CpcPH)', 'PAPm >20 mmHg, PAWP >15 mmHg, RVP >2 UW', 'Significativa componente pre-capillare sovrapposta a LHD (Gruppo 2).'],
                      ['IP da sforzo', 'Pendenza PAPm/PC >3 mmHg/L/min tra riposo e sforzo', 'Non distingue tra pre- e post-capillare.']
                    ]
                  }
                ]
              },
              {
                id: 'ip-1-2',
                title: '1.2 Classificazione clinica (Gruppi 1–5)',
                level: 4,
                blocks: [
                  {
                    type: 'list_item',
                    nesting: 0,
                    text: 'Gruppo 1 — Ipertensione arteriosa polmonare (IAP)'
                  },
                  {
                    type: 'list_item',
                    nesting: 0,
                    text: 'Gruppo 2 — IP associata a malattie del cuore sinistro (IP-LHD)'
                  },
                  {
                    type: 'list_item',
                    nesting: 0,
                    text: 'Gruppo 3 — IP associata a malattia polmonare e/o ipossiemia'
                  },
                  {
                    type: 'list_item',
                    nesting: 0,
                    text: 'Gruppo 4 — IP associata ad ostruzione dell\'arteria polmonare (IPCTE)'
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  farmaci: {
    title: 'Farmaci (Anteprima)',
    syncedAt: null,
    isDemo: true,
    sections: [
      {
        id: 'area-cv-ema',
        title: '1. Area Cardiovascolare ed Ematologica',
        level: 1,
        blocks: [
          {
            type: 'list_item',
            nesting: 0,
            text: '🔴 Controindicazione assoluta (Paragrafo 4.3 RCP)'
          },
          {
            type: 'list_item',
            nesting: 0,
            text: '🟠 Non raccomandato / Escluso / Avvertenza o cautela specifica (Paragrafi 4.2, 4.4–4.6 RCP, Linee Guida ESC o Nota AIFA 97)'
          },
          {
            type: 'list_item',
            nesting: 0,
            text: '⚪ Non riportato nel Paragrafo 4.3 / Non applicabile (N.A.)'
          }
        ],
        children: [
          {
            id: 'anticoagulanti',
            title: '1.1 Anticoagulanti',
            level: 2,
            blocks: [],
            children: [
              {
                id: 'nao-comuni',
                title: '1.1.1 Controindicazioni assolute comuni a tutti i 4 NAO (Par. 4.3 RCP)',
                level: 3,
                blocks: [
                  {
                    type: 'table',
                    rows: [
                      ['Controindicazione assoluta comune', 'Dettaglio clinico ed eccezioni RCP'],
                      ['🔴 Ipersensibilità', 'Ipersensibilità al principio attivo o a uno qualsiasi degli eccipienti.'],
                      ['🔴 Sanguinamento attivo', 'Sanguinamento attivo clinicamente significativo.'],
                      ['🔴 Altro anticoagulante concomitante', 'Uso concomitante di ENF, EBPM, fondaparinux o altri anticoagulanti orali (salvo eccezioni RCP).']
                    ]
                  }
                ]
              },
              {
                id: 'nao-confronto',
                title: '1.1.2 Confronto delle differenze tra i 4 NAO per ambito clinico',
                level: 3,
                blocks: [
                  {
                    type: 'table',
                    rows: [
                      ['Ambito clinico', 'Dabigatran (Pradaxa)', 'Apixaban (Eliquis)', 'Rivaroxaban (Xarelto)', 'Edoxaban (Lixiana)'],
                      ['Funzione renale', '🔴 Controindicato (4.3): adulti CrCl < 30 mL/min.', '🟠 Non raccomandato (4.4): adulti CrCl < 15 mL/min o dialisi.', '🟠 Non raccomandato (4.4): CrCl < 15 mL/min.', '🟠 Non raccomandato (4.4): CrCl < 15 mL/min o dialisi.'],
                      ['Gravidanza e allattamento', '⚪ Non in par. 4.3. 🟠 Non usare se non chiaramente necessario.', '⚪ Non in par. 4.3. 🟠 Preferibile evitare a scopo precauzionale.', '🔴 Controindicato (4.3): gravidanza e allattamento.', '🔴 Controindicato (4.3): gravidanza e allattamento.'],
                      ['Ipertensione severa non controllata', '⚪ Non in par. 4.3.', '⚪ Non in par. 4.3.', '⚪ Non in par. 4.3 (fattore di rischio par. 4.4).', '🔴 Controindicato (4.3): ipertensione severa non controllata.']
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};
