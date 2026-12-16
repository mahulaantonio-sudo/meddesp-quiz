/* MedDesp Quiz — Atlas 3D (joelho, ombro e tornozelo direitos).
 * Ossos e músculos: geometria real derivada de BodyParts3D, (c) 2008 Life Science Integrated Database Center,
 * licença CC BY-SA 2.1 Japão (ficheiros em js/modelos/, carregados a pedido).
 * Ligamentos, meniscos e lábrum (ausentes no BodyParts3D): desenhados por código e ajustados às superfícies dos ossos reais.
 * Eixos: y = proximal, x = medial (+) / lateral (−), z = anterior (+) / posterior (−). 1 unidade = 35 mm. */
(function () {
  const COR = { ossos: 0xe8dcc0, ligamentos: 0x8fb8d6, cartilagem: 0xc9e4ea, musculos: 0xc97b6b, tendao: 0xe2b867 };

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
    E.forEach(e => { const b = new T.Box3(); meshes[e.id].forEach(m => b.expandByObject(m)); ancora[e.id] = b.isEmpty() ? new T.Vector3() : b.getCenter(new T.Vector3()); });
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
