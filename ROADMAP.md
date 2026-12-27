# Plano de melhorias (prioridade de cima para baixo)

## Próximas
- [ ] **Atlas 3D — fase 4**: animação de mecanismos de lesão (pivot-shift, valgo, inversão); plano da sonda ecográfica sobre o modelo ao lado da imagem eco. (Mapa de dermátomos 2D feito na v1.7.0; falta acrescentar L2, L3, C8 e T1 e, um dia, pintar o dermátomo sobre um membro 3D.)
- [ ] Atlas 3D: substituir os ligamentos esquemáticos por malhas reais se surgir uma fonte aberta com ligamentos (o BodyParts3D não os inclui; os modelos do Z-Anatomy não estão no repositório público).
- [ ] Atlas 3D: mais casos de localização (canto posterolateral, raízes meniscais, plica, gordura de Hoffa) (A ligação questão → estrutura 3D foi feita na v1.7.0 por palavras-chave; falta afinar casos ambíguos, p. ex. “tennis leg” no tornozelo, e acrescentar `estrutura3d` explícito onde a heurística falha.)
- [ ] **Meu atlas**: o utilizador importa/fotografa as suas próprias imagens ecográficas (guardadas só no telemóvel, IndexedDB), marca normal/patológico + estrutura + diagnóstico, e a app gera questões com elas. Aviso de anonimização.
- [ ] **Referências às figuras dos livros** em cada questão/imagem (ex.: “ver Iriarte & Pedret, Fig. 20-7, p. 372”) — só número de figura e página, sem copiar a imagem.
- [ ] **Repetição espaçada** (Leitner/SM-2) para o desafio diário em vez de “últimos erros”.
- [ ] Estatísticas: gráfico de evolução semanal por região e por tipo.
- [ ] Mais técnicas animadas: pivot shift, gaveta posterior/Godfrey, dial test, O’Brien, Speed, Ober, Thomas, Noble, Windlass, Mulder, Kleiger, Askling H-test, single-leg decline squat, squeeze test dos adutores.
- [ ] Mais imagens ecográficas esquemáticas: LCM, bursa SASD, longa porção do bicípite, epicondilite lateral, quisto de Baker, Morton, Osgood, menisco (extrusão), hematoma muscular em fases.
- [ ] Novos temas de Clase Taller: anca/FAI, dor inguinal (Doha), concussão (SCAT6), cotovelo do lançador, coluna lombar do adolescente, morte súbita/ECG do atleta.
- [ ] Mais lesões na BASE (cardiologia do desporto, para a rotação na CUF; desporto adaptado; pediatria).
- [ ] Modo escuro manual e tamanho de letra ajustável.

## A verificar
- HC/EO mão: posição do stress em valgo do LCU do polegar (documento: 10°; referência habitual: 0° e 30°)
- HC/EO lombar: confirmar os itens assinalados com * na história clínica

## Feito
- Secção HC e exame objetivo por região (v1.8.0)
- v1.7.0 — mapa de dermátomos ao selecionar uma raiz no Atlas 3D; botão “Ver no Atlas 3D” no feedback das questões; botões secundários legíveis no modo escuro.
- v1.6.0 — pars interarticularis e raízes nervosas (L4–S1, C5–C7) no Atlas 3D; legendas na superfície; exportar/importar progresso.
- v1.5.0 — Atlas 3D completo: + anca/virilha, coxa, cotovelo, punho/mão, coluna lombar e cervical (125 novas estruturas, 82 casos).
- v1.4.0 — Atlas 3D com ossos/músculos reais (BodyParts3D): joelho, ombro, tornozelo e pé; quiz 3D por região e misto.
- v1.3.0 — Atlas 3D do joelho (18 estruturas, camadas, vistas) e Quiz 3D de localização.
- v1.2.0 — versão para computador (Windows, Mac, Linux) com lembrete na bandeja.
- v1.1.0 — 3420 questões, desafio diário, leitura 30 min, lembretes, ecografia, suporte diagnóstico, Clase Taller, ícones SVG, assinatura fixa.
