# Registo de alterações

## v1.8.0 — 2026-12-27
- **HC e exame objetivo**: nova secção com história clínica e exame objetivo de 12 regiões (ombro, punho, mão e dedos, coluna lombar, pubalgia, adutores, coxa anterior e posterior, joelho, tornozelo, Aquiles e pé), a partir dos documentos do autor, com pesquisa no texto e ligação às questões da região
- Sem figuras de terceiros (o algoritmo do ombro foi refeito em tabela)
- Teste de fumo cobre a nova secção

## v1.7.0 — 2026-12-20
- **Atlas 3D — mapa de dermátomos**: ao selecionar uma raiz nervosa (L4, L5, S1, C5, C6, C7) aparece um mapa esquemático do membro (vistas anterior e posterior) com o dermátomo destacado, os vizinhos em tom suave, o ponto-chave sensitivo assinalado e o músculo-chave e o reflexo (pontos e músculos-chave ISNCSCI, ASIA/ISCoS). Desenho original
- **Ligação questão → Atlas 3D**: depois de responder, as questões de regiões com modelo 3D mostram “Ver no Atlas 3D: <estrutura>”, que abre o atlas com essa estrutura já selecionada (ligação por técnica associada e palavras-chave da resposta/enunciado; cerca de 80 % das questões dessas regiões)
- Palavra-chave “femoroacetabular” no acetábulo (melhora a ligação das questões de FAI)
- Correção: botões secundários ilegíveis no modo escuro
- Testes: mapa de dermátomos e ligação questão → atlas no teste de fumo; validação dos dermátomos

## v1.6.0 — 2026-12-17
- **Atlas 3D — coluna**: pars interarticularis de L5 isolada (com vista oblíqua “cão escocês”) e raízes nervosas esquemáticas L4, L5, S1 e C5, C6, C7, com dermátomo, miótomo e reflexo; nova camada “Raízes nervosas”
- 7 novos casos de localização (espondilólise do bowler, radiculopatias L4/L5/S1 e C5/C6/C7, “stinger”)
- Legendas e toques ancorados na superfície das estruturas: o lábrum, o ligamento anular, os nervos e outras estruturas em anel/curvas deixam de ter a legenda “no vazio”
- **Exportar/importar progresso** (rodapé do início): código de texto para copiar e colar noutro telemóvel ou no computador, sem rede

## v1.5.0 — 2026-12-16
- **Atlas 3D completo**: 6 novas regiões no mesmo formato das primeiras (ossos/músculos reais do BodyParts3D, camadas, vistas, legendas, quiz de localização)
- **Anca e virilha** (22 estruturas, 15 casos): acetábulo, EIAS, púbis/sínfise, tuberosidade isquiática, sacro, cabeça/colo do fémur, grande trocânter, lábrum, ligamento inguinal, iliopsoas, adutores, glúteos, piriforme…
- **Coxa** (17 estruturas, 12 casos): quadricípite (4 ventres), isquiotibiais (4), adutores (4), sartório e BIT, com cores por grupo
- **Cotovelo** (22 estruturas, 14 casos): epicôndilos, olecrânio, cabeça do rádio, LCU, complexo lateral, ligamento anular, nervo cubital, ECRB, massa flexora-pronadora, bicípite distal…
- **Punho e mão** (31 estruturas, 16 casos): todos os ossos do carpo, metacarpos e falanges, retináculo dos flexores, TFCC, escafossemilunar, LCU do polegar, nervo mediano, De Quervain, ECU, polias…
- **Coluna lombar** (12 estruturas, 12 casos): L1–L5, sacro, discos L4-L5 e L5-S1, sacroilíaca, multífido, eretores, quadrado lombar, psoas
- **Coluna cervical** (21 estruturas, 13 casos): occipital, atlas, áxis/odontoide, C3–C7, discos C5-C6 e C6-C7, ligamento transverso, 1.ª costela, ECM, trapézio, escalenos, longo do pescoço…
- Ligação das estruturas às técnicas animadas (FADIR, FABER, Lasègue, Spurling, Phalen, Finkelstein) e às questões da mesma região
- Quiz 3D misto passa a sortear casos das 9 regiões

## v1.4.0 — 2026-12-16
- **Atlas 3D com anatomia real**: ossos e músculos derivados do BodyParts3D (CC BY-SA 2.1 JP), recortados e simplificados; modelos carregados só quando se abre cada região
- Ligamentos, meniscos e lábrum (ausentes no BodyParts3D) redesenhados e ajustados às superfícies dos ossos reais (assinalados como “esquemático”)
- **Joelho** remodelado (20 estruturas; novos: semimembranoso, gastrocnémio) e 20 casos
- **Ombro** novo: 16 estruturas (acrómio, glenoide, coracoide, lábrum, coifa, deltoide, longa porção do bicípite, ligamentos AC/CC/coracoacromial) e 16 casos (Bankart, Hill-Sachs, SLAP, Rockwood…)
- **Tornozelo e pé** novo: 22 estruturas (LPAA, LPC, LPAP, deltoide, sindesmose, Lisfranc, fáscia plantar, Aquiles, peroneais, tibial posterior, 5.º metatarso…) e 17 casos
- Quiz 3D por região e **Quiz 3D misto**; melhor resultado guardado por região

## v1.3.0 — 2026-12-16
- **Atlas 3D do joelho** (joelho direito, modelo esquemático desenhado por código): rodar, zoom, vistas anterior/medial/lateral/posterior/planalto
- 18 estruturas selecionáveis (ossos, ligamentos, meniscos, tendões) com anatomia, mecanismo de lesão, técnica de exame associada e questões relacionadas
- Dissecção por camadas, ocultar/isolar estruturas e legendas
- **Quiz 3D**: 10 questões por sessão — casos clínicos em que se toca na estrutura lesada no modelo (18 casos) + localização direta
- three.js r158 incluído localmente (funciona offline)

## v1.2.0 — 2026-12-16
- Versão para computador (Electron): Windows (instalador e portátil), Mac (.dmg) e Linux (AppImage), com a mesma app offline
- Lembrete diário por notificação do sistema no computador; a app fica na bandeja e arranca com o sistema enquanto o lembrete estiver ativo
- Release única com APK + instaladores de computador

## v1.1.0 — 2026-12-14
- 3420 questões (105 redigidas + 3315 geradas de 157 lesões, 19 técnicas, 19 imagens)
- Desafio diário de 20 questões, sequência de dias e leitura guiada de 30 min
- Lembrete diário por notificação; evento recorrente no Google Calendar
- Suporte diagnóstico em cada questão (imagem de eleição, aspeto normal e lesionado)
- Ecografia esquemática normal vs patológico; questões com imagens
- Clase Taller (7 temas)
- Ícones SVG (Lucide) e ícone adaptativo; assinatura fixa para atualizar por cima

## v1.0.0 — 2026-12-13
- Primeira versão: 89 questões, mecanismos de lesão, 19 técnicas animadas
