/* MedDesp Quiz — Atlas 3D (joelho, ombro, tornozelo/pé, anca/virilha, coxa, cotovelo, punho/mão e colunas lombar e cervical; membros do lado direito).
 * Ossos e músculos: geometria real derivada de BodyParts3D, (c) 2008 Life Science Integrated Database Center,
 * licença CC BY-SA 2.1 Japão (ficheiros em js/modelos/, carregados a pedido).
 * Ligamentos, meniscos, lábruns, nervos e fibrocartilagem triangular (ausentes no BodyParts3D): desenhados por código e ajustados às superfícies dos ossos reais.
 * Eixos: y = proximal, x = medial (+) / lateral (−), z = anterior (+) / posterior (−). 1 unidade = 35 mm. */
(function () {
  const COR = { ossos: 0xe8dcc0, ligamentos: 0x8fb8d6, cartilagem: 0xc9e4ea, musculos: 0xc97b6b, tendao: 0xe2b867, nervos: 0xf2c94c, isquio: 0xa95a55, adut: 0xd99a80 };

  const E_JOELHO = [
    { id: 'femur', nome: 'Fémur distal (côndilos)', camada: 'ossos', kw: ['côndilo femoral', 'osteocondr', 'fémur distal'],
      desc: 'Côndilos medial e lateral articulam com o planalto tibial; a tróclea anterior recebe a rótula. A chanfradura intercondiliana aloja os ligamentos cruzados.',
      lesao: 'Contusão óssea do côndilo lateral (com o planalto posterolateral) é o padrão típico do pivot-shift na rotura aguda do LCA; osteocondrite dissecante no côndilo medial (face lateral) no adolescente.' },
    { id: 'tibia', nome: 'Tíbia proximal (planalto)', camada: 'ossos', kw: ['planalto tibial', 'Segond', 'tíbia proximal'],
      desc: 'Planalto medial côncavo e lateral convexo; as espinhas tibiais dão inserção aos cruzados e às raízes dos meniscos.',
      lesao: 'Fratura de Segond (avulsão da margem lateral do planalto): sinal radiográfico fortemente associado a rotura do LCA. Fraturas do planalto em traumatismos de alta energia.' },
    { id: 'tuberosidade', nome: 'Tuberosidade anterior da tíbia', camada: 'ossos', kw: ['Osgood', 'tuberosidade'],
      desc: 'Inserção distal do tendão rotuliano; apófise de tração até ao fecho da fise.',
      lesao: 'Osgood-Schlatter: apofisite por tração em adolescentes com saltos e sprints repetidos (dor localizada e proeminência da tuberosidade).' },
    { id: 'fibula', nome: 'Cabeça do perónio', camada: 'ossos', kw: ['cabeça do perónio', 'nervo peroneal'],
      desc: 'Inserção do LCL e do bicípite femoral; o nervo peroneal comum contorna o colo.',
      lesao: 'Avulsão da cabeça do perónio (“arcuate sign”) indica lesão do canto posterolateral; risco de neuropraxia do peroneal comum.' },
    { id: 'rotula', nome: 'Rótula', camada: 'ossos', kw: ['rótula', 'patelofemoral', 'luxação da rótula'],
      desc: 'Maior sesamoide do corpo; aumenta o braço de alavanca do quadricípite. Articula com a tróclea femoral.',
      lesao: 'Dor patelofemoral (sobrecarga), luxação lateral aguda (rotação interna do fémur sobre o pé fixo, com valgo) e fratura por impacto direto.' },
    { id: 'lca', esq: 1, nome: 'Ligamento cruzado anterior (LCA)', camada: 'ligamentos', tec: 'lachman', kw: ['LCA', 'cruzado anterior'],
      desc: 'Da face medial do côndilo lateral (posterior) à área intercondiliana anterior da tíbia. Trava a translação anterior e a rotação interna da tíbia.',
      lesao: 'Sem contacto: desaceleração, mudança de direção ou receção de salto com valgo dinâmico e rotação, pé fixo. Estalido, incapacidade de continuar e hemartrose em poucas horas.' },
    { id: 'lcp', esq: 1, nome: 'Ligamento cruzado posterior (LCP)', camada: 'ligamentos', kw: ['LCP', 'cruzado posterior'],
      desc: 'Da face lateral do côndilo medial (anterior) à face posterior da tíbia. Principal estabilizador contra a translação posterior.',
      lesao: 'Impacto na face anterior da tíbia com joelho fletido (“dashboard”) ou queda sobre o joelho fletido com o pé em flexão plantar. Gaveta posterior e sinal de Godfrey.' },
    { id: 'lcm', esq: 1, nome: 'Ligamento colateral medial (LCM)', camada: 'ligamentos', tec: 'valgo', kw: ['LCM', 'colateral medial'],
      desc: 'Do epicôndilo medial à tíbia, cerca de 5–7 cm abaixo da interlinha (feixe superficial). Restringe o valgo, sobretudo a 30° de flexão.',
      lesao: 'Força em valgo (golpe na face lateral do joelho). Laxidez a 30° = lesão isolada; laxidez também a 0° sugere lesão associada (cruzados/cápsula posteromedial).' },
    { id: 'lcl', esq: 1, nome: 'Ligamento colateral lateral (LCL)', camada: 'ligamentos', kw: ['LCL', 'colateral lateral', 'canto posterolateral'],
      desc: 'Cordão do epicôndilo lateral à cabeça do perónio, extracapsular. Restringe o varo; faz parte do canto posterolateral.',
      lesao: 'Força em varo (golpe na face medial) ou hiperextensão com varo. Lesões isoladas são raras: procurar lesão do canto posterolateral e dos cruzados.' },
    { id: 'lpfm', esq: 1, nome: 'Ligamento patelofemoral medial (LPFM)', camada: 'ligamentos', kw: ['LPFM', 'patelofemoral medial', 'luxação da rótula'],
      desc: 'Da região entre o tubérculo adutor e o epicôndilo medial ao bordo medial da rótula. Principal restritor passivo da translação lateral da rótula (0–30°).',
      lesao: 'Rompe-se em quase todas as luxações laterais agudas da rótula; contusões ósseas na faceta medial da rótula e no côndilo lateral.' },
    { id: 'mm', esq: 1, nome: 'Menisco medial', camada: 'cartilagem', tec: 'mcmurray', kw: ['menisco medial'],
      desc: 'Em forma de “C”, aderente à cápsula e ao LCM — menos móvel e mais vulnerável. Distribui carga e contribui para a estabilidade anteroposterior.',
      lesao: 'Rotação com o joelho fletido em carga; roturas degenerativas no corno posterior. Na laxidez crónica do LCA aumenta o risco de rotura do menisco medial.' },
    { id: 'ml', esq: 1, nome: 'Menisco lateral', camada: 'cartilagem', tec: 'thessaly', kw: ['menisco lateral'],
      desc: 'Quase circular (“O”) e mais móvel; separado do LCL pelo tendão do popliteu.',
      lesao: 'Associado com frequência à rotura aguda do LCA. Menisco discoide lateral em crianças (estalidos, bloqueio).' },
    { id: 'quadricipital', nome: 'Quadricípite e tendão quadricipital', camada: 'musculos', kw: ['tendão quadricipital', 'quadricipital'],
      desc: 'União dos quatro ventres do quadricípite no polo superior da rótula; mecanismo extensor.',
      lesao: 'Rotura por contração excêntrica brusca (tropeço, receção) sobretudo depois dos 40 anos: gap suprapatelar e incapacidade de extensão ativa.' },
    { id: 'rotuliano', nome: 'Tendão rotuliano', camada: 'musculos', cor: 'tendao', esq: 1, kw: ['rotuliano', 'patelar', 'jumper'],
      desc: 'Do polo inferior da rótula à tuberosidade anterior da tíbia; transmite a força do quadricípite.',
      lesao: 'Tendinopatia (“joelho do saltador”) no polo inferior da rótula por carga repetida de salto; dor proporcional à carga (ex.: single-leg decline squat).' },
    { id: 'bit', nome: 'Banda iliotibial', camada: 'musculos', kw: ['iliotibial', 'Noble', 'Ober'],
      desc: 'Espessamento da fáscia lata que termina no tubérculo de Gerdy (tíbia anterolateral); passa sobre o epicôndilo lateral.',
      lesao: 'Síndrome da banda iliotibial em corredores e ciclistas: dor lateral por compressão/fricção perto dos 20–30° de flexão (teste de Noble).' },
    { id: 'pata', nome: 'Pata de ganso (sartório, grácil, semitendinoso)', camada: 'musculos', kw: ['pata de ganso', 'anserin'],
      desc: 'Inserção conjunta na face anteromedial da tíbia, abaixo da interlinha e superficial ao LCM distal. Fletores e rotadores internos.',
      lesao: 'Tendinopatia/bursite anserina: dor anteromedial cerca de 5 cm abaixo da interlinha, frequente em corredores e na gonartrose.' },
    { id: 'biceps', nome: 'Bicípite femoral', camada: 'musculos', kw: ['bicípite femoral', 'isquiotibiais'],
      desc: 'Insere-se na cabeça do perónio junto ao LCL; flexor do joelho e rotador externo da tíbia. Componente do canto posterolateral.',
      lesao: 'Avulsão distal com lesões do canto posterolateral; o ventre da longa porção é o local mais frequente de lesão dos isquiotibiais em sprint.' },
    { id: 'popliteu', nome: 'Popliteu (músculo e tendão)', camada: 'musculos', kw: ['popliteu', 'dial test'],
      desc: 'Do côndilo lateral (intra-articular) à face posterior da tíbia. “Destranca” o joelho (rotação interna da tíbia) no início da flexão; estabilizador posterolateral.',
      lesao: 'Lesão do canto posterolateral (hiperextensão + varo): dial test positivo a 30° (lesão isolada) e a 30° e 90° (associada ao LCP).' },
    { id: 'semimembranoso', nome: 'Semimembranoso', camada: 'musculos', kw: ['semimembranoso', 'isquiotibiais'],
      desc: 'Isquiotibial medial profundo; insere-se na face posteromedial da tíbia e reforça a cápsula posteromedial (ligamento poplíteo oblíquo).',
      lesao: 'Tendinopatia da inserção distal (dor posteromedial); o quisto de Baker forma-se entre o semimembranoso e a cabeça medial do gastrocnémio.' },
    { id: 'gastrocnemio', nome: 'Gastrocnémio (cabeças medial e lateral)', camada: 'musculos', kw: ['gastrocnémio', 'tennis leg', 'gémeo'],
      desc: 'Cabeças com origem nos côndilos femorais; cruza joelho e tornozelo (flexor do joelho e flexor plantar).',
      lesao: '“Tennis leg”: rotura da junção miotendinosa da cabeça medial com o joelho em extensão e dorsiflexão súbita (dor “como uma pedrada” na barriga da perna).' }
  ];

  /* Casos clínicos para o quiz de localização: o utilizador toca na estrutura. */
  const CASOS_JOELHO = [
    { p: 'Futebolista de 22 anos: desaceleração e mudança de direção com o pé fixo, ouviu um estalido e não conseguiu continuar. Derrame volumoso em 2 h. Toque na estrutura mais provavelmente lesada.', alvo: 'lca' },
    { p: 'Motociclista bate com a face anterior da tíbia contra o depósito com o joelho fletido. Sinal de Godfrey positivo. Toque na estrutura lesada.', alvo: 'lcp' },
    { p: 'Defesa leva uma entrada na face lateral do joelho em apoio. Dor na face medial e abertura em valgo a 30°, estável a 0°. Toque no ligamento lesado.', alvo: 'lcm' },
    { p: 'Golpe na face medial do joelho em apoio; dor lateral e abertura em varo a 30°. Toque no ligamento lesado.', alvo: 'lcl' },
    { p: 'Agachamento com rotação em carga; dor na interlinha medial e McMurray positivo com rotação externa da tíbia. Toque na estrutura lesada.', alvo: 'mm' },
    { p: 'Na rotura aguda do LCA, qual dos meniscos se lesa com mais frequência? Toque nele.', alvo: 'ml' },
    { p: 'Ginasta de 16 anos: primeira luxação lateral da rótula, que reduziu espontaneamente. Toque no principal estabilizador medial que quase sempre se rompe.', alvo: 'lpfm' },
    { p: 'Voleibolista com dor no polo inferior da rótula que agrava com saltos e com o single-leg decline squat. Toque na estrutura afetada.', alvo: 'rotuliano' },
    { p: 'Corredor de fundo com dor lateral que surge após alguns km e aumenta a descer; teste de Noble positivo. Toque na estrutura envolvida.', alvo: 'bit' },
    { p: 'Corredora de 50 anos com dor anteromedial cerca de 5 cm abaixo da interlinha, sem derrame. Toque na estrutura envolvida.', alvo: 'pata' },
    { p: 'Rapaz de 13 anos, futebolista, com dor e proeminência dolorosa abaixo da rótula, pior a correr e a ajoelhar. Toque no local da apofisite.', alvo: 'tuberosidade' },
    { p: 'Hiperextensão com varo; dial test positivo a 30° mas não a 90°. Toque na estrutura do canto posterolateral cujo tendão passa entre o LCL e o menisco lateral.', alvo: 'popliteu' },
    { p: 'Homem de 52 anos tropeça num degrau; gap palpável acima da rótula e incapacidade de extensão ativa. Toque na estrutura rota.', alvo: 'quadricipital' },
    { p: 'Radiografia com pequena avulsão da margem lateral do planalto tibial (fratura de Segond). Toque no osso onde se localiza.', alvo: 'tibia' },
    { p: 'Rx após traumatismo em varo mostra avulsão do local de inserção do LCL e do bicípite femoral. Toque nesse osso.', alvo: 'fibula' },
    { p: 'Contusão óssea “em beijo” após pivot-shift: planalto tibial posterolateral e… toque no outro osso envolvido.', alvo: 'femur' },
    { p: 'Que estrutura é avaliada pelo teste de Lachman? Toque nela.', alvo: 'lca' },
    { p: 'O teste de Thessaly a 20° avalia sobretudo os meniscos. Toque no menisco “em O”, mais móvel.', alvo: 'ml' },
    { p: 'Jogador de ténis de 45 anos sente uma “pedrada” na barriga da perna ao arrancar para a rede. Toque no músculo lesado.', alvo: 'gastrocnemio' },
    { p: 'Massa posterior no joelho que aumenta com a atividade; ecografia mostra um quisto entre a cabeça medial do gastrocnémio e um tendão isquiotibial. Toque nesse tendão.', alvo: 'semimembranoso' }
  ];


  /* ================= OMBRO ================= */
  const E_OMBRO = [
    { id: 'escapula', nome: 'Escápula', camada: 'ossos', kw: ['escápula', 'discinesia', 'escapular'],
      desc: 'Plataforma móvel do ombro; a sua posição (rotação superior, inclinação posterior) orienta a glenoide durante a elevação do braço.',
      lesao: 'Discinesia escapular (Kibler): alteração do ritmo escapuloumeral associada a conflito subacromial e a instabilidade; avaliar com o teste de assistência e de retração escapular.' },
    { id: 'acromio', nome: 'Acrómio', camada: 'ossos', tec: 'neer', kw: ['acrómio', 'subacromial', 'Bigliani'],
      desc: 'Prolongamento lateral da espinha da escápula; teto ósseo do espaço subacromial e articula com a clavícula (articulação acromioclavicular).',
      lesao: 'A morfologia em gancho (tipo III de Bigliani) e os osteófitos anteriores associam-se a conflito subacromial; os sinais de Neer e Hawkins comprimem a coifa sob o arco coracoacromial.' },
    { id: 'glenoide', nome: 'Glenoide', camada: 'ossos', kw: ['glenoide', 'Bankart ósseo', 'glenoideia'],
      desc: 'Superfície articular rasa e piriforme da escápula; o lábrum aumenta a sua profundidade e área de contacto.',
      lesao: 'Bankart ósseo: fratura do rebordo anteroinferior na luxação anterior. Perda óssea glenoideia significativa aumenta a recidiva após estabilização só de partes moles.' },
    { id: 'coracoide', nome: 'Processo coracoide', camada: 'ossos', kw: ['coracoide', 'Latarjet'],
      desc: 'Origem da curta porção do bicípite e do coracobraquial, inserção do pequeno peitoral; ancora os ligamentos coracoclaviculares e coracoacromial.',
      lesao: 'Transferido para a glenoide anteroinferior na cirurgia de Latarjet (perda óssea glenoideia, recidiva). Conflito subcoracoide com o subescapular.' },
    { id: 'clavicula', nome: 'Clavícula', camada: 'ossos', kw: ['clavícula'],
      desc: 'Escora entre o esterno e o acrómio; mantém o ombro afastado do tórax.',
      lesao: 'Fratura por queda sobre o ombro, mais frequente no terço médio (ciclistas, desportos de contacto); a do terço distal pode associar-se a lesão coracoclavicular.' },
    { id: 'umero', nome: 'Úmero proximal', camada: 'ossos', kw: ['Hill-Sachs', 'úmero', 'cabeça umeral'],
      desc: 'Cabeça umeral, troquíter (inserção do supraespinhoso, infraespinhoso e redondo menor) e troquino (subescapular), separados pelo sulco bicipital.',
      lesao: 'Lesão de Hill-Sachs: impactação posterolateral da cabeça contra a glenoide na luxação anterior; fratura do troquíter em luxações após os 40 anos.' },
    { id: 'labrum', nome: 'Lábrum glenoideu', camada: 'cartilagem', esq: 1, tec: 'apreensao', kw: ['lábrum', 'Bankart', 'SLAP'],
      desc: 'Anel fibrocartilaginoso no rebordo da glenoide; aprofunda a cavidade e dá inserção aos ligamentos glenoumerais e à longa porção do bicípite (em cima).',
      lesao: 'Bankart: desinserção anteroinferior na luxação anterior (abdução + rotação externa). SLAP: lesão superior junto à âncora do bicípite (atletas de arremesso, queda sobre o braço em extensão).' },
    { id: 'coracoacromial', nome: 'Ligamento coracoacromial', camada: 'ligamentos', esq: 1, tec: 'hawkins', kw: ['coracoacromial', 'arco coracoacromial'],
      desc: 'Do coracoide ao acrómio anterior; fecha o arco coracoacromial por cima da coifa e da bursa subacromial.',
      lesao: 'Participa no conflito subacromial; preservá-lo limita a migração superior da cabeça umeral nas roturas maciças da coifa.' },
    { id: 'acromioclavicular', nome: 'Ligamento acromioclavicular', camada: 'ligamentos', esq: 1, kw: ['acromioclavicular', 'Rockwood'],
      desc: 'Reforço capsular da articulação acromioclavicular; principal restritor da translação horizontal (anteroposterior) da clavícula.',
      lesao: 'Queda sobre a ponta do ombro com o braço aduzido: lesão AC (Rockwood I–VI). Dor localizada, teste de adução cruzada positivo, degrau nos graus mais altos.' },
    { id: 'coracoclavicular', nome: 'Ligamentos coracoclaviculares (conoide e trapezoide)', camada: 'ligamentos', esq: 1, kw: ['coracoclavicular', 'conoide', 'trapezoide'],
      desc: 'Do coracoide à face inferior da clavícula; principais restritores da subida vertical da clavícula.',
      lesao: 'Rompem-se a partir do grau III de Rockwood (deslocamento vertical evidente da clavícula).' },
    { id: 'supraespinhoso', nome: 'Supraespinhoso', camada: 'musculos', tec: 'jobe', kw: ['supraespinhoso', 'coifa'],
      desc: 'Da fossa supraespinhosa ao troquíter, passando sob o arco coracoacromial; inicia a abdução e centra a cabeça umeral.',
      lesao: 'Tendão da coifa mais frequentemente lesado: tendinopatia em atletas overhead (arco doloroso 60–120°, Jobe positivo) e roturas degenerativas após os 40 anos.' },
    { id: 'infraespinhoso', nome: 'Infraespinhoso', camada: 'musculos', kw: ['infraespinhoso', 'supraescapular'],
      desc: 'Da fossa infraespinhosa ao troquíter; principal rotador externo do ombro.',
      lesao: 'Atrofia isolada por compressão do nervo supraescapular no entalhe espinoglenoideu (voleibolistas, quisto paralabral). Fraqueza da rotação externa com o braço ao lado.' },
    { id: 'subescapular', nome: 'Subescapular', camada: 'musculos', kw: ['subescapular', 'lift-off', 'belly press'],
      desc: 'Da fossa subescapular (face anterior) ao troquino; rotador interno e estabilizador anterior.',
      lesao: 'Rotura após luxação anterior em idade mais avançada ou por rotação externa forçada; lift-off e belly press positivos.' },
    { id: 'redondo_menor', nome: 'Redondo menor', camada: 'musculos', kw: ['redondo menor', 'Hornblower'],
      desc: 'Do bordo lateral da escápula ao troquíter (faceta inferior); rotador externo sobretudo em abdução. Inervado pelo nervo axilar.',
      lesao: 'Envolvido nas roturas posterossuperiores maciças (sinal de Hornblower: incapacidade de rodar externamente com o braço a 90° de abdução).' },
    { id: 'deltoide', nome: 'Deltoide', camada: 'musculos', kw: ['deltoide', 'nervo axilar'],
      desc: 'Porções clavicular, acromial e espinhal; principal abdutor depois dos primeiros graus. Inervado pelo nervo axilar.',
      lesao: 'Lesão do nervo axilar após luxação anterior: hipostesia na face lateral do ombro (“regimental badge”) e fraqueza da abdução.' },
    { id: 'biceps_lp', nome: 'Longa porção do bicípite', camada: 'musculos', kw: ['bicípite', 'Speed', 'Popeye', 'SLAP'],
      desc: 'Do tubérculo supraglenoideu e lábrum superior, intra-articular, desce no sulco bicipital.',
      lesao: 'Tendinopatia (dor anterior, teste de Speed) e rotura proximal com deformidade em “Popeye”; a âncora superior lesa-se nas SLAP.' }
  ];
  const CASOS_OMBRO = [
    { p: 'Andebolista com luxação anterior do ombro ao rematar (abdução e rotação externa). A RM mostra desinserção anteroinferior. Toque na estrutura de partes moles lesada (lesão de Bankart).', alvo: 'labrum' },
    { p: 'Na mesma luxação, a TC mostra fratura do rebordo anteroinferior com perda óssea. Toque no osso fraturado.', alvo: 'glenoide' },
    { p: 'Após a luxação anterior, a RM mostra impactação posterolateral da cabeça umeral (Hill-Sachs). Toque nesse osso.', alvo: 'umero' },
    { p: 'Ciclista cai sobre a ponta do ombro com o braço aduzido; dor no topo do ombro e adução cruzada dolorosa, sem degrau. Toque no ligamento lesado.', alvo: 'acromioclavicular' },
    { p: 'Na lesão AC grau III de Rockwood, a clavícula sobe de forma evidente porque também se romperam outros ligamentos. Toque neles.', alvo: 'coracoclavicular' },
    { p: 'Nadador com dor anterolateral no arco 60–120° e teste de Jobe positivo. Toque no tendão mais provavelmente envolvido.', alvo: 'supraespinhoso' },
    { p: 'Lift-off e belly press positivos, com aumento da rotação externa passiva. Toque no músculo lesado.', alvo: 'subescapular' },
    { p: 'Voleibolista com atrofia isolada da fossa infraespinhosa e fraqueza da rotação externa, sem dor (compressão no entalhe espinoglenoideu). Toque no músculo afetado.', alvo: 'infraespinhoso' },
    { p: 'Halterofilista de 55 anos sente um estalido anterior e fica com uma bola no braço (sinal de “Popeye”). Toque no tendão roto.', alvo: 'biceps_lp' },
    { p: 'Lançador com dor profunda em rotação externa máxima; a RM mostra lesão do lábrum superior junto à âncora do bicípite (SLAP). Toque na estrutura lesada.', alvo: 'labrum' },
    { p: 'Morfologia em gancho (tipo III de Bigliani) associada ao conflito subacromial. Toque no osso.', alvo: 'acromio' },
    { p: 'Que ligamento forma, com o acrómio e o coracoide, o teto do espaço subacromial? Toque nele.', alvo: 'coracoacromial' },
    { p: 'Hipostesia da face lateral do ombro e fraqueza da abdução após luxação anterior. Toque no músculo inervado pelo nervo lesado.', alvo: 'deltoide' },
    { p: 'Hornblower positivo: incapacidade de manter a rotação externa com o braço a 90° de abdução. Toque no rotador externo que atua sobretudo nesta posição.', alvo: 'redondo_menor' },
    { p: 'Na cirurgia de Latarjet transfere-se uma porção de osso para a glenoide anteroinferior. Toque nesse processo ósseo.', alvo: 'coracoide' },
    { p: 'Queda sobre o ombro num jogo de râguebi; deformidade no terço médio de um osso longo do ombro. Toque nele.', alvo: 'clavicula' }
  ];

  /* ================= TORNOZELO E PÉ ================= */
  const E_TORNOZELO = [
    { id: 'tibia', nome: 'Tíbia distal (pilão)', camada: 'ossos', kw: ['pilão tibial', 'tíbia distal'],
      desc: 'Teto da pinça maleolar (plafond); articula com a cúpula do astrágalo.',
      lesao: 'Fraturas do pilão por carga axial (queda de altura); fratura de stress da tíbia distal em corredores.' },
    { id: 'maleolo_med', nome: 'Maléolo medial', camada: 'ossos', kw: ['maléolo medial'],
      desc: 'Parede medial da pinça maleolar; origem do ligamento deltoide.',
      lesao: 'Fratura por avulsão em mecanismos de eversão/rotação externa; fratura de stress em atletas de salto.' },
    { id: 'fibula', nome: 'Perónio distal', camada: 'ossos', kw: ['perónio distal', 'Maisonneuve', 'Weber'],
      desc: 'Unido à tíbia pela sindesmose; estabilizador lateral da pinça maleolar.',
      lesao: 'Fraturas de Weber A/B/C (nível em relação à sindesmose). Maisonneuve: fratura proximal do perónio com lesão da sindesmose e medial.' },
    { id: 'maleolo_lat', nome: 'Maléolo lateral', camada: 'ossos', tec: 'ottawa', kw: ['maléolo lateral', 'Ottawa'],
      desc: 'Extremo distal do perónio, mais distal e posterior do que o medial; origem dos ligamentos colaterais laterais.',
      lesao: 'Regras de Ottawa: dor à palpação dos 6 cm distais do bordo posterior ou da ponta, ou incapacidade de dar 4 passos → radiografia.' },
    { id: 'talus', nome: 'Astrágalo (tálus)', camada: 'ossos', kw: ['astrágalo', 'tálus', 'osteocondral', 'os trigonum'],
      desc: 'Transmite a carga da perna ao pé; sem inserções musculares e com irrigação precária. Cúpula mais larga à frente (estável em dorsiflexão).',
      lesao: 'Lesões osteocondrais da cúpula após entorses; conflito posterior (processo posterior / os trigonum) em bailarinos e futebolistas em flexão plantar repetida.' },
    { id: 'calcaneo', nome: 'Calcâneo', camada: 'ossos', kw: ['calcâneo', 'Sever'],
      desc: 'Maior osso do tarso; inserção do tendão de Aquiles e origem da fáscia plantar. O sustentáculo do astrágalo suporta o astrágalo medialmente.',
      lesao: 'Fratura por carga axial (queda de altura; procurar fratura vertebral associada). Doença de Sever (apofisite) em crianças ativas.' },
    { id: 'navicular', nome: 'Navicular', camada: 'ossos', kw: ['navicular', 'escafoide do tarso'],
      desc: 'Pedra angular do arco longitudinal medial; inserção principal do tibial posterior. Zona central relativamente avascular.',
      lesao: 'Fratura de stress de alto risco (dor no dorso do mediopé, ponto “N”) em velocistas e saltadores: diagnóstico tardio frequente; TC/RM.' },
    { id: 'cuboide', nome: 'Cuboide', camada: 'ossos', kw: ['cuboide'],
      desc: 'Coluna lateral do pé; o tendão do peroneal longo passa no seu sulco plantar.',
      lesao: 'Síndrome do cuboide (dor lateral do mediopé após entorse em inversão); fratura “em quebra-nozes” por abdução forçada do antepé.' },
    { id: 'cuneiformes', nome: 'Cuneiformes', camada: 'ossos', kw: ['cuneiforme'],
      desc: 'Três ossos entre o navicular e os três primeiros metatarsos; o cuneiforme medial dá inserção ao ligamento de Lisfranc.',
      lesao: 'Envolvidos nas lesões da articulação tarsometatarsal (Lisfranc).' },
    { id: 'metatarsos', nome: 'Metatarsos (1.º–4.º)', camada: 'ossos', kw: ['metatarso', 'fratura de marcha'],
      desc: 'Ossos longos do antepé; o 2.º, encaixado entre os cuneiformes, é o mais rígido.',
      lesao: 'Fratura de stress do 2.º (e 3.º) metatarso — “fratura de marcha” — em corredores e militares (aumento súbito de carga, REDs).' },
    { id: 'mt5', nome: '5.º metatarso', camada: 'ossos', kw: ['5.º metatarso', 'Jones', 'quinto metatarso'],
      desc: 'Base com tuberosidade (inserção do peroneal curto); zonas 1, 2 (junção metáfise-diáfise) e 3.',
      lesao: 'Zona 1: avulsão na entorse em inversão (bom prognóstico). Zona 2: fratura de Jones — consolidação difícil, frequentemente cirúrgica no atleta.' },
    { id: 'lpaa', nome: 'Ligamento peroneoastragalino anterior (LPAA)', camada: 'ligamentos', esq: 1, tec: 'gaveta-tornozelo', kw: ['LPAA', 'peroneoastragalino anterior', 'talofibular anterior'],
      desc: 'Do bordo anterior do maléolo lateral ao colo do astrágalo; tenso em flexão plantar. Restringe a translação anterior e a rotação interna do astrágalo.',
      lesao: 'O ligamento mais frequentemente lesado: entorse em inversão com flexão plantar. Gaveta anterior positiva (melhor 4–5 dias após o traumatismo).' },
    { id: 'lpc', nome: 'Ligamento peroneocalcaneano (LPC)', camada: 'ligamentos', esq: 1, kw: ['peroneocalcaneano', 'calcaneofibular', 'LPC'],
      desc: 'Da ponta do maléolo lateral à face lateral do calcâneo, profundo aos tendões peroneais; cruza as articulações tibiotársica e subastragalina.',
      lesao: 'Segundo a romper na entorse em inversão (sobretudo com o tornozelo em neutro/dorsiflexão); talar tilt (stress em inversão) aumentado.' },
    { id: 'lpap', nome: 'Ligamento peroneoastragalino posterior (LPAP)', camada: 'ligamentos', esq: 1, kw: ['peroneoastragalino posterior', 'talofibular posterior'],
      desc: 'Da fossa maleolar lateral ao processo posterior do astrágalo; o mais forte dos colaterais laterais.',
      lesao: 'Raramente lesado, só em entorses graves ou luxações do tornozelo.' },
    { id: 'deltoide', nome: 'Ligamento deltoide', camada: 'ligamentos', esq: 1, kw: ['deltoide', 'ligamento medial'],
      desc: 'Leque do maléolo medial ao navicular, astrágalo e sustentáculo do calcâneo (camadas superficial e profunda); restringe a eversão e a rotação externa.',
      lesao: 'Eversão/rotação externa forçadas; lesão profunda associada a fraturas do perónio e da sindesmose (alargamento do espaço medial na radiografia).' },
    { id: 'sindesmose', nome: 'Sindesmose — ligamento tibioperoneal anteroinferior', camada: 'ligamentos', esq: 1, tec: 'squeeze', kw: ['sindesmose', 'tibioperoneal', 'entorse alta'],
      desc: 'Une a tíbia e o perónio acima da interlinha (LTPAI, LTPPI, membrana interóssea); mantém a pinça maleolar.',
      lesao: '“Entorse alta”: rotação externa do pé em dorsiflexão (pé fixo). Dor anterior acima da interlinha, squeeze e teste de rotação externa positivos; recuperação mais longa.' },
    { id: 'lisfranc', nome: 'Ligamento de Lisfranc', camada: 'ligamentos', esq: 1, kw: ['Lisfranc', 'tarsometatarsal'],
      desc: 'Do cuneiforme medial à base do 2.º metatarso; chave da estabilidade tarsometatarsal.',
      lesao: 'Carga axial com o pé em flexão plantar ou torção do mediopé; equimose plantar e dor no mediopé. Radiografias em carga; lesão facilmente ignorada.' },
    { id: 'fascia_plantar', nome: 'Fáscia plantar', camada: 'ligamentos', esq: 1, kw: ['fáscia plantar', 'fasceíte', 'plantar'],
      desc: 'Da tuberosidade medial do calcâneo às bases das falanges proximais; sustenta o arco longitudinal (mecanismo de “windlass”).',
      lesao: 'Fasciopatia plantar: dor nos primeiros passos da manhã junto à tuberosidade medial do calcâneo; rotura aguda rara (por vezes após infiltrações).' },
    { id: 'aquiles', nome: 'Tendão de Aquiles', camada: 'musculos', cor: 'tendao', tec: 'thompson', kw: ['Aquiles', 'calcâneo', 'Thompson'],
      desc: 'Tendão comum do gastrocnémio e do solear, inserido na face posterior do calcâneo; o maior e mais forte do corpo.',
      lesao: 'Tendinopatia da porção média (2–6 cm da inserção) ou insercional. Rotura aguda ao arrancar (homem 30–50 anos, “pontapé” na barriga da perna): Thompson positivo.' },
    { id: 'peroniais', nome: 'Peroneais longo e curto', camada: 'musculos', kw: ['peroneal', 'peroneais', 'fibular'],
      desc: 'Compartimento lateral; passam atrás do maléolo lateral. Eversores e estabilizadores dinâmicos contra a inversão.',
      lesao: 'Luxação/subluxação dos tendões (dorsiflexão forçada com contração dos peroneais, esqui); roturas longitudinais do curto na instabilidade lateral crónica.' },
    { id: 'tib_post', nome: 'Tibial posterior', camada: 'musculos', kw: ['tibial posterior'],
      desc: 'Passa atrás do maléolo medial e insere-se sobretudo no navicular; principal suporte dinâmico do arco longitudinal medial.',
      lesao: 'Disfunção do tibial posterior: pé plano adquirido do adulto, dor retromaleolar medial, incapacidade de elevação unipodal do calcanhar (“too many toes”).' },
    { id: 'tib_ant', nome: 'Tibial anterior', camada: 'musculos', kw: ['tibial anterior', 'pé pendente'],
      desc: 'Compartimento anterior; principal dorsiflexor e inversor do pé. Inervado pelo nervo peroneal profundo.',
      lesao: 'Síndrome compartimental crónica de esforço do compartimento anterior; fraqueza da dorsiflexão (pé pendente) na lesão do nervo peroneal.' }
  ];
  const CASOS_TORNOZELO = [
    { p: 'Basquetebolista pisa o pé de um adversário: entorse em inversão com flexão plantar, dor e edema anterior ao maléolo lateral, gaveta anterior positiva. Toque no ligamento lesado.', alvo: 'lpaa' },
    { p: 'Na mesma entorse, o stress em inversão (talar tilt) está também aumentado. Toque no segundo ligamento lesado.', alvo: 'lpc' },
    { p: 'Futebolista com o pé fixo e rotação externa forçada; dor anterior acima da interlinha e squeeze test positivo. Toque na estrutura lesada.', alvo: 'sindesmose' },
    { p: 'Eversão e rotação externa forçadas; dor e equimose medial com alargamento do espaço medial na radiografia. Toque no ligamento lesado.', alvo: 'deltoide' },
    { p: 'Após entorse, dor à palpação da ponta e do bordo posterior distal de um osso da pinça maleolar (regras de Ottawa positivas). Toque nesse local.', alvo: 'maleolo_lat' },
    { p: 'Entorse em inversão com dor na base do bordo lateral do pé; a radiografia mostra fratura na junção metáfise-diáfise (zona 2). Toque no osso.', alvo: 'mt5' },
    { p: 'Corredora com dor plantar nos primeiros passos da manhã, junto à tuberosidade medial do calcâneo. Toque na estrutura envolvida.', alvo: 'fascia_plantar' },
    { p: 'Jogador de padel de 42 anos sente um “pontapé” atrás da perna ao arrancar; Thompson positivo. Toque na estrutura rota.', alvo: 'aquiles' },
    { p: 'Velocista com dor mal localizada no dorso do mediopé, pior a correr; dor no ponto “N”. Toque no osso com fratura de stress de alto risco.', alvo: 'navicular' },
    { p: 'Bailarina com dor posterior do tornozelo em flexão plantar máxima (pointe). Toque no osso cujo processo posterior causa o conflito.', alvo: 'talus' },
    { p: 'Mulher de 58 anos com pé plano progressivo, dor retromaleolar medial e incapacidade de elevar o calcanhar num só pé. Toque no tendão disfuncional.', alvo: 'tib_post' },
    { p: 'Esquiador com estalido retromaleolar lateral após dorsiflexão forçada; os tendões “saltam” sobre o maléolo. Toque nesses tendões.', alvo: 'peroniais' },
    { p: 'Queda sobre o pé em flexão plantar; equimose plantar no mediopé e diástase entre o 1.º e o 2.º metatarsos em carga. Toque no ligamento lesado.', alvo: 'lisfranc' },
    { p: 'Recruta militar com dor progressiva no antepé após aumento súbito das marchas (“fratura de marcha”). Toque nos ossos onde é mais frequente.', alvo: 'metatarsos' },
    { p: 'Trabalhador cai de 3 m sobre os calcanhares; dor e alargamento do retropé. Toque no osso fraturado (e lembre-se de avaliar a coluna).', alvo: 'calcaneo' },
    { p: 'Fraqueza da dorsiflexão (pé pendente) após compressão do nervo peroneal. Toque no principal dorsiflexor.', alvo: 'tib_ant' },
    { p: 'Fratura por avulsão do osso que forma a parede medial da pinça maleolar, num mecanismo de eversão. Toque nele.', alvo: 'maleolo_med' }
  ];

  /* ================= ANCA E VIRILHA ================= */
  const E_ANCA = [
    { id: 'iliaco', nome: 'Osso ilíaco (asa do ílio)', camada: 'ossos', kw: ['ilíaco', 'crista ilíaca', 'hip pointer'],
      desc: 'Asa larga do osso da anca; a crista ilíaca dá inserção aos oblíquos e ao quadrado lombar e a face externa dá origem aos glúteos.',
      lesao: '“Hip pointer”: contusão da crista ilíaca por impacto direto (desportos de contacto), com dor intensa à palpação e ao tossir.' },
    { id: 'acetabulo', nome: 'Acetábulo', camada: 'ossos', tec: 'fadir', kw: ['acetábulo', 'pincer', 'displasia', 'FAI', 'femoroacetabular'],
      desc: 'Cavidade hemisférica formada pelo ílio, ísquio e púbis; virada para fora, para a frente e para baixo. A cartilagem em forma de ferradura rodeia a fossa acetabular.',
      lesao: 'Morfologia “pincer” (sobrecobertura acetabular) no conflito femoroacetabular; displasia (cobertura insuficiente) causa sobrecarga do rebordo e lesão do lábrum.' },
    { id: 'eias', nome: 'Espinha ilíaca anterossuperior (EIAS)', camada: 'ossos', kw: ['EIAS', 'espinha ilíaca', 'sartório', 'avulsão'],
      desc: 'Saliência anterior da crista ilíaca; origem do sartório e do tensor da fáscia lata e inserção lateral do ligamento inguinal.',
      lesao: 'Avulsão apofisária no adolescente por contração brusca do sartório (sprint, salto). A espinha anteroinferior, logo abaixo, é avulsionada pelo recto femoral (remate).' },
    { id: 'pubis', nome: 'Púbis e sínfise púbica', camada: 'ossos', kw: ['púbis', 'sínfise', 'osteíte', 'pubalgia', 'virilha'],
      desc: 'Corpo e ramos do púbis; a sínfise une os dois lados. Inserção do recto abdominal e origem dos adutores — centro do “equilíbrio” de forças da virilha.',
      lesao: 'Dor inguinal relacionada com o púbis (Doha 2015): dor localizada à sínfise e ao osso adjacente, com edema ósseo na RM; frequente em futebolistas.' },
    { id: 'isquio', nome: 'Tuberosidade isquiática', camada: 'ossos', kw: ['tuberosidade isquiática', 'ísquio', 'isquiotibiais proximal'],
      desc: 'Porção posteroinferior do osso da anca; origem dos isquiotibiais e apoio na posição sentada.',
      lesao: 'Avulsão apofisária (adolescentes) ou avulsão tendinosa proximal dos isquiotibiais (adultos) com flexão da anca e extensão do joelho forçadas (espargata, esqui aquático).' },
    { id: 'sacro', nome: 'Sacro (articulação sacroilíaca)', camada: 'ossos', tec: 'faber', kw: ['sacro', 'sacroilíaca'],
      desc: 'Une a coluna à pelve através das articulações sacroilíacas, muito estáveis e com pouco movimento.',
      lesao: 'Dor sacroilíaca (FABER e testes de provocação); fratura de stress do sacro em corredoras com REDs; sacroileíte nas espondiloartrites.' },
    { id: 'femur', nome: 'Cabeça e colo do fémur', camada: 'ossos', kw: ['colo do fémur', 'cabeça femoral', 'CAM', 'epifisiólise'],
      desc: 'A cabeça articula com o acetábulo; o colo forma com a diáfise um ângulo de cerca de 125–130°.',
      lesao: 'Morfologia CAM (junção cabeça-colo não esférica) no conflito femoroacetabular; fratura de stress do colo (lado da tensão = alto risco); epifisiólise no adolescente com dor referida ao joelho.' },
    { id: 'grande_trocanter', nome: 'Grande trocânter', camada: 'ossos', kw: ['trocânter', 'trocantérica', 'GTPS'],
      desc: 'Inserção do glúteo médio, glúteo mínimo e piriforme; coberto pela banda iliotibial e por bursas.',
      lesao: 'Síndrome dolorosa do grande trocânter: tendinopatia dos glúteos médio/mínimo, sobretudo em mulheres > 40 anos e corredores; dor lateral ao deitar sobre o lado.' },
    { id: 'labrum', nome: 'Lábrum acetabular', camada: 'cartilagem', esq: 1, tec: 'fadir', kw: ['lábrum', 'labral', 'FADIR'],
      desc: 'Anel fibrocartilaginoso no rebordo do acetábulo; aumenta a cobertura e cria um efeito de selagem que estabiliza a cabeça femoral.',
      lesao: 'Rotura sobretudo anterossuperior, associada ao conflito femoroacetabular (CAM/pincer) e à displasia: dor inguinal, sinal “C”, estalidos; FADIR muito sensível.' },
    { id: 'ligamento_inguinal', nome: 'Ligamento inguinal', camada: 'ligamentos', kw: ['inguinal', 'canal inguinal', 'hérnia'],
      desc: 'Da EIAS ao tubérculo púbico; pavimento do canal inguinal. Sob ele passam o iliopsoas, os vasos e o nervo femorais.',
      lesao: 'Dor inguinal relacionada com o canal inguinal (Doha): dor na região do canal, sem hérnia palpável, agravada por esforços (sprint, remate, tosse).' },
    { id: 'iliopsoas', nome: 'Iliopsoas (psoas e ilíaco)', camada: 'musculos', kw: ['iliopsoas', 'psoas', 'Thomas'],
      desc: 'Do lombar e da fossa ilíaca ao pequeno trocânter; principal flexor da anca.',
      lesao: 'Dor inguinal relacionada com o iliopsoas (Doha): dor à palpação através do abdómen inferior e ao estiramento (teste de Thomas); “anca em ressalto” interna.' },
    { id: 'recto_femoral', nome: 'Recto femoral (origem proximal)', camada: 'musculos', kw: ['recto femoral', 'remate', 'espinha anteroinferior'],
      desc: 'Único ventre biarticular do quadricípite; origem na espinha ilíaca anteroinferior (tendão direto) e acima do acetábulo (tendão indireto).',
      lesao: 'Lesão proximal no remate (contração excêntrica com anca em extensão); avulsão da espinha anteroinferior no adolescente.' },
    { id: 'sartorio', nome: 'Sartório', camada: 'musculos', kw: ['sartório'],
      desc: 'O músculo mais longo do corpo: da EIAS à face anteromedial da tíbia (pata de ganso). Flete, abduz e roda externamente a anca.',
      lesao: 'Avulsão da EIAS no adolescente; o nervo cutâneo femoral lateral passa junto à EIAS (meralgia parestésica com cintos/apertos).' },
    { id: 'tfl', nome: 'Tensor da fáscia lata', camada: 'musculos', kw: ['tensor da fáscia lata', 'TFL', 'iliotibial'],
      desc: 'Da EIAS e crista ilíaca anterior à banda iliotibial; flexor, abdutor e rotador interno da anca.',
      lesao: 'Sobrecarga em corredores com fraqueza glútea; contribui para a tensão da banda iliotibial (síndrome da BIT, teste de Ober).' },
    { id: 'adutor_longo', nome: 'Adutor longo', camada: 'musculos', kw: ['adutor longo', 'adutores', 'squeeze'],
      desc: 'Do corpo do púbis à linha áspera; adutor e estabilizador da pelve na corrida e no remate.',
      lesao: 'Dor inguinal relacionada com os adutores (Doha) — a entidade mais frequente no futebol: dor à palpação da origem e à adução contra resistência (squeeze test).' },
    { id: 'pectineo', nome: 'Pectíneo', camada: 'musculos', kw: ['pectíneo'],
      desc: 'Da linha pectínea do púbis ao fémur proximal; adutor e flexor da anca, profundo em relação ao adutor longo.',
      lesao: 'Pode lesar-se em sprints e mudanças de direção; dor inguinal profunda, difícil de distinguir da lesão do adutor longo sem imagem.' },
    { id: 'gracil', nome: 'Grácil', camada: 'musculos', kw: ['grácil'],
      desc: 'Adutor mais superficial e medial; do ramo inferior do púbis à pata de ganso.',
      lesao: 'Lesões da origem associadas às do adutor longo; o tendão é usado como enxerto na reconstrução do LCA.' },
    { id: 'recto_abdominal', nome: 'Recto abdominal (inserção púbica)', camada: 'musculos', kw: ['recto abdominal', 'aponevrose', 'pubalgia'],
      desc: 'Insere-se na crista púbica, em continuidade com a aponevrose dos adutores (placa comum).',
      lesao: 'Lesão da aponevrose comum recto abdominal–adutor longo em atletas de pivot; dor ao abdominal contra resistência.' },
    { id: 'gluteo_medio', nome: 'Glúteo médio', camada: 'musculos', kw: ['glúteo médio', 'Trendelenburg', 'abdutores'],
      desc: 'Da face externa do ílio ao grande trocânter; principal abdutor e estabilizador da pelve em apoio unipodal.',
      lesao: 'Tendinopatia glútea (síndrome do grande trocânter); fraqueza → sinal de Trendelenburg e valgo dinâmico do joelho.' },
    { id: 'gluteo_minimo', nome: 'Glúteo mínimo', camada: 'musculos', kw: ['glúteo mínimo'],
      desc: 'Profundo ao glúteo médio; insere-se na faceta anterior do grande trocânter. Estabiliza a cabeça femoral.',
      lesao: 'Tendinopatia e roturas degenerativas junto com o glúteo médio (“coifa rotadora da anca”).' },
    { id: 'gluteo_maximo', nome: 'Glúteo máximo', camada: 'musculos', kw: ['glúteo máximo'],
      desc: 'Principal extensor e rotador externo da anca; insere-se na tuberosidade glútea e na banda iliotibial.',
      lesao: 'Fraqueza/inibição associada a dor lombar, isquiotibiais sobrecarregados e valgo dinâmico; alvo de prevenção (ponte, hip thrust).' },
    { id: 'piriforme', nome: 'Piriforme', camada: 'musculos', kw: ['piriforme', 'ciático', 'glútea profunda'],
      desc: 'Da face anterior do sacro ao grande trocânter; rotador externo. O nervo ciático sai habitualmente por baixo dele.',
      lesao: 'Síndrome glútea profunda (“do piriforme”): dor glútea e ciática sem origem lombar, agravada sentado e com flexão-adução-rotação interna.' }
  ];
  const CASOS_ANCA = [
    { p: 'Futebolista de 24 anos com dor inguinal à palpação da origem de um músculo junto ao púbis e squeeze test doloroso. Toque no músculo da entidade mais frequente de dor inguinal (Doha).', alvo: 'adutor_longo' },
    { p: 'Remador de 27 anos com dor inguinal profunda, estalidos e FADIR positivo; artro-RM mostra lesão anterossuperior. Toque na estrutura lesada.', alvo: 'labrum' },
    { p: 'Na mesma rotura, a radiografia mostra junção cabeça-colo não esférica (morfologia CAM). Toque no osso.', alvo: 'femur' },
    { p: 'Velocista de 15 anos sente dor súbita na anca anterior ao arrancar; a radiografia mostra avulsão da origem do sartório. Toque no local.', alvo: 'eias' },
    { p: 'Atleta de 16 anos faz a espargata e sente estalido na nádega; equimose posterior da coxa e avulsão óssea. Toque no osso.', alvo: 'isquio' },
    { p: 'Mulher de 52 anos, corredora, com dor lateral da anca que piora deitada sobre esse lado e em apoio unipodal. Toque na estrutura óssea onde se inserem os tendões afetados.', alvo: 'grande_trocanter' },
    { p: 'Na mesma doente, toque no principal abdutor cuja tendinopatia explica o quadro.', alvo: 'gluteo_medio' },
    { p: 'Futebolista com dor inguinal localizada à sínfise e ao osso adjacente, com edema ósseo bilateral na RM. Toque na estrutura.', alvo: 'pubis' },
    { p: 'Dor inguinal à palpação profunda acima do ligamento inguinal e ao estiramento em extensão da anca (teste de Thomas). Toque no músculo.', alvo: 'iliopsoas' },
    { p: 'Futebolista de 17 anos sente dor súbita no início do remate; avulsão da espinha ilíaca anteroinferior. Toque no músculo responsável.', alvo: 'recto_femoral' },
    { p: 'Dor glútea e ciática que agrava sentado, sem lombalgia nem sinais radiculares; dor com flexão, adução e rotação interna. Toque no músculo implicado.', alvo: 'piriforme' },
    { p: 'Corredora com amenorreia e dor lombar baixa/glútea; o teste FABER reproduz a dor e a RM mostra fratura de stress. Toque no osso.', alvo: 'sacro' },
    { p: 'Dor inguinal na região do canal inguinal, sem hérnia palpável, agravada pela tosse e pelo sprint. Toque na estrutura que forma o pavimento do canal.', alvo: 'ligamento_inguinal' },
    { p: 'Jogador de râguebi com contusão dolorosa da crista ilíaca após placagem (“hip pointer”). Toque no osso.', alvo: 'iliaco' },
    { p: 'Morfologia “pincer” (sobrecobertura) no conflito femoroacetabular. Toque na estrutura óssea envolvida.', alvo: 'acetabulo' }
  ];

  /* ================= COXA ================= */
  const E_COXA = [
    { id: 'femur', nome: 'Diáfise do fémur', camada: 'ossos', kw: ['diáfise do fémur', 'fémur'],
      desc: 'Osso mais longo e forte do corpo; a linha áspera posterior dá inserção aos adutores e à curta porção do bicípite.',
      lesao: 'Fratura de stress da diáfise (corredores de fundo, REDs): dor vaga na coxa, “fulcrum test” positivo; fratura em traumatismo de alta energia.' },
    { id: 'isquio', nome: 'Tuberosidade isquiática', camada: 'ossos', kw: ['tuberosidade isquiática', 'isquiotibiais proximal'],
      desc: 'Origem comum da longa porção do bicípite e do semitendinoso e, mais lateral e anterior, do semimembranoso.',
      lesao: 'Avulsão do tendão proximal dos isquiotibiais (flexão da anca com joelho estendido); tendinopatia proximal em corredores (dor ao sentar).' },
    { id: 'pelve', nome: 'Pelve (ramos púbicos e ílio)', camada: 'ossos', kw: ['pelve', 'ramo púbico'],
      desc: 'Ramos púbicos e ísquio dão origem aos adutores e ao grácil.',
      lesao: 'Fraturas de stress do ramo púbico inferior em corredoras (dor inguinal/perineal ao apoio).' },
    { id: 'recto_femoral', nome: 'Recto femoral', camada: 'quadricipite', cor: 'musculos', kw: ['recto femoral'],
      desc: 'Ventre biarticular do quadricípite (flete a anca e estende o joelho); aponevrose central em “músculo dentro do músculo”.',
      lesao: 'O ventre do quadricípite que mais se lesa: remate e sprint. Lesões da aponevrose central têm recuperação mais longa.' },
    { id: 'vasto_lateral', nome: 'Vasto lateral', camada: 'quadricipite', cor: 'musculos', kw: ['vasto lateral', 'contusão', 'miosite'],
      desc: 'Maior ventre do quadricípite, na face lateral da coxa.',
      lesao: 'Contusão (“coxa morta”) por joelhada; risco de miosite ossificante em contusões graves (evitar massagem e calor precoces).' },
    { id: 'vasto_medial', nome: 'Vasto medial (oblíquo)', camada: 'quadricipite', cor: 'musculos', kw: ['vasto medial', 'VMO'],
      desc: 'Fibras distais oblíquas estabilizam a rótula medialmente.',
      lesao: 'Atrofia/inibição precoce após lesões e cirurgia do joelho (derrame); alvo da reabilitação patelofemoral.' },
    { id: 'vasto_intermedio', nome: 'Vasto intermédio', camada: 'quadricipite', cor: 'musculos', kw: ['vasto intermédio'],
      desc: 'Profundo ao recto femoral, em contacto com a diáfise do fémur.',
      lesao: 'Contusões profundas contra o osso (hematoma intramuscular) e origem frequente de miosite ossificante.' },
    { id: 'biceps_longa', nome: 'Bicípite femoral — longa porção', camada: 'isquiotibiais', cor: 'isquio', kw: ['bicípite femoral', 'isquiotibiais', 'sprint'],
      desc: 'Da tuberosidade isquiática à cabeça do perónio; biarticular, extensor da anca e flexor do joelho.',
      lesao: 'Local mais frequente de lesão muscular no futebol: sprint (fase final de balanço, contração excêntrica). Classificação BAMIC; prevenção com Nordic hamstring.' },
    { id: 'biceps_curta', nome: 'Bicípite femoral — curta porção', camada: 'isquiotibiais', cor: 'isquio', kw: ['curta porção'],
      desc: 'Da linha áspera à cabeça do perónio; monoarticular (só flete o joelho).',
      lesao: 'Lesões em geral associadas às da longa porção; inervação diferente (porção peroneal do ciático).' },
    { id: 'semitendinoso', nome: 'Semitendinoso', camada: 'isquiotibiais', cor: 'isquio', kw: ['semitendinoso'],
      desc: 'Isquiotibial medial superficial, com longo tendão até à pata de ganso.',
      lesao: 'Lesões por alongamento (dança, pontapés altos): mais proximais e de recuperação mais longa. Tendão usado como enxerto do LCA.' },
    { id: 'semimembranoso', nome: 'Semimembranoso', camada: 'isquiotibiais', cor: 'isquio', kw: ['semimembranoso'],
      desc: 'Isquiotibial medial profundo, com tendão proximal largo.',
      lesao: 'Lesões “de alongamento” (espargata, bailarinos) junto ao tendão proximal: recuperação lenta.' },
    { id: 'adutor_longo', nome: 'Adutor longo', camada: 'adutores', cor: 'adut', kw: ['adutor longo', 'adutores'],
      desc: 'Do púbis ao terço médio da linha áspera.',
      lesao: 'Lesão muscular na junção miotendinosa proximal (remate, mudança de direção); dor inguinal relacionada com os adutores.' },
    { id: 'adutor_curto', nome: 'Adutor curto', camada: 'adutores', cor: 'adut', kw: ['adutor curto'],
      desc: 'Profundo ao adutor longo e ao pectíneo.',
      lesao: 'Lesões associadas às do adutor longo; o nervo obturador passa à sua frente e atrás.' },
    { id: 'adutor_magno', nome: 'Adutor magno', camada: 'adutores', cor: 'adut', kw: ['adutor magno'],
      desc: 'Maior adutor; porção “isquiotibial” da tuberosidade isquiática ao tubérculo adutor. O hiato dos adutores deixa passar os vasos femorais.',
      lesao: 'Lesões da porção proximal podem simular lesão dos isquiotibiais (dor posterior e medial).' },
    { id: 'gracil', nome: 'Grácil', camada: 'adutores', cor: 'adut', kw: ['grácil'],
      desc: 'Adutor longo e fino, superficial e medial, até à pata de ganso.',
      lesao: 'Lesões menos frequentes; tendão usado como enxerto ligamentar.' },
    { id: 'sartorio', nome: 'Sartório', camada: 'outros', cor: 'musculos', kw: ['sartório', 'canal dos adutores'],
      desc: 'Cruza a coxa obliquamente da EIAS à pata de ganso; cobre o canal dos adutores (de Hunter).',
      lesao: 'Raramente lesado; referência anatómica para o bloqueio do canal dos adutores e o trajeto dos vasos femorais.' },
    { id: 'bit', nome: 'Banda iliotibial (trato iliotibial)', camada: 'outros', cor: 'tendao', kw: ['iliotibial', 'Ober', 'Noble'],
      desc: 'Espessamento lateral da fáscia lata, do TFL e glúteo máximo até ao tubérculo de Gerdy.',
      lesao: 'Síndrome da banda iliotibial (dor lateral do joelho); tensão avaliada pelo teste de Ober.' }
  ];
  const CASOS_COXA = [
    { p: 'Extremo de 23 anos sente picada posterior na coxa no final de um sprint (fase final de balanço). Toque no músculo mais frequentemente lesado.', alvo: 'biceps_longa' },
    { p: 'Bailarina sente dor posterior proximal numa espargata lenta; a RM mostra lesão junto ao tendão proximal largo do isquiotibial medial profundo. Toque no músculo.', alvo: 'semimembranoso' },
    { p: 'Esquiador aquático é puxado com a anca fletida e o joelho estendido; equimose extensa e gap posterior proximal. Toque no local da avulsão.', alvo: 'isquio' },
    { p: 'Médio de 19 anos sente dor anterior da coxa ao rematar; a RM mostra lesão da aponevrose central do ventre biarticular do quadricípite. Toque nele.', alvo: 'recto_femoral' },
    { p: 'Joelhada na face lateral da coxa; três semanas depois há massa dura e calcificação na radiografia. Toque no ventre mais frequentemente contundido nessa face.', alvo: 'vasto_lateral' },
    { p: 'Contusão profunda anterior contra o fémur com hematoma junto ao osso. Toque no vasto profundo ao recto femoral.', alvo: 'vasto_intermedio' },
    { p: 'Corredora de maratona com dor vaga na coxa, “fulcrum test” positivo e REDs. Toque no osso com fratura de stress.', alvo: 'femur' },
    { p: 'Futebolista com dor medial proximal da coxa após mudança de direção; dor à adução contra resistência. Toque no adutor mais frequentemente lesado.', alvo: 'adutor_longo' },
    { p: 'Após cirurgia do joelho, a reabilitação foca as fibras oblíquas distais do quadricípite que estabilizam a rótula. Toque nesse músculo.', alvo: 'vasto_medial' },
    { p: 'Dor posteromedial proximal que imita lesão dos isquiotibiais, mas a RM mostra lesão do adutor com porção “isquiotibial”. Toque nele.', alvo: 'adutor_magno' },
    { p: 'Que isquiotibial medial superficial tem um tendão longo usado com frequência como enxerto do LCA? Toque nele.', alvo: 'semitendinoso' },
    { p: 'Ciclista com dor lateral do joelho e teste de Ober positivo. Toque na estrutura que desce pela face lateral da coxa.', alvo: 'bit' }
  ];

  /* ================= COTOVELO ================= */
  const E_COTOVELO = [
    { id: 'umero', nome: 'Úmero distal', camada: 'ossos', kw: ['úmero distal', 'supracondiliana', 'capitellum'],
      desc: 'Tróclea (articula com o cúbito) e capitellum (com a cabeça do rádio); fossas coronoide e olecraniana.',
      lesao: 'Fratura supracondiliana na criança (queda com o braço em extensão); osteocondrite dissecante do capitellum em ginastas e lançadores adolescentes.' },
    { id: 'epicondilo_lat', nome: 'Epicôndilo lateral', camada: 'ossos', kw: ['epicôndilo lateral', 'epicondilite lateral', 'cotovelo de tenista'],
      desc: 'Origem do tendão comum dos extensores (sobretudo ECRB) e do complexo ligamentar lateral.',
      lesao: 'Tendinopatia lateral do cotovelo (“cotovelo de tenista”): dor à palpação 1–2 cm distal ao epicôndilo, à extensão resistida do punho e do 3.º dedo (Maudsley).' },
    { id: 'epicondilo_med', nome: 'Epicôndilo medial', camada: 'ossos', kw: ['epicôndilo medial', 'epicondilite medial', 'golfista', 'Little League'],
      desc: 'Origem da massa flexora-pronadora e do ligamento colateral cubital; o nervo cubital passa atrás dele.',
      lesao: 'Tendinopatia medial (“cotovelo de golfista”); no lançador adolescente, apofisite/avulsão do epicôndilo medial (“Little League elbow”).' },
    { id: 'olecraneo', nome: 'Olecrânio', camada: 'ossos', kw: ['olecrânio', 'bursite olecraniana', 'impacto posterior'],
      desc: 'Processo proximal do cúbito; inserção do tricípite. Encaixa na fossa olecraniana em extensão.',
      lesao: 'Bursite olecraniana (traumática ou séptica); conflito posteromedial e fratura de stress no lançador (sobrecarga em valgo-extensão).' },
    { id: 'ulna', nome: 'Cúbito (coronoide e diáfise)', camada: 'ossos', kw: ['cúbito', 'coronoide', 'tubérculo sublime'],
      desc: 'A apófise coronoide trava a luxação posterior; o tubérculo sublime (medial) recebe o feixe anterior do LCU.',
      lesao: 'Fratura da coronoide na luxação do cotovelo (“tríade terrível”: luxação + coronoide + cabeça do rádio).' },
    { id: 'cabeca_radio', nome: 'Cabeça do rádio', camada: 'ossos', kw: ['cabeça do rádio', 'pronação dolorosa'],
      desc: 'Articula com o capitellum e com a incisura radial do cúbito; roda dentro do ligamento anular na pronossupinação.',
      lesao: 'Fratura por queda sobre a mão em extensão (dor lateral, bloqueio da pronossupinação); na criança pequena, “pronação dolorosa” (subluxação sob o anular).' },
    { id: 'radio', nome: 'Rádio (diáfise proximal)', camada: 'ossos', kw: ['rádio proximal', 'tuberosidade do rádio'],
      desc: 'A tuberosidade do rádio, medial e anterior, recebe o tendão distal do bicípite.',
      lesao: 'Avulsão do tendão distal do bicípite da tuberosidade (ver bicípite).' },
    { id: 'lcu', nome: 'Ligamento colateral cubital (feixe anterior)', camada: 'ligamentos', esq: 1, kw: ['colateral cubital', 'LCU', 'Tommy John', 'valgo'],
      desc: 'Do epicôndilo medial ao tubérculo sublime; principal restritor do valgo entre 30° e 120° de flexão.',
      lesao: 'Insuficiência/rotura no lançador (fase de “late cocking”/aceleração): dor medial, perda de velocidade; moving valgus stress test. Reconstrução de “Tommy John”.' },
    { id: 'lcl', nome: 'Complexo ligamentar lateral (LCL e LUCL)', camada: 'ligamentos', esq: 1, kw: ['colateral lateral', 'LUCL', 'pivot-shift do cotovelo', 'instabilidade posterolateral'],
      desc: 'Do epicôndilo lateral ao ligamento anular e à crista do supinador (feixe cubital, LUCL).',
      lesao: 'Instabilidade rotatória posterolateral após luxação do cotovelo (queda sobre a mão, supinação + valgo + carga axial): lateral pivot-shift.' },
    { id: 'anular', nome: 'Ligamento anular', camada: 'ligamentos', esq: 1, kw: ['anular', 'pronação dolorosa'],
      desc: 'Anel fibroso preso ao cúbito que envolve o colo do rádio e o mantém junto à incisura radial.',
      lesao: '“Pronação dolorosa”: a cabeça do rádio desliza parcialmente sob o anular na tração do braço em criança < 5 anos; redução por supinação-flexão ou hiperpronação.' },
    { id: 'nervo_cubital', nome: 'Nervo cubital', camada: 'nervos', esq: 1, kw: ['nervo cubital', 'túnel cubital', 'ulnar'],
      desc: 'Passa no sulco atrás do epicôndilo medial (túnel cubital) e entra no antebraço entre as cabeças do flexor cubital do carpo.',
      lesao: 'Neuropatia por compressão/tração no lançador e em flexão prolongada: parestesias do 4.º–5.º dedos, Tinel no túnel cubital, teste de flexão do cotovelo.' },
    { id: 'biceps', nome: 'Bicípite braquial (tendão distal)', camada: 'musculos', kw: ['bicípite distal', 'hook test', 'bicípite'],
      desc: 'Insere-se na tuberosidade do rádio e, pela aponevrose bicipital, na fáscia medial do antebraço. Supinador potente e flexor do cotovelo.',
      lesao: 'Rotura distal por carga excêntrica com o cotovelo a 90° (homens 40–50 anos): dor anterior, “Popeye reverso”, hook test positivo — reparação precoce.' },
    { id: 'braquial', nome: 'Braquial', camada: 'musculos', kw: ['braquial', 'miosite'],
      desc: 'Profundo ao bicípite, insere-se na tuberosidade do cúbito; flexor puro do cotovelo.',
      lesao: 'Lesionado nas luxações do cotovelo; risco de miosite ossificante/calcificação heterotópica após luxação ou manipulação agressiva.' },
    { id: 'triceps', nome: 'Tricípite braquial', camada: 'musculos', kw: ['tricípite'],
      desc: 'Três cabeças com inserção no olecrânio; extensor do cotovelo.',
      lesao: 'Tendinopatia/avulsão distal (rara; halterofilistas, uso de esteroides anabolizantes, queda sobre a mão).' },
    { id: 'braquiorradial', nome: 'Braquiorradial', camada: 'musculos', kw: ['braquiorradial'],
      desc: 'Do bordo lateral do úmero distal à estiloide radial; flexor do cotovelo em posição neutra.',
      lesao: 'Raramente lesado; referência para o nervo radial, que passa entre ele e o braquial.' },
    { id: 'ecrl', nome: 'Extensor radial longo do carpo', camada: 'musculos', kw: ['extensor radial longo'],
      desc: 'Da crista supracondiliana lateral ao 2.º metacarpo; extensor e desviador radial do punho.',
      lesao: 'Pode participar na dor lateral; no punho, a sua intersecção com o 1.º compartimento causa a síndrome de intersecção.' },
    { id: 'ecrb', nome: 'Extensor radial curto do carpo (ECRB)', camada: 'musculos', kw: ['ECRB', 'extensor radial curto', 'epicondilite', 'tenista'],
      desc: 'Do epicôndilo lateral (tendão comum) ao 3.º metacarpo; estabiliza o punho na preensão.',
      lesao: 'Tendão primariamente envolvido na tendinopatia lateral do cotovelo (alterações degenerativas, não inflamatórias): backhand no ténis, preensão repetida.' },
    { id: 'extensor_comum', nome: 'Extensor comum dos dedos', camada: 'musculos', kw: ['extensor comum', 'extensor dos dedos'],
      desc: 'Do epicôndilo lateral aos dedos 2–5; parte do tendão comum dos extensores.',
      lesao: 'Pode estar envolvido na tendinopatia lateral; extensão resistida do 3.º dedo (Maudsley) dolorosa.' },
    { id: 'supinador', nome: 'Supinador', camada: 'musculos', kw: ['supinador', 'interósseo posterior', 'túnel radial'],
      desc: 'Envolve o rádio proximal; o nervo interósseo posterior atravessa-o sob a arcada de Frohse.',
      lesao: 'Síndrome do túnel radial (dor lateral 4–5 cm distal ao epicôndilo, simula epicondilite) ou paralisia do interósseo posterior (queda dos dedos sem queda do punho).' },
    { id: 'anconeu', nome: 'Ancóneo', camada: 'musculos', kw: ['ancóneo'],
      desc: 'Pequeno músculo posterolateral do epicôndilo lateral ao olecrânio; estabilizador posterolateral.',
      lesao: 'Raramente lesado; atravessado por abordagens cirúrgicas laterais.' },
    { id: 'flexor_pronador', nome: 'Massa flexora-pronadora (pronador redondo, FCR, palmar longo, FDS)', camada: 'musculos', kw: ['flexor-pronadora', 'pronador redondo', 'epicondilite medial', 'golfista'],
      desc: 'Origem comum no epicôndilo medial; flexores do punho e dos dedos e pronadores. Estabilizador dinâmico contra o valgo.',
      lesao: 'Tendinopatia medial do cotovelo (golfe, lançamento, ténis com forehand/serviço); o pronador redondo pode comprimir o nervo mediano.' },
    { id: 'fcu', nome: 'Flexor cubital do carpo', camada: 'musculos', kw: ['flexor cubital do carpo', 'FCU'],
      desc: 'Duas cabeças (umeral e cubital) unidas pela arcada de Osborne, por onde entra o nervo cubital; insere-se no pisiforme.',
      lesao: 'A arcada entre as suas cabeças é local frequente de compressão do nervo cubital.' }
  ];
  const CASOS_COTOVELO = [
    { p: 'Tenista amador de 45 anos com dor lateral 1–2 cm distal ao epicôndilo e dor à extensão resistida do punho. Toque no tendão primariamente envolvido.', alvo: 'ecrb' },
    { p: 'No mesmo doente, toque na estrutura óssea onde se insere o tendão comum dos extensores.', alvo: 'epicondilo_lat' },
    { p: 'Lançador de basebol de 20 anos com dor medial na fase de aceleração e perda de velocidade; moving valgus stress test positivo. Toque no ligamento lesado.', alvo: 'lcu' },
    { p: 'Lançador de 12 anos com dor medial e alargamento da apófise na radiografia comparativa (“Little League elbow”). Toque no osso.', alvo: 'epicondilo_med' },
    { p: 'Halterofilista de 44 anos sente estalido anterior ao baixar a barra com o cotovelo a 90°; hook test positivo. Toque no tendão roto.', alvo: 'biceps' },
    { p: 'Criança de 3 anos que foi puxada pela mão; não usa o braço e mantém-no em pronação. Toque no ligamento sob o qual a cabeça do rádio subluxou.', alvo: 'anular' },
    { p: 'Queda sobre a mão em extensão; dor lateral e bloqueio da pronossupinação, derrame na radiografia (“sinal da vela”). Toque no osso fraturado.', alvo: 'cabeca_radio' },
    { p: 'Após luxação do cotovelo, lateral pivot-shift positivo (instabilidade rotatória posterolateral). Toque no complexo ligamentar lesado.', alvo: 'lcl' },
    { p: 'Ciclista com parestesias do 4.º e 5.º dedos, pior com o cotovelo fletido; Tinel positivo atrás do epicôndilo medial. Toque na estrutura comprimida.', alvo: 'nervo_cubital' },
    { p: 'Golfista com dor medial ao flexionar o punho e pronar contra resistência. Toque no grupo muscular envolvido.', alvo: 'flexor_pronador' },
    { p: 'Tumefação flutuante na ponta posterior do cotovelo após quedas repetidas em pavilhão. Toque no osso sobre o qual está a bursa.', alvo: 'olecraneo' },
    { p: 'Dor lateral 4–5 cm distal ao epicôndilo e fraqueza da extensão dos dedos, sem queda do punho (nervo interósseo posterior). Toque no músculo que o nervo atravessa.', alvo: 'supinador' },
    { p: 'Luxação do cotovelo com fratura de uma apófise que trava o deslocamento posterior (“tríade terrível”). Toque no osso.', alvo: 'ulna' },
    { p: 'Após luxação do cotovelo surge calcificação no flexor profundo ao bicípite. Toque nesse músculo.', alvo: 'braquial' }
  ];

  /* ================= PUNHO E MÃO ================= */
  const E_PUNHO = [
    { id: 'radio', nome: 'Rádio distal', camada: 'ossos', kw: ['rádio distal', 'Colles', 'fise do rádio'],
      desc: 'Superfície articular para o escafoide e semilunar; estiloide radial e tubérculo de Lister.',
      lesao: 'Fratura de Colles (queda sobre a mão em extensão); “punho do ginasta”: lesão de stress da fise distal do rádio em ginastas jovens.' },
    { id: 'ulna', nome: 'Cúbito distal (cabeça e estiloide)', camada: 'ossos', kw: ['estiloide cubital', 'cúbito distal', 'variância'],
      desc: 'Cabeça do cúbito e estiloide, onde se insere o complexo da fibrocartilagem triangular.',
      lesao: 'Variância cubital positiva → síndrome de impactação cubitocárpica; fratura da estiloide associada a lesões da TFCC.' },
    { id: 'escafoide', nome: 'Escafoide', camada: 'ossos', kw: ['escafoide', 'tabaqueira'],
      desc: 'Liga as fileiras proximal e distal do carpo; irrigação retrógrada (de distal para proximal).',
      lesao: 'Fratura por queda sobre a mão em extensão: dor na tabaqueira anatómica e no tubérculo; radiografias iniciais podem ser normais. Risco de pseudartrose e necrose do polo proximal.' },
    { id: 'semilunar', nome: 'Semilunar', camada: 'ossos', kw: ['semilunar', 'Kienböck', 'perissemilunar'],
      desc: 'Osso central da fileira proximal, articula com o rádio; “pedra angular” do carpo.',
      lesao: 'Doença de Kienböck (osteonecrose); luxação perissemilunar/semilunar em traumatismos de alta energia em hiperextensão.' },
    { id: 'piramidal', nome: 'Piramidal', camada: 'ossos', kw: ['piramidal'],
      desc: 'Fileira proximal, do lado cubital; articula com o pisiforme.',
      lesao: 'Fratura dorsal por avulsão (“chip”) na queda sobre a mão — a 2.ª fratura do carpo mais frequente.' },
    { id: 'pisiforme', nome: 'Pisiforme', camada: 'ossos', kw: ['pisiforme', 'Guyon'],
      desc: 'Sesamoide no tendão do flexor cubital do carpo; parede do canal de Guyon.',
      lesao: 'Fratura por impacto direto (raquetas, quedas); o nervo cubital passa junto dele no canal de Guyon (paralisia do ciclista).' },
    { id: 'trapezio', nome: 'Trapézio', camada: 'ossos', kw: ['trapézio', 'rizartrose'],
      desc: 'Articula em sela com o 1.º metacarpo (articulação trapeziometacarpal).',
      lesao: 'Rizartrose (artrose trapeziometacarpal); fratura da crista do trapézio rara.' },
    { id: 'trapezoide', nome: 'Trapezoide', camada: 'ossos', kw: ['trapezoide'],
      desc: 'Pequeno osso da fileira distal entre o trapézio e o capitato; articula com o 2.º metacarpo.',
      lesao: 'Fraturas raras; luxações em traumatismos axiais do 2.º metacarpo.' },
    { id: 'capitato', nome: 'Capitato', camada: 'ossos', kw: ['capitato'],
      desc: 'Maior osso do carpo, centro da fileira distal; articula com o 3.º metacarpo.',
      lesao: 'Fratura do colo em lesões perissemilunares (síndrome escafocapitato).' },
    { id: 'hamato', nome: 'Hamato (gancho)', camada: 'ossos', kw: ['hamato', 'gancho do hamato'],
      desc: 'O gancho, palmar, é parede do túnel cárpico e do canal de Guyon.',
      lesao: 'Fratura do gancho em golfistas, tenistas e jogadores de basebol (cabo do taco/raqueta contra a palma); dor hipotenar, pode irritar o nervo cubital.' },
    { id: 'mc1', nome: '1.º metacarpo', camada: 'ossos', kw: ['1.º metacarpo', 'Bennett'],
      desc: 'Muito móvel na articulação trapeziometacarpal, permite a oponência do polegar.',
      lesao: 'Fratura-luxação de Bennett (intra-articular da base) por carga axial com o polegar fletido (soco).' },
    { id: 'metacarpos', nome: 'Metacarpos 2.º–4.º', camada: 'ossos', kw: ['metacarpo'],
      desc: 'Arco transverso da mão; o 2.º e 3.º são fixos, o 4.º mais móvel.',
      lesao: 'Fraturas por impacto direto ou soco; avaliar rotação (sobreposição dos dedos em flexão).' },
    { id: 'mc5', nome: '5.º metacarpo', camada: 'ossos', kw: ['5.º metacarpo', 'boxer'],
      desc: 'Metacarpo mais móvel; o colo é o ponto fraco.',
      lesao: '“Fratura do boxeur”: colo do 5.º metacarpo por soco com o punho fechado; tolera bastante angulação, mas não rotação.' },
    { id: 'falange_polegar', nome: 'Falange proximal do polegar', camada: 'ossos', kw: ['falange proximal do polegar', 'Stener'],
      desc: 'A sua base recebe o ligamento colateral cubital da metacarpofalângica do polegar.',
      lesao: 'Avulsão da base (lado cubital) no “polegar do esquiador”.' },
    { id: 'falanges', nome: 'Falanges proximais e médias (2.º–5.º)', camada: 'ossos', kw: ['falange', 'interfalângica', 'placa volar'],
      desc: 'Articulações interfalângicas proximais estabilizadas pelos colaterais e pela placa volar.',
      lesao: 'Luxação dorsal da IFP e lesão da placa volar (bola contra a ponta do dedo); “dedo jammed”.' },
    { id: 'falanges_distais', nome: 'Falanges distais', camada: 'ossos', kw: ['falange distal', 'mallet', 'jersey'],
      desc: 'Recebem o tendão extensor terminal (dorsal) e o flexor profundo (palmar).',
      lesao: '“Mallet finger”: flexão forçada da IFD em extensão (bola) → avulsão do extensor terminal. “Jersey finger”: avulsão do flexor profundo (agarrar a camisola), 4.º dedo.' },
    { id: 'retinaculo', nome: 'Retináculo dos flexores (ligamento transverso do carpo)', camada: 'ligamentos', kw: ['retináculo', 'túnel cárpico', 'carpal'],
      desc: 'Teto do túnel cárpico, entre o escafoide/trapézio e o pisiforme/hamato; por baixo passam o nervo mediano e 9 tendões flexores.',
      lesao: 'Síndrome do túnel cárpico (compressão do mediano): Phalen, Tinel e Durkan; seccionado na descompressão cirúrgica.' },
    { id: 'tfcc', nome: 'Fibrocartilagem triangular (TFCC)', camada: 'ligamentos', esq: 1, kw: ['TFCC', 'fibrocartilagem triangular', 'cubital do punho'],
      desc: 'Disco e ligamentos entre o cúbito distal e o carpo; estabiliza a radiocubital distal e amortece carga cubital.',
      lesao: 'Dor cubital do punho após queda ou rotação forçada (ténis, golfe, ginástica); dor com desvio cubital e carga, sinal da fóvea positivo.' },
    { id: 'escafossemilunar', nome: 'Ligamento escafossemilunar', camada: 'ligamentos', esq: 1, kw: ['escafossemilunar', 'Watson', 'DISI'],
      desc: 'Une o escafoide ao semilunar (porção dorsal mais forte); chave da estabilidade do carpo.',
      lesao: 'Rotura na queda sobre a mão em extensão e desvio cubital: teste de Watson, diástase escafossemilunar (> 3 mm) e DISI na evolução.' },
    { id: 'lcu_polegar', nome: 'Ligamento colateral cubital da MCF do polegar', camada: 'ligamentos', esq: 1, kw: ['polegar do esquiador', 'gamekeeper', 'colateral cubital do polegar'],
      desc: 'Do colo do 1.º metacarpo à base da falange proximal, do lado cubital; restringe o valgo (abdução radial) do polegar.',
      lesao: '“Polegar do esquiador”: abdução forçada (queda com o bastão). A lesão de Stener (aponevrose do adutor interposta) impede a cicatrização → cirurgia.' },
    { id: 'nervo_mediano', nome: 'Nervo mediano (no túnel cárpico)', camada: 'nervos', esq: 1, tec: 'phalen', kw: ['mediano', 'túnel cárpico', 'Phalen'],
      desc: 'Passa sob o retináculo dos flexores; sensibilidade dos 3,5 primeiros dedos (face palmar) e motor da eminência tenar.',
      lesao: 'Síndrome do túnel cárpico: parestesias noturnas dos três primeiros dedos, Phalen/Tinel positivos, atrofia tenar nos casos avançados; aumento da área de secção na ecografia.' },
    { id: 'primeiro_compartimento', nome: '1.º compartimento extensor (abdutor longo e extensor curto do polegar)', camada: 'musculos', tec: 'finkelstein', kw: ['De Quervain', 'Finkelstein', '1.º compartimento'],
      desc: 'Tendões que passam sobre a estiloide radial num túnel osteofibroso.',
      lesao: 'Tenossinovite de De Quervain (remo, pais de recém-nascidos, golfe): dor na estiloide radial, Finkelstein/Eichhoff positivo; síndrome de intersecção mais proximal.' },
    { id: 'epl', nome: 'Extensor longo do polegar', camada: 'musculos', kw: ['extensor longo do polegar', 'Lister'],
      desc: 'Contorna o tubérculo de Lister (3.º compartimento) até à falange distal do polegar.',
      lesao: 'Rotura tardia após fratura do rádio distal (mesmo sem desvio), por atrito/isquemia junto ao tubérculo de Lister.' },
    { id: 'ecu', nome: 'Extensor cubital do carpo (ECU)', camada: 'musculos', kw: ['ECU', 'extensor cubital do carpo'],
      desc: 'Passa no 6.º compartimento, num sulco do cúbito distal estabilizado pela sua bainha própria.',
      lesao: 'Tendinopatia e instabilidade/subluxação do ECU (ténis, backhand a duas mãos): estalido doloroso em supinação e desvio cubital.' },
    { id: 'ecr', nome: 'Extensores radiais do carpo (longo e curto)', camada: 'musculos', kw: ['extensores radiais', 'intersecção'],
      desc: '2.º compartimento extensor, inseridos no 2.º e 3.º metacarpos.',
      lesao: 'Síndrome de intersecção: crepitação dolorosa 4–6 cm proximal ao punho onde o 1.º compartimento os cruza (remo, canoagem).' },
    { id: 'extensor_dedos', nome: 'Extensor comum dos dedos', camada: 'musculos', kw: ['extensor comum', 'banda sagital'],
      desc: '4.º compartimento; continua pelo aparelho extensor até às falanges.',
      lesao: 'Rotura da banda sagital (“boxer’s knuckle”) com luxação do tendão extensor na MCF.' },
    { id: 'flexores_dedos', nome: 'Flexores superficial e profundo dos dedos', camada: 'musculos', kw: ['flexor profundo', 'flexor superficial', 'polias', 'jersey'],
      desc: 'Atravessam o túnel cárpico; nos dedos são mantidos junto ao osso pelas polias (A2 e A4 críticas).',
      lesao: 'Rotura de polias (A2) em escaladores (preensão em “crimp”); avulsão do profundo (“jersey finger”); dedo em gatilho (A1).' },
    { id: 'fpl', nome: 'Flexor longo do polegar', camada: 'musculos', kw: ['flexor longo do polegar'],
      desc: 'Atravessa o túnel cárpico, o mais radial, até à falange distal do polegar.',
      lesao: 'Dedo em gatilho do polegar; avulsão rara.' },
    { id: 'fcr', nome: 'Flexor radial do carpo', camada: 'musculos', kw: ['flexor radial do carpo'],
      desc: 'Passa num túnel próprio junto ao trapézio, fora do túnel cárpico; insere-se no 2.º metacarpo.',
      lesao: 'Tendinopatia do FCR (dor palmar radial) — diagnóstico diferencial de De Quervain e de rizartrose.' },
    { id: 'fcu', nome: 'Flexor cubital do carpo', camada: 'musculos', kw: ['flexor cubital do carpo'],
      desc: 'Insere-se no pisiforme e, através dele, no hamato e 5.º metacarpo.',
      lesao: 'Tendinopatia insercional junto ao pisiforme (raquetas, golfe).' },
    { id: 'pronador_quadrado', nome: 'Pronador quadrado', camada: 'musculos', kw: ['pronador quadrado'],
      desc: 'Profundo, sobre o rádio e cúbito distais; principal pronador e estabilizador da radiocubital distal.',
      lesao: 'Edema/hemorragia nas fraturas do rádio distal (sinal radiográfico da gordura do pronador).' }
  ];
  const CASOS_PUNHO = [
    { p: 'Guarda-redes de 20 anos cai sobre a mão em extensão; dor na tabaqueira anatómica com radiografia inicial normal. Toque no osso a proteger até prova em contrário.', alvo: 'escafoide' },
    { p: 'Remadora com dor na estiloide radial e Finkelstein positivo. Toque nos tendões envolvidos.', alvo: 'primeiro_compartimento' },
    { p: 'Parestesias noturnas do polegar, indicador e médio; Phalen positivo. Toque na estrutura comprimida.', alvo: 'nervo_mediano' },
    { p: 'No mesmo doente, toque na estrutura que forma o teto do túnel e que é seccionada na cirurgia.', alvo: 'retinaculo' },
    { p: 'Esquiador cai com o bastão na mão; instabilidade em valgo da MCF do polegar. Toque no ligamento lesado.', alvo: 'lcu_polegar' },
    { p: 'Golfista com dor hipotenar após bater no chão com o taco; TC mostra fratura do gancho. Toque no osso.', alvo: 'hamato' },
    { p: 'Pugilista amador com deformidade do bordo cubital da mão após um soco mal dado. Toque no osso da “fratura do boxeur”.', alvo: 'mc5' },
    { p: 'Tenista com dor cubital do punho, sinal da fóvea positivo e dor com desvio cubital em carga. Toque na estrutura lesada.', alvo: 'tfcc' },
    { p: 'Tenista com estalido doloroso no dorso cubital do punho em supinação e desvio cubital (backhand). Toque no tendão.', alvo: 'ecu' },
    { p: 'Queda sobre a mão em extensão; teste de Watson positivo e diástase de 4 mm entre dois ossos do carpo. Toque no ligamento lesado.', alvo: 'escafossemilunar' },
    { p: 'Jogador de voleibol com a ponta do dedo “caída” após uma bola contra o dedo estendido (mallet finger). Toque no osso onde ocorre a avulsão.', alvo: 'falanges_distais' },
    { p: 'Ginasta de 13 anos com dor dorsal do punho em carga e alargamento da fise na radiografia. Toque no osso.', alvo: 'radio' },
    { p: 'Seis semanas depois de uma fratura do rádio distal sem desvio, o doente deixa de conseguir estender o polegar. Toque no tendão roto.', alvo: 'epl' },
    { p: 'Escalador sente um estalido na base do dedo anelar ao agarrar uma presa em “crimp”. Toque no grupo de tendões cujas polias se romperam.', alvo: 'flexores_dedos' },
    { p: 'Osteonecrose do osso central da fileira proximal do carpo (Kienböck). Toque nele.', alvo: 'semilunar' },
    { p: 'Soco com o polegar fletido: fratura intra-articular da base de um metacarpo (Bennett). Toque nele.', alvo: 'mc1' }
  ];

  /* ================= COLUNA LOMBAR ================= */
  const E_LOMBAR = [
    { id: 'l1_l3', nome: 'Vértebras L1–L3', camada: 'ossos', kw: ['L1', 'L2', 'L3', 'fratura vertebral'],
      desc: 'Corpos grandes (carga axial) e articulações facetárias em plano sagital (limitam a rotação).',
      lesao: 'Fraturas por compressão ou burst na junção toracolombar (queda de altura — associar à fratura do calcâneo); fraturas dos processos transversos por impacto direto.' },
    { id: 'l4', nome: 'Vértebra L4', camada: 'ossos', kw: ['L4'],
      desc: 'Nível de maior mobilidade e carga com L5; o disco L4-L5 está por baixo.',
      lesao: 'Espondilolistese degenerativa L4-L5 no adulto mais velho.' },
    { id: 'l5', nome: 'Vértebra L5 (pars interarticularis)', camada: 'ossos', tec: 'slr', kw: ['L5', 'espondilólise', 'pars', 'espondilolistese'],
      desc: 'A pars interarticularis, entre as apófises articulares, sofre o maior stress em extensão com rotação.',
      lesao: 'Espondilólise (fratura de stress da pars, sobretudo L5) em adolescentes de ginástica, críquete, dança e futebol: dor em extensão (teste de extensão unipodal); RM sem contraste ou TC.' },
    { id: 'pars', nome: 'Pars interarticularis de L5', camada: 'ossos', kw: ['pars interarticularis', 'espondilólise', 'Scottie'],
      desc: 'Istmo ósseo da lâmina entre as apófises articulares superior e inferior; na radiografia oblíqua corresponde ao “pescoço do cão escocês”.',
      lesao: 'Espondilólise: fratura de stress por extensão e rotação repetidas (ginástica, críquete — bowlers rápidos, dança, futebol). Bilateral → pode evoluir para espondilolistese ístmica L5-S1. Tratamento: repouso relativo da extensão e reabilitação; RM (edema) para estadiar.' },
    { id: 'sacro', nome: 'Sacro', camada: 'ossos', kw: ['sacro', 'sacroilíaca'],
      desc: 'Base da coluna; o promontório e a plataforma S1 recebem o disco L5-S1.',
      lesao: 'Espondilolistese ístmica L5-S1 (L5 desliza para a frente sobre S1); fratura de stress do sacro em corredoras.' },
    { id: 'iliaco', nome: 'Osso ilíaco (articulação sacroilíaca)', camada: 'ossos', kw: ['sacroilíaca', 'crista ilíaca'],
      desc: 'Articula com o sacro; a crista ilíaca serve de referência para o nível L4-L5.',
      lesao: 'Dor sacroilíaca: dor glútea/lombar baixa, ≥ 3 testes de provocação positivos (distração, compressão, thigh thrust, Gaenslen, sacral thrust).' },
    { id: 'discos', nome: 'Discos L1-L2 a L3-L4', camada: 'discos', cor: 'cartilagem', kw: ['disco', 'L3-L4', 'femoral'],
      desc: 'Anel fibroso periférico e núcleo pulposo central; amortecem e distribuem carga.',
      lesao: 'Hérnias altas comprimem L3/L4 (dor anterior da coxa, reflexo rotuliano diminuído, teste do nervo femoral positivo).' },
    { id: 'disco_l4l5', nome: 'Disco L4-L5', camada: 'discos', cor: 'cartilagem', tec: 'slr', kw: ['L4-L5', 'hérnia discal', 'L5'],
      desc: 'Um dos dois discos que mais se lesam; uma hérnia posterolateral comprime a raiz L5.',
      lesao: 'Radiculopatia L5: dor no dorso do pé e hálux, fraqueza do extensor longo do hálux e da dorsiflexão; Lasègue positivo.' },
    { id: 'disco_l5s1', nome: 'Disco L5-S1', camada: 'discos', cor: 'cartilagem', tec: 'slr', kw: ['L5-S1', 'S1', 'ciática', 'cauda equina'],
      desc: 'Último disco móvel; hérnia posterolateral comprime a raiz S1.',
      lesao: 'Radiculopatia S1: dor na planta/bordo lateral do pé, reflexo aquiliano diminuído, fraqueza da flexão plantar. Sinais de alarme de cauda equina: anestesia em sela, retenção urinária.' },
    { id: 'multifido', nome: 'Multífido', camada: 'musculos', kw: ['multífido', 'estabilizador'],
      desc: 'Músculo profundo segmentar junto às lâminas e processos espinhosos; controlo intervertebral.',
      lesao: 'Atrofia e infiltração gorda do nível doloroso na lombalgia; alvo do treino de controlo motor.' },
    { id: 'eretores', nome: 'Eretores da coluna (iliocostal e longuíssimo)', camada: 'musculos', kw: ['eretores', 'paravertebral', 'lombalgia'],
      desc: 'Massa paravertebral superficial; extensores da coluna e controlo excêntrico da flexão.',
      lesao: 'Lombalgia mecânica/“distensão” muscular por levantamento de cargas; espasmo antálgico. Na lombalgia inespecífica: educação e manter-se ativo.' },
    { id: 'quadrado_lombar', nome: 'Quadrado lombar', camada: 'musculos', kw: ['quadrado lombar'],
      desc: 'Da crista ilíaca à 12.ª costela e processos transversos; flexão lateral e estabilização da pelve.',
      lesao: 'Dor lombar lateral com inclinação; sobrecarga em assimetrias da marcha.' },
    { id: 'psoas', nome: 'Psoas maior', camada: 'musculos', kw: ['psoas'],
      desc: 'Dos corpos e processos transversos lombares ao pequeno trocânter; o plexo lombar atravessa-o.',
      lesao: 'Encurtamento associado a hiperlordose; abcesso do psoas (diagnóstico diferencial de dor lombar com febre e flexão antálgica da anca).' },
    { id: 'raiz_l4', nome: 'Raiz nervosa L4', camada: 'nervos', esq: 1, kw: ['raiz L4', 'L4', 'reflexo rotuliano'],
      desc: 'Sai pelo foramen L4-L5. Dermátomo: face anterior da perna e bordo medial do pé; miótomo: tibial anterior/quadricípite; reflexo rotuliano.',
      lesao: 'Comprimida por hérnia foraminal/extraforaminal L4-L5 ou por hérnia posterolateral L3-L4: dor anteromedial da perna, fraqueza da extensão do joelho e da dorsiflexão, reflexo rotuliano diminuído.' },
    { id: 'raiz_l5', nome: 'Raiz nervosa L5', camada: 'nervos', esq: 1, tec: 'slr', kw: ['raiz L5', 'L5', 'extensor longo do hálux'],
      desc: 'Atravessa o recesso lateral ao nível do disco L4-L5 e sai pelo foramen L5-S1. Dermátomo: face lateral da perna e dorso do pé até ao hálux; miótomo: extensor longo do hálux, glúteo médio.',
      lesao: 'Radiculopatia L5 (hérnia posterolateral L4-L5): fraqueza do extensor do hálux e da dorsiflexão (marcha em steppage nos casos graves), sem reflexo típico afetado; Lasègue positivo.' },
    { id: 'raiz_s1', nome: 'Raiz nervosa S1', camada: 'nervos', esq: 1, tec: 'slr', kw: ['raiz S1', 'S1', 'aquiliano'],
      desc: 'Atravessa o recesso lateral ao nível do disco L5-S1 e sai pelo 1.º foramen sagrado. Dermátomo: planta e bordo lateral do pé; miótomo: tricípite sural, peroniais; reflexo aquiliano.',
      lesao: 'Radiculopatia S1 (hérnia posterolateral L5-S1): dor posterior da coxa e perna até à planta, fraqueza para andar em pontas dos pés, reflexo aquiliano diminuído/abolido.' }
  ];
  const CASOS_LOMBAR = [
    { p: 'Ginasta de 14 anos com dor lombar baixa em extensão, pior no teste de extensão unipodal; a RM mostra edema da pars. Toque na vértebra mais frequentemente afetada.', alvo: 'l5' },
    { p: 'Bowler rápido de críquete, 16 anos, com dor lombar unilateral em extensão e rotação; a TC mostra traço de fratura no “pescoço do cão escocês”. Toque na estrutura fraturada.', alvo: 'pars' },
    { p: 'Hérnia posterolateral L4-L5 com fraqueza do extensor longo do hálux e parestesias do dorso do pé. Toque na raiz comprimida.', alvo: 'raiz_l5' },
    { p: 'Reflexo aquiliano abolido, dor até à planta do pé e dificuldade em andar em pontas. Toque na raiz afetada.', alvo: 'raiz_s1' },
    { p: 'Hérnia foraminal L4-L5 com dor anteromedial da perna e reflexo rotuliano diminuído. Toque na raiz que sai por esse foramen.', alvo: 'raiz_l4' },
    { p: 'Carpinteiro de 38 anos com ciática até ao dorso do pé e fraqueza da extensão do hálux; Lasègue positivo. Toque no disco mais provavelmente herniado.', alvo: 'disco_l4l5' },
    { p: 'Dor no bordo lateral do pé e reflexo aquiliano abolido após levantar peso. Toque no disco.', alvo: 'disco_l5s1' },
    { p: 'Dor na face anterior da coxa, reflexo rotuliano diminuído e teste do nervo femoral positivo. Toque nos discos implicados.', alvo: 'discos' },
    { p: 'Na espondilolistese ístmica de grau I, que osso fica por baixo da vértebra que desliza para a frente? Toque nele.', alvo: 'sacro' },
    { p: 'Queda de 4 m sobre os pés com fratura do calcâneo; dor na junção toracolombar. Toque nas vértebras onde procurar fratura por compressão.', alvo: 'l1_l3' },
    { p: 'Dor glútea e lombar baixa; distração, compressão e thigh thrust reproduzem a dor. Toque no osso que forma a articulação com o sacro.', alvo: 'iliaco' },
    { p: 'Na lombalgia crónica, a RM mostra atrofia e infiltração gorda do músculo profundo segmentar ao nível doloroso. Toque nele.', alvo: 'multifido' },
    { p: 'Levantador de pesos com dor lombar paravertebral e espasmo após um peso-morto, sem sinais radiculares. Toque no grupo muscular.', alvo: 'eretores' },
    { p: 'Dor lombar lateral entre a 12.ª costela e a crista ilíaca, agravada pela inclinação para o lado oposto. Toque no músculo.', alvo: 'quadrado_lombar' },
    { p: 'Febre, dor lombar e anca em flexão antálgica; TC com coleção num músculo atravessado pelo plexo lombar. Toque nele.', alvo: 'psoas' },
    { p: 'Doente de 65 anos com claudicação neurogénica e listese degenerativa no nível acima de L5. Toque na vértebra que desliza.', alvo: 'l4' }
  ];

  /* ================= COLUNA CERVICAL ================= */
  const E_CERVICAL = [
    { id: 'occipital', nome: 'Occipital (base do crânio)', camada: 'ossos', kw: ['occipital', 'cefaleia cervicogénica'],
      desc: 'Articula com o atlas (articulação atlanto-occipital: flexão-extensão “do sim”).',
      lesao: 'Dor occipital/cefaleia cervicogénica (C1-C3); fratura dos côndilos em traumatismos graves.' },
    { id: 'atlas', nome: 'Atlas (C1)', camada: 'ossos', kw: ['atlas', 'C1', 'Jefferson'],
      desc: 'Anel sem corpo vertebral; as massas laterais suportam o crânio.',
      lesao: 'Fratura de Jefferson (burst do anel) por carga axial — mergulho em águas pouco profundas, placagem de cabeça.' },
    { id: 'axis', nome: 'Áxis (C2)', camada: 'ossos', kw: ['áxis', 'C2', 'enforcado'],
      desc: 'Corpo com o processo odontoide; a articulação atlantoaxial faz ~50% da rotação cervical (“do não”).',
      lesao: 'Fratura dos pedículos (“do enforcado”) em hiperextensão.' },
    { id: 'odontoide', nome: 'Processo odontoide (dente do áxis)', camada: 'ossos', kw: ['odontoide', 'atlantoaxial', 'Down'],
      desc: 'Projeta-se para cima e articula com o arco anterior do atlas, mantido pelo ligamento transverso.',
      lesao: 'Fratura do odontoide (quedas em idosos, traumatismos de alta energia); instabilidade atlantoaxial na trissomia 21 — atenção nos desportos de contacto.' },
    { id: 'c3_c4', nome: 'Vértebras C3–C4', camada: 'ossos', kw: ['C3', 'C4'],
      desc: 'Vértebras cervicais típicas com uncovertebrais (Luschka) e facetárias a 45°.',
      lesao: 'Raiz C4: dor no ombro sem défice motor claro; lesões facetárias no whiplash.' },
    { id: 'c5', nome: 'Vértebra C5', camada: 'ossos', kw: ['C5', 'tetraplegia', 'spear'],
      desc: 'Nível central da lordose cervical, muito solicitado em flexão.',
      lesao: 'Lesão por carga axial com o pescoço fletido (“spear tackling”): a coluna perde a lordose e falha em compressão (fratura-luxação C4–C6).' },
    { id: 'c6', nome: 'Vértebra C6', camada: 'ossos', kw: ['C6', 'raiz C6'],
      desc: 'O tubérculo anterior (carotídeo) é palpável; nível frequente de espondilose.',
      lesao: 'Espondilose C5-C6/C6-C7: osteófitos uncovertebrais estreitam os foramens (radiculopatia).' },
    { id: 'c7', nome: 'Vértebra C7 (proeminente)', camada: 'ossos', kw: ['C7', 'proeminente', 'clay-shoveler'],
      desc: 'Processo espinhoso longo e palpável; transição cervicotorácica.',
      lesao: 'Fratura por avulsão do processo espinhoso (“clay-shoveler”) por contração violenta do trapézio/romboides; costela cervical em C7 (desfiladeiro torácico).' },
    { id: 'discos', nome: 'Discos C2-C3, C3-C4, C4-C5 e C7-T1', camada: 'discos', cor: 'cartilagem', kw: ['disco cervical'],
      desc: 'Discos cervicais mais finos à frente e mais altos atrás que contribuem para a lordose.',
      lesao: 'Hérnia C4-C5 → raiz C5 (deltoide, bicípite, reflexo bicipital); C7-T1 → raiz C8 (flexores dos dedos, bordo cubital).' },
    { id: 'disco_c5c6', nome: 'Disco C5-C6', camada: 'discos', cor: 'cartilagem', tec: 'spurling', kw: ['C5-C6', 'radiculopatia', 'Spurling'],
      desc: 'Um dos níveis mais móveis e mais degenerados; comprime a raiz C6.',
      lesao: 'Radiculopatia C6: dor até ao polegar/indicador, fraqueza do bicípite e extensores do punho, reflexo estilorradial diminuído; Spurling positivo.' },
    { id: 'disco_c6c7', nome: 'Disco C6-C7', camada: 'discos', cor: 'cartilagem', tec: 'spurling', kw: ['C6-C7', 'C7', 'tricípite'],
      desc: 'Nível de radiculopatia mais frequente; comprime a raiz C7.',
      lesao: 'Radiculopatia C7: dor até ao dedo médio, fraqueza do tricípite, reflexo tricipital diminuído; alívio com a mão sobre a cabeça (abdução do ombro).' },
    { id: 'lig_transverso', nome: 'Ligamento transverso do atlas', camada: 'ligamentos', esq: 1, kw: ['ligamento transverso', 'atlantoaxial'],
      desc: 'Passa atrás do odontoide entre as massas laterais do atlas; impede a translação anterior do atlas.',
      lesao: 'Laxidez na trissomia 21 e na artrite reumatoide (instabilidade atlantoaxial; intervalo atlanto-dental aumentado); rotura traumática rara.' },
    { id: 'primeira_costela', nome: '1.ª costela', camada: 'ossos', kw: ['1.ª costela', 'desfiladeiro torácico'],
      desc: 'Pavimento do triângulo dos escalenos, por onde passam o plexo braquial e a artéria subclávia.',
      lesao: 'Síndrome do desfiladeiro torácico (atletas overhead, nadadores); fratura de stress da 1.ª costela em lançadores e remadores.' },
    { id: 'ecm', nome: 'Esternocleidomastoideu', camada: 'musculos', kw: ['esternocleidomastoideu', 'ECM', 'torcicolo'],
      desc: 'Do esterno e clavícula à mastoide; roda a cabeça para o lado oposto e flete o pescoço.',
      lesao: 'Torcicolo; contratura protetora após entorse cervical (whiplash).' },
    { id: 'trapezio', nome: 'Trapézio (porção descendente)', camada: 'musculos', kw: ['trapézio', 'cervicalgia'],
      desc: 'Do occipital e ligamento nucal à clavícula lateral; eleva e roda superiormente a escápula.',
      lesao: 'Dor miofascial na cervicalgia de postura; paralisia do nervo acessório (espinhal) → escápula alada lateral e queda do ombro.' },
    { id: 'esplenio', nome: 'Esplénio da cabeça', camada: 'musculos', kw: ['esplénio'],
      desc: 'Dos processos espinhosos cervicais/torácicos altos à mastoide; extensor e rotador homolateral.',
      lesao: 'Lesão por aceleração-desaceleração (whiplash) com dor posterior.' },
    { id: 'semiespinhal', nome: 'Semiespinhal da cabeça', camada: 'musculos', kw: ['semiespinhal', 'occipital maior'],
      desc: 'Extensor potente da cabeça; o nervo occipital maior atravessa-o.',
      lesao: 'Compressão do nervo occipital maior → nevralgia occipital (dor em choque na região occipital).' },
    { id: 'escaleno_anterior', nome: 'Escaleno anterior', camada: 'musculos', kw: ['escaleno', 'desfiladeiro torácico', 'Adson'],
      desc: 'Dos processos transversos C3–C6 à 1.ª costela; o plexo braquial passa entre ele e o escaleno médio.',
      lesao: 'Hipertrofia/banda fibrosa → desfiladeiro torácico neurogénico (parestesias do bordo cubital com os braços elevados; testes de Adson/Roos).' },
    { id: 'escaleno_medio', nome: 'Escalenos médio e posterior', camada: 'musculos', kw: ['escaleno médio'],
      desc: 'Atrás do plexo braquial; inserem-se na 1.ª e 2.ª costelas.',
      lesao: 'Parte do triângulo dos escalenos na síndrome do desfiladeiro torácico.' },
    { id: 'elevador_escapula', nome: 'Elevador da escápula', camada: 'musculos', kw: ['elevador da escápula'],
      desc: 'Dos processos transversos C1–C4 ao ângulo superior da escápula.',
      lesao: 'Dor no ângulo superomedial da escápula e rigidez cervical (“torcicolo” do elevador).' },
    { id: 'longo_pescoco', nome: 'Longo do pescoço', camada: 'musculos', kw: ['longo do pescoço', 'flexores profundos', 'craniocervical'],
      desc: 'Flexor profundo pré-vertebral; com o longo da cabeça estabiliza a lordose.',
      lesao: 'Défice de ativação na cervicalgia e após whiplash; treino com o teste de flexão craniocervical (biofeedback de pressão).' },
    { id: 'raiz_c5', nome: 'Raiz nervosa C5', camada: 'nervos', esq: 1, tec: 'spurling', kw: ['raiz C5', 'C5', 'deltoide', 'stinger', 'burner'],
      desc: 'Sai pelo foramen C4-C5 (na coluna cervical cada raiz sai acima da vértebra com o mesmo número). Dermátomo: face lateral do braço; miótomo: deltoide, bicípite; reflexo bicipital.',
      lesao: '“Stinger/burner” (tração ou compressão do plexo/raízes C5-C6 em placagens): dor em queimadura e fraqueza transitória do ombro; radiculopatia C5 por hérnia C4-C5.' },
    { id: 'raiz_c6', nome: 'Raiz nervosa C6', camada: 'nervos', esq: 1, tec: 'spurling', kw: ['raiz C6', 'C6', 'estilorradial'],
      desc: 'Sai pelo foramen C5-C6. Dermátomo: face lateral do antebraço, polegar e indicador; miótomo: bicípite, extensores radiais do punho; reflexo estilorradial.',
      lesao: 'Radiculopatia C6 (hérnia C5-C6 ou osteófitos uncovertebrais): dor até ao polegar, fraqueza da extensão do punho; Spurling positivo.' },
    { id: 'raiz_c7', nome: 'Raiz nervosa C7', camada: 'nervos', esq: 1, tec: 'spurling', kw: ['raiz C7', 'C7', 'tricipital'],
      desc: 'Sai pelo foramen C6-C7. Dermátomo: dedo médio; miótomo: tricípite, flexores do punho, extensores dos dedos; reflexo tricipital.',
      lesao: 'A radiculopatia cervical mais frequente (hérnia C6-C7): fraqueza do tricípite, reflexo tricipital diminuído, alívio com a mão sobre a cabeça.' }
  ];
  const CASOS_CERVICAL = [
    { p: 'Nadador de 40 anos com dor cervical irradiada ao polegar, fraqueza do bicípite e reflexo estilorradial diminuído; Spurling positivo. Toque no disco.', alvo: 'disco_c5c6' },
    { p: 'Dor até ao dedo médio, fraqueza do tricípite e reflexo tricipital diminuído. Toque no disco do nível de radiculopatia mais frequente.', alvo: 'disco_c6c7' },
    { p: 'Mergulho de cabeça em água pouco profunda: fratura “em explosão” de um anel sem corpo vertebral. Toque nele.', alvo: 'atlas' },
    { p: 'Atleta com trissomia 21 que quer praticar desportos de contacto: que ligamento pode estar laxo (instabilidade atlantoaxial)? Toque nele.', alvo: 'lig_transverso' },
    { p: 'Placagem com a cabeça baixa (“spear tackling”): perda da lordose e fratura-luxação no nível médio-inferior. Toque na vértebra central da lordose.', alvo: 'c5' },
    { p: 'Lançador de dardo com dor e parestesias no bordo cubital com os braços elevados; Roos positivo. Toque no músculo entre o qual e o escaleno médio passa o plexo braquial.', alvo: 'escaleno_anterior' },
    { p: 'Remador com dor na base do pescoço; a cintigrafia mostra fratura de stress de uma costela. Toque nela.', alvo: 'primeira_costela' },
    { p: 'Trabalhador sente estalo ao levantar uma pá cheia; dor no processo espinhoso mais proeminente (“clay-shoveler”). Toque na vértebra.', alvo: 'c7' },
    { p: 'Idoso cai de frente com hiperextensão; TC com fratura do “dente”. Toque nessa estrutura.', alvo: 'odontoide' },
    { p: 'Após biópsia de um gânglio cervical, queda do ombro e escápula alada lateral (lesão do nervo acessório). Toque no músculo paralisado.', alvo: 'trapezio' },
    { p: 'Dor em choque na região occipital por compressão do nervo occipital maior no músculo que este atravessa. Toque nele.', alvo: 'semiespinhal' },
    { p: 'Após whiplash, o teste de flexão craniocervical mostra défice dos flexores profundos. Toque no músculo pré-vertebral a treinar.', alvo: 'longo_pescoco' },
    { p: 'Fratura dos pedículos em hiperextensão (“fratura do enforcado”). Toque na vértebra.', alvo: 'axis' },
    { p: 'Jogador de râguebi com dor em queimadura no ombro e fraqueza transitória do deltoide após placagem (“stinger”). Toque na raiz mais envolvida.', alvo: 'raiz_c5' },
    { p: 'Parestesias do polegar e indicador, reflexo estilorradial diminuído. Toque na raiz afetada.', alvo: 'raiz_c6' },
    { p: 'Parestesias do dedo médio, fraqueza do tricípite e reflexo tricipital diminuído. Toque na raiz afetada.', alvo: 'raiz_c7' }
  ];

  /* ================= REGIÕES ================= */
  const vistasPadrao = (r, extra) => Object.assign({
    anterior: { nome: 'Anterior', th: 0, ph: 1.45, r }, medial: { nome: 'Medial', th: Math.PI / 2, ph: 1.45, r },
    lateral: { nome: 'Lateral', th: -Math.PI / 2, ph: 1.45, r }, posterior: { nome: 'Posterior', th: Math.PI, ph: 1.45, r }
  }, extra || {});
  const REGIOES = {
    joelho: {
      nome: 'Joelho', modelo: 'joelho', regioesQ: ['Joelho'], alvo: [0, 0, 0], inicio: { th: 0.35, ph: 1.4, r: 15 },
      camadas: { ossos: 'Ossos', ligamentos: 'Ligamentos', cartilagem: 'Meniscos', musculos: 'Músculos e tendões' },
      E: E_JOELHO, CASOS: CASOS_JOELHO,
      vistas: vistasPadrao(15, { planalto: { nome: 'Planalto', th: 0, ph: 0.22, r: 6.5, ocultar: ['femur', 'rotula', 'quadricipital', 'lpfm', 'bit', 'pata', 'biceps', 'semimembranoso', 'gastrocnemio', 'popliteu'] } }),
      esquema(h) {
        h.tubo('lca', [[-0.15, 0.32, -0.42], [-0.04, 0.08, -0.08], [0.06, -0.12, 0.28]], 0.085);
        h.tubo('lcp', [[0.2, 0.42, 0.02], [0.1, 0.05, -0.38], [0.02, -0.48, -0.62]], 0.095);
        h.fita('lcm', [[1.27, 1.05, -0.18], [1.28, 0.45, -0.18], [1.13, -0.1, -0.2], [1.02, -0.72, -0.22], [0.78, -1.2, -0.17], [0.52, -1.75, 0.0]], 0.36, 0.05);
        h.tubo('lcl', [[-1.08, 0.9, -0.12], [-1.17, 0.2, -0.2], [-1.25, -0.62, -0.3]], 0.065);
        h.tubo('lpfm', [[1.22, 1.15, -0.08], [0.98, 0.95, 0.62], [0.42, 0.62, 1.07]], 0.045);
        h.menisco('mm', [0.47, -0.07, 0.03], 0.34, 0.1, 1.5 * Math.PI, Math.PI);
        h.menisco('ml', [-0.53, -0.06, 0.05], 0.3, 0.1, 1.82 * Math.PI, 0);
        h.fita('rotuliano', [[-0.29, -0.02, 0.99], [-0.28, -0.45, 1.06], [-0.25, -0.85, 1.07], [-0.23, -1.0, 1.02]], 0.42, 0.09);
      },
      ancoras: { femur: [0.1, 1.6, -0.1], tibia: [0, -2.4, 0], fibula: [-1.15, -0.8, -0.4], pata: [1.1, -1.0, -0.2] }
    },
    ombro: {
      nome: 'Ombro', modelo: 'ombro', regioesQ: ['Ombro'], alvo: [0.3, 0.2, 0], inicio: { th: -0.5, ph: 1.35, r: 12 },
      camadas: { ossos: 'Ossos', ligamentos: 'Ligamentos', cartilagem: 'Lábrum', musculos: 'Músculos e tendões' },
      E: E_OMBRO, CASOS: CASOS_OMBRO,
      vistas: vistasPadrao(12, { glenoide: { nome: 'Glenoide', th: -Math.PI / 2, ph: 1.5, r: 7, ocultar: ['umero', 'deltoide', 'supraespinhoso', 'infraespinhoso', 'subescapular', 'redondo_menor', 'biceps_lp'] } }),
      esquema(h) {
        h.anel('labrum', [0.1, 0.31, -0.1], [-0.81, 0.16, 0.3], 0.53, 0.37, 0.055);
        h.tubo('coracoacromial', [[0.42, 0.8, 0.78], [0.12, 1.05, 0.58], [-0.15, 1.22, 0.28]], 0.05);
        h.tubo('acromioclavicular', [[0.14, 1.47, 0.05], [0.0, 1.52, 0.0], [-0.14, 1.45, -0.05]], 0.06);
        h.tubo('coracoclavicular', [[0.62, 1.02, 0.45], [0.66, 1.2, 0.2], [0.72, 1.3, 0.05]], 0.06);
        h.tubo('coracoclavicular', [[0.5, 1.0, 0.5], [0.42, 1.2, 0.3], [0.38, 1.33, 0.15]], 0.06);
      },
      ancoras: {}
    },
    tornozelo: {
      nome: 'Tornozelo e pé', modelo: 'tornozelo', regioesQ: ['Tornozelo e Pé', 'Perna'], alvo: [-0.2, 0.2, 0.5], inicio: { th: -0.9, ph: 1.35, r: 12 },
      camadas: { ossos: 'Ossos', ligamentos: 'Ligamentos', musculos: 'Músculos e tendões' },
      E: E_TORNOZELO, CASOS: CASOS_TORNOZELO,
      vistas: vistasPadrao(12, { plantar: { nome: 'Plantar', th: 0, ph: Math.PI - 0.15, r: 11 } }),
      esquema(h) {
        h.tubo('lpaa', [[-0.8, 0.02, -0.08], [-0.62, -0.05, 0.2], [-0.42, -0.08, 0.4]], 0.06);
        h.tubo('lpc', [[-0.9, -0.38, -0.62], [-0.9, -0.62, -0.75], [-0.84, -0.9, -0.88]], 0.055);
        h.tubo('lpap', [[-0.73, -0.15, -0.78], [-0.55, -0.25, -0.88], [-0.32, -0.33, -0.98]], 0.06);
        h.tubo('deltoide', [[0.5, 0.1, -0.05], [0.6, -0.15, 0.3], [0.6, -0.32, 0.55]], 0.05);
        h.tubo('deltoide', [[0.5, 0.08, -0.12], [0.58, -0.22, -0.12], [0.56, -0.38, -0.15]], 0.05);
        h.tubo('deltoide', [[0.48, 0.08, -0.2], [0.56, -0.4, -0.45], [0.54, -0.72, -0.62]], 0.05);
        h.tubo('sindesmose', [[-0.56, 0.62, 0.2], [-0.68, 0.48, 0.12], [-0.8, 0.36, 0.0]], 0.055);
        h.tubo('lisfranc', [[0.12, -0.62, 1.15], [-0.08, -0.7, 1.2], [-0.3, -0.72, 1.22]], 0.05);
        h.fita('fascia_plantar', [[0.12, -1.64, -1.0], [-0.05, -1.55, 0.3], [-0.2, -1.4, 1.6], [-0.3, -1.3, 2.45]], 0.5, 0.04, [0, -1, 0]);
      },
      ancoras: {}
    },
    anca: {
      nome: 'Anca e virilha', modelo: 'anca', regioesQ: ['Anca e Virilha'], alvo: [0.8, 0, 0], inicio: { th: -0.6, ph: 1.4, r: 17 },
      camadas: { ossos: 'Ossos', cartilagem: 'Lábrum', ligamentos: 'Ligamentos', musculos: 'Músculos e tendões' },
      E: E_ANCA, CASOS: CASOS_ANCA,
      vistas: vistasPadrao(17, { acetabulo: { nome: 'Acetábulo', th: -Math.PI / 2 - 0.35, ph: 1.9, r: 8, ocultar: ['femur', 'grande_trocanter', 'iliopsoas', 'recto_femoral', 'sartorio', 'tfl', 'adutor_longo', 'pectineo', 'gracil', 'gluteo_medio', 'gluteo_minimo', 'gluteo_maximo', 'piriforme', 'recto_abdominal'] } }),
      esquema(h) { h.anel('labrum', [-0.36, -1.0, 0.02], [-0.7, -0.62, 0.36], 0.76, 0.76, 0.06); },
      ancoras: {}
    },
    coxa: {
      nome: 'Coxa', modelo: 'coxa', regioesQ: ['Coxa'], alvo: [0.3, 0, 0.15], inicio: { th: -0.5, ph: 1.45, r: 22 },
      camadas: { ossos: 'Ossos', quadricipite: 'Quadricípite', isquiotibiais: 'Isquiotibiais', adutores: 'Adutores', outros: 'Sartório e BIT' },
      E: E_COXA, CASOS: CASOS_COXA, vistas: vistasPadrao(22), esquema() {}, ancoras: {}
    },
    cotovelo: {
      nome: 'Cotovelo', modelo: 'cotovelo', regioesQ: ['Cotovelo'], alvo: [0, 0, 0], inicio: { th: 0.5, ph: 1.4, r: 12 },
      camadas: { ossos: 'Ossos', ligamentos: 'Ligamentos', nervos: 'Nervos', musculos: 'Músculos e tendões' },
      E: E_COTOVELO, CASOS: CASOS_COTOVELO, vistas: vistasPadrao(12),
      esquema(h) {
        h.tubo('lcu', [[0.86, 0.12, -0.12], [0.62, -0.15, -0.12], [0.36, -0.4, -0.14]], 0.06);
        h.tubo('lcl', [[-0.92, 0.35, -0.3], [-0.9, -0.15, -0.3], [-0.75, -0.55, -0.4], [-0.45, -0.68, -0.38]], 0.055);
        h.anel('anular', [-0.67, -0.62, 0.07], [0, 1, 0], 0.3, 0.3, 0.05);
        h.tubo('nervo_cubital', [[0.62, 2.6, -0.7], [0.66, 1.3, -0.62], [0.7, 0.5, -0.5], [0.62, -0.4, -0.38], [0.5, -1.6, -0.2], [0.45, -3.0, 0.0]], 0.06);
      },
      ancoras: {}
    },
    punho: {
      nome: 'Punho e mão', modelo: 'punho', regioesQ: ['Punho e Mão'], alvo: [-0.1, 0.1, 0.1], inicio: { th: 0.4, ph: 1.4, r: 11 },
      camadas: { ossos: 'Ossos', ligamentos: 'Ligamentos', nervos: 'Nervos', musculos: 'Músculos e tendões' },
      E: E_PUNHO, CASOS: CASOS_PUNHO,
      vistas: { anterior: { nome: 'Palmar', th: 0, ph: 1.45, r: 11 }, posterior: { nome: 'Dorsal', th: Math.PI, ph: 1.45, r: 11 },
        lateral: { nome: 'Radial', th: -Math.PI / 2, ph: 1.45, r: 11 }, medial: { nome: 'Cubital', th: Math.PI / 2, ph: 1.45, r: 11 },
        carpo: { nome: 'Carpo', th: 0.2, ph: 1.45, r: 6, ocultar: ['primeiro_compartimento', 'epl', 'ecu', 'ecr', 'extensor_dedos', 'flexores_dedos', 'fpl', 'fcr', 'fcu', 'pronador_quadrado', 'retinaculo', 'nervo_mediano'] } },
      esquema(h) {
        h.fita('tfcc', [[0.4, 1.08, -0.38], [0.62, 1.05, -0.4], [0.84, 1.02, -0.38]], 0.4, 0.06, [0, 1, 0]);
        h.tubo('escafossemilunar', [[0.1, 0.97, -0.47], [0.22, 1.0, -0.52], [0.34, 0.97, -0.49]], 0.05);
        h.tubo('lcu_polegar', [[-0.95, -0.05, 0.38], [-1.0, -0.2, 0.46], [-1.05, -0.35, 0.55]], 0.045);
        h.tubo('nervo_mediano', [[0.15, 2.9, 0.12], [0.15, 1.8, 0.1], [0.2, 1.1, 0.06], [0.2, 0.6, 0.06], [0.05, 0.15, 0.2]], 0.065);
      },
      ancoras: {}
    },
    lombar: {
      nome: 'Coluna lombar', modelo: 'lombar', regioesQ: ['Coluna Lombar'], alvo: [-0.6, -0.8, 0], inicio: { th: -2.4, ph: 1.4, r: 15 },
      camadas: { ossos: 'Ossos', discos: 'Discos', nervos: 'Raízes nervosas', musculos: 'Músculos (lado direito)' },
      E: E_LOMBAR, CASOS: CASOS_LOMBAR,
      vistas: { anterior: { nome: 'Anterior', th: 0, ph: 1.45, r: 15 }, posterior: { nome: 'Posterior', th: Math.PI, ph: 1.45, r: 15 },
        lateral: { nome: 'Lateral (direita)', th: -Math.PI / 2, ph: 1.45, r: 15 },
        sagital: { nome: 'Discos', th: Math.PI / 2, ph: 1.45, r: 10, ocultar: ['multifido', 'eretores', 'quadrado_lombar', 'psoas', 'iliaco'] },
        scottie: { nome: 'Pars (oblíqua)', th: -2.4, ph: 1.35, r: 7, ocultar: ['multifido', 'eretores', 'quadrado_lombar', 'psoas', 'iliaco', 'raiz_l4', 'raiz_l5', 'raiz_s1'] } },
      esquema(h) {
        h.tubo('raiz_l4', [[-0.2, 0.37, -0.26], [-0.4, -0.03, -0.14], [-0.69, -0.34, 0.03], [-1.09, -0.86, 0.37], [-1.37, -1.43, 0.66]], 0.07);
        h.tubo('raiz_l5', [[-0.2, -0.31, -0.31], [-0.34, -0.77, -0.23], [-0.51, -1.11, -0.2], [-0.74, -1.4, -0.09], [-1.09, -2.0, 0.29], [-1.29, -2.66, 0.49]], 0.07);
        h.tubo('raiz_s1', [[-0.17, -1.11, -0.43], [-0.29, -1.69, -0.4], [-0.43, -2.17, -0.4], [-0.63, -2.63, -0.2], [-0.86, -3.23, 0.14]], 0.07);
      },
      ancoras: {}
    },
    cervical: {
      nome: 'Coluna cervical', modelo: 'cervical', regioesQ: ['Coluna Cervical'], alvo: [-0.4, 0.1, 0.2], inicio: { th: -2.3, ph: 1.4, r: 12 },
      camadas: { ossos: 'Ossos', discos: 'Discos', ligamentos: 'Ligamentos', nervos: 'Raízes nervosas', musculos: 'Músculos (lado direito)' },
      E: E_CERVICAL, CASOS: CASOS_CERVICAL,
      vistas: { anterior: { nome: 'Anterior', th: 0, ph: 1.45, r: 12 }, posterior: { nome: 'Posterior', th: Math.PI, ph: 1.45, r: 12 },
        lateral: { nome: 'Lateral (direita)', th: -Math.PI / 2, ph: 1.45, r: 12 },
        c1c2: { nome: 'C1–C2 (de cima)', th: 0, ph: 0.25, r: 6, ocultar: ['occipital', 'ecm', 'trapezio', 'esplenio', 'semiespinhal', 'elevador_escapula', 'escaleno_anterior', 'escaleno_medio', 'longo_pescoco'] } },
      esquema(h) {
        h.tubo('lig_transverso', [[-0.42, 1.43, 0.4], [-0.2, 1.42, 0.24], [0, 1.41, 0.2], [0.2, 1.42, 0.24], [0.42, 1.43, 0.4]], 0.045);
        h.tubo('raiz_c5', [[-0.14, 0.06, 0.06], [-0.4, -0.09, 0.2], [-0.63, -0.17, 0.34], [-0.94, -0.43, 0.63], [-1.2, -0.8, 0.86]], 0.07);
        h.tubo('raiz_c6', [[-0.14, -0.37, 0.0], [-0.4, -0.51, 0.14], [-0.63, -0.6, 0.29], [-0.94, -0.86, 0.57], [-1.23, -1.2, 0.8]], 0.07);
        h.tubo('raiz_c7', [[-0.14, -0.77, -0.09], [-0.4, -0.91, 0.06], [-0.63, -1.03, 0.2], [-0.97, -1.29, 0.49], [-1.26, -1.63, 0.69]], 0.07);
      },
      ancoras: {}
    }
  };

  /* ---------- geometria esquemática ---------- */
  function ajudantes(T, partes) {
    const V = (p) => new T.Vector3(p[0], p[1], p[2]);
    const add = (id, g) => (partes[id] = partes[id] || []).push(g);
    return {
      tubo(id, pts, r) { add(id, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)), 40, r, 10, false)); },
      fita(id, pts, w, t, normal) { // faixa achatada; face virada para fora do eixo do membro (ou para `normal`)
        const c = new T.CatmullRomCurve3(pts.map(V)), n = 40, pos = [], idx = [];
        for (let i = 0; i <= n; i++) {
          const u = i / n, p = c.getPointAt(u), tg = c.getTangentAt(u);
          const out = normal ? V(normal) : new T.Vector3(p.x, 0, p.z); out.normalize(); out.sub(tg.clone().multiplyScalar(out.dot(tg))).normalize();
          const b = new T.Vector3().crossVectors(tg, out).normalize();
          [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sb, so]) => { const q = p.clone().addScaledVector(b, sb * w / 2).addScaledVector(out, so * t / 2); pos.push(q.x, q.y, q.z); });
        }
        for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b2 = i * 4 + (k + 1) % 4; idx.push(a, a + 4, b2, b2, a + 4, b2 + 4); }
        idx.push(0, 1, 2, 0, 2, 3); const L = n * 4; idx.push(L, L + 2, L + 1, L, L + 3, L + 2);
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); add(id, g);
      },
      menisco(id, c, R, tubo, arco, abertura) { // anel em C/O deitado; `abertura` = direção do intervalo (0 = medial, π = lateral)
        const g = new T.TorusGeometry(R, tubo, 14, 64, arco);
        g.rotateZ(abertura - (arco + (2 * Math.PI - arco) / 2)); g.rotateX(-Math.PI / 2); g.scale(1, 0.55, 1.05); g.translate(c[0], c[1], c[2]); add(id, g);
      },
      anel(id, c, normal, ry, rz, tubo) { // anel elíptico (lábrum) perpendicular a `normal`
        const g = new T.TorusGeometry(1, tubo, 10, 64); g.scale(rz, ry, 1);
        const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), V(normal).normalize()); g.applyQuaternion(q); g.translate(c[0], c[1], c[2]); add(id, g);
      }
    };
  }
  function geometriaReal(T, dados, parte) {
    const bin = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
    const q = new Int16Array(bin(parte.p)), lo = dados.lo, hi = dados.hi, pos = new Float32Array(q.length);
    for (let i = 0; i < q.length; i++) { const k = i % 3; pos[i] = lo[k] + (q[i] + 32768) / 65535 * (hi[k] - lo[k]); }
    const idx = parte.u32 ? new Uint32Array(bin(parte.i)) : new Uint16Array(bin(parte.i));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals(); return g;
  }
  function carregar(regiao, cb) { // carrega js/modelos/<modelo>.js uma só vez
    const R = REGIOES[regiao], D = window.A3D_DADOS || {};
    if (D[R.modelo]) return cb(null);
    const s = document.createElement('script'); s.src = 'js/modelos/' + R.modelo + '.js';
    s.onload = () => cb(window.A3D_DADOS && window.A3D_DADOS[R.modelo] ? null : new Error('modelo vazio'));
    s.onerror = () => cb(new Error('não foi possível carregar o modelo ' + R.modelo));
    document.head.append(s);
  }

  /* ---------- visualizador ---------- */
  function criar(caixa, regiao, opt = {}) {
    const T = window.THREE, R = REGIOES[regiao], E = R.E;
    if (!T) throw new Error('three.js não carregado');
    const dados = (window.A3D_DADOS || {})[R.modelo];
    if (!dados) throw new Error('modelo não carregado');
    const W = () => caixa.clientWidth || 360, H = () => caixa.clientHeight || 420;
    let renderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); }
    catch (e) { caixa.innerHTML = '<p class="fonte" style="padding:16px">Este dispositivo não suporta WebGL (gráficos 3D).</p>'; return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(W(), H());
    caixa.append(renderer.domElement);
    const cena = new T.Scene(), cam = new T.PerspectiveCamera(38, W() / H(), 0.1, 100);
    cena.add(new T.HemisphereLight(0xffffff, 0x556677, 1.6));
    const luz = new T.DirectionalLight(0xffffff, 2.2); luz.position.set(3, 5, 8); cam.add(luz); cena.add(cam);
    const partes = {};
    R.esquema(ajudantes(T, partes));
    Object.entries(dados.partes).forEach(([id, ps]) => ps.forEach(p => (partes[id] = partes[id] || []).push(geometriaReal(T, dados, p))));
    const meshes = {}, todos = [], mats = {};
    E.forEach(e => {
      const mat = new T.MeshStandardMaterial({ color: COR[e.cor || e.camada], roughness: 0.62, metalness: 0.05, side: T.DoubleSide });
      mats[e.id] = mat;
      meshes[e.id] = (partes[e.id] || []).map(g => { const m = new T.Mesh(g, mat); m.userData.id = e.id; cena.add(m); todos.push(m); return m; });
    });
    const ancora = {};
    E.forEach(e => {
      const b = new T.Box3(); meshes[e.id].forEach(m => b.expandByObject(m));
      const c = b.isEmpty() ? new T.Vector3() : b.getCenter(new T.Vector3());
      // estruturas em anel/curvas (lábrum, anular, nervos) têm o centro da caixa no vazio: usar o vértice mais próximo
      let melhor = null, d = Infinity; const v = new T.Vector3();
      meshes[e.id].forEach(m => { const pos = m.geometry.attributes.position; for (let i = 0; i < pos.count; i += 3) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); const dd = v.distanceToSquared(c); if (dd < d) { d = dd; melhor = v.clone(); } } });
      ancora[e.id] = melhor || c;
    });
    Object.entries(R.ancoras || {}).forEach(([id, p]) => ancora[id] && ancora[id].set(p[0], p[1], p[2]));
    const alvo = new T.Vector3(...R.alvo);

    const camLegendas = document.createElement('div'); camLegendas.className = 'a3d-legendas'; caixa.append(camLegendas);
    const st = Object.assign({ dy: 0, sel: null, legendas: !!opt.legendas, marcas: {} }, R.inicio);
    const pedir = (() => { let pend = false; return () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; desenhar(); }); }; })();
    function desenhar() {
      st.ph = Math.max(0.08, Math.min(Math.PI - 0.08, st.ph)); st.r = Math.max(3, Math.min(24, st.r));
      const c = alvo.clone().add(new T.Vector3(0, st.dy, 0));
      cam.position.set(c.x + st.r * Math.sin(st.ph) * Math.sin(st.th), c.y + st.r * Math.cos(st.ph), c.z + st.r * Math.sin(st.ph) * Math.cos(st.th));
      cam.lookAt(c); renderer.render(cena, cam); pintarLegendas();
    }
    const visivel = (id) => meshes[id].some(m => m.visible);
    function pintarLegendas() {
      camLegendas.innerHTML = '';
      const ids = st.legendas ? E.filter(e => visivel(e.id)).map(e => e.id) : (st.sel && visivel(st.sel) ? [st.sel] : []);
      const pos = [];
      ids.map(id => { const p = ancora[id].clone().project(cam); return { id, p, x: (p.x + 1) / 2 * W(), y: (1 - p.y) / 2 * H() }; })
        .filter(o => o.p.z <= 1).sort((a, b) => a.y - b.y).forEach(o => {
          const txt = E.find(e => e.id === o.id).nome.replace(/ \(.*\)$/, '').replace(/ — .*$/, ''), w = txt.length * 6 + 18;
          let y = o.y; // evita sobreposição: desce a legenda até ficar livre
          for (let k = 0; k < 12 && pos.some(q => Math.abs(q.x - o.x) < (q.w + w) / 2 && Math.abs(q.y - y) < 19); k++) y += 19;
          pos.push({ x: o.x, y, w });
          const d = document.createElement('span'); d.className = 'a3d-leg' + (o.id === st.sel ? ' on' : '');
          d.textContent = txt; d.style.left = o.x + 'px'; d.style.top = y + 'px'; camLegendas.append(d);
        });
    }
    function pintarCores() {
      E.forEach(e => {
        const m = st.marcas[e.id], mat = mats[e.id];
        mat.emissive.setHex(m === 'ok' ? 0x1f9d6b : m === 'ko' ? 0xd64545 : e.id === st.sel ? 0xe4572e : 0x000000);
        mat.emissiveIntensity = m || e.id === st.sel ? 0.75 : 0;
      });
      pedir();
    }
    // gestos: arrastar = rodar; dois dedos / roda = zoom; dois dedos na vertical = deslocar
    const ptrs = new Map(); let dist0 = 0, mov = 0;
    const cv = renderer.domElement; cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 1) mov = 0; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; dist0 = Math.hypot(a[0] - b[0], a[1] - b[1]); mov = 99; } });
    cv.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return;
      const [x0, y0] = ptrs.get(e.pointerId), dx = e.clientX - x0, dy = e.clientY - y0; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      mov += Math.abs(dx) + Math.abs(dy);
      if (ptrs.size === 1) { st.th -= dx * 0.01; st.ph -= dy * 0.01; }
      else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (dist0) st.r *= dist0 / d; dist0 = d; st.dy = Math.max(-3, Math.min(3, st.dy + dy * 0.004)); }
      pedir();
    });
    const fim = e => {
      const eraUm = ptrs.size === 1; ptrs.delete(e.pointerId); if (ptrs.size < 2) dist0 = 0;
      if (eraUm && mov < 8 && e.type === 'pointerup' && opt.aoTocar) opt.aoTocar(escolherEm(e.clientX, e.clientY));
    };
    cv.addEventListener('pointerup', fim); cv.addEventListener('pointercancel', fim);
    cv.addEventListener('wheel', e => { e.preventDefault(); st.r *= e.deltaY > 0 ? 1.1 : 0.9; pedir(); }, { passive: false });
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    function escolherEm(cx, cy) {
      const r = cv.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, cam); const hit = ray.intersectObjects(todos.filter(m => m.visible), false)[0];
      return hit ? hit.object.userData.id : null;
    }
    const ro = window.ResizeObserver ? new ResizeObserver(() => { renderer.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); pedir(); }) : null;
    if (ro) ro.observe(caixa);
    cam.aspect = W() / H(); cam.updateProjectionMatrix(); desenhar();

    return {
      selecionar(id) { st.sel = id; pintarCores(); },
      marcar(id, tipo) { if (tipo) st.marcas[id] = tipo; else delete st.marcas[id]; pintarCores(); },
      limparMarcas() { st.marcas = {}; pintarCores(); },
      camada(c, on) { E.filter(e => e.camada === c).forEach(e => meshes[e.id].forEach(m => m.visible = on)); pedir(); },
      ocultar(id) { meshes[id].forEach(m => m.visible = false); if (st.sel === id) st.sel = null; pintarCores(); },
      isolar(id) { todos.forEach(m => m.visible = m.userData.id === id); pedir(); },
      mostrarTudo() { todos.forEach(m => m.visible = true); pedir(); },
      visivel, legendas(on) { st.legendas = on; pedir(); },
      vista(k) { const v = R.vistas[k]; Object.assign(st, { th: v.th, ph: v.ph, r: v.r, dy: 0 }); todos.forEach(m => m.visible = !(v.ocultar || []).includes(m.userData.id)); pedir(); },
      pontoDe(id) { const p = ancora[id].clone().project(cam), r = cv.getBoundingClientRect(); return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height]; },
      escolherEm, desenhar,
      destruir() { if (ro) ro.disconnect(); todos.forEach(m => m.geometry.dispose()); Object.values(mats).forEach(m => m.dispose()); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} }
    };
  }

  window.ATLAS3D = { REGIOES, criar, carregar };
})();
