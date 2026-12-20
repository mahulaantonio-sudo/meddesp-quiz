# MedDesp Quiz — Medicina Desportiva

Aplicação Android (APK) de quiz para estudantes universitários e internos de Medicina Desportiva.

**Novidades da versão 1.1**
- **3420 questões**: 105 redigidas uma a uma + 3315 geradas de forma determinística a partir de uma base de conhecimento de 157 lesões (mecanismo, clínica, exame, imagem, tratamento, pérola), das 19 técnicas e das 19 imagens ecográficas
- **Desafio diário de 20 questões** (prioriza erros e o tema do dia), sequência de dias 🔥 e **leitura guiada de 30 min** com cronómetro e capítulos do dia
- **Lembrete diário** por notificação no telemóvel (hora configurável); evento recorrente no Google Calendar
- **Suporte diagnóstico** em cada questão: imagiologia de eleição, aspeto normal da estrutura e achados quando lesionada, com par de imagens normal vs lesionada
- **Ecografia**: 19 imagens esquemáticas em modo B (normal vs patológico) com legendas e questões “qual é a imagem patológica?”
- **Clase Taller** (modelo cubano): orientação → trabalho independente → discussão/socialização → conclusões e avaliação, 7 temas
- **Ícones SVG** (Lucide, ISC) embutidos — iguais em Samsung, Xiaomi, Huawei, Tecno, etc.; ícone adaptativo Android gerado a partir de `assets/icon.svg`
- **Atualizações por cima**: assinatura fixa (`android-keystore/debug.keystore`, chave de debug pública, só para esta app de estudo) e `versionCode` automático — a nova versão instala sem desinstalar a anterior (a partir da 1.1; a 1.0 tem de ser desinstalada uma vez)

**Conteúdo**
- **89 questões** com explicação, organizadas por região, estrutura afetada e tipo:
  exame objetivo · mecanismo de lesão · diagnóstico · tratamento · atualizações & guidelines · casos clínicos
- **Mecanismo de lesão em cada questão**: o mecanismo específico do caso + o mecanismo agudo e de sobrecarga da estrutura afetada (osso, ligamento, tendão, músculo, menisco, labrum, nervo…)
- **Atlas com 19 técnicas de exame objetivo animadas** (Lachman, gaveta anterior, McMurray, Thessaly, stress em valgo, Thompson, gaveta do tornozelo, squeeze test, regras de Ottawa, Neer, Hawkins-Kennedy, Jobe, apreensão, Spurling, Lasègue/SLR, FABER, FADIR, Phalen, Finkelstein). Cada uma traz posição, execução, critério de positividade, Sn/Sp e uma pérola clínica
- **Atlas 3D com 9 regiões (joelho, ombro, tornozelo e pé, anca e virilha, coxa, cotovelo, punho e mão, coluna lombar, coluna cervical)**: ossos, discos e músculos reais derivados do BodyParts3D (© 2008 DBCLS, CC BY-SA 2.1 JP — ver `LICENSE-BodyParts3D.txt`) com ligamentos, meniscos, lábruns, nervos e TFCC esquemáticos; camadas, vistas, legendas, mapa de dermátomos para as raízes nervosas, ligação a partir das questões (“Ver no Atlas 3D”) e Quiz 3D de localização com casos clínicos
- Modos: quiz rápido, casos clínicos, filtros, exame simulado com tempo (30 questões em 30 min), revisão de erros
- O progresso fica guardado no telemóvel e a aplicação funciona offline

**Fontes:** Brukner & Khan's Clinical Sports Medicine 5.ª ed. (Vol. 1 e 2), Magee — Avaliação Musculoesquelética 5.ª ed., e consensos recentes (PEACE & LOVE 2020, Concussão Amesterdão 2022, IOC REDs 2023, Doha 2015, Warwick 2016, BAMIC, ECG do atleta 2017, entre outros). Os textos são originais e não reproduzem as obras.

---

## Gerar o APK com o GitHub (não é preciso instalar nada)

1. Crie uma conta em github.com e um **repositório novo** (ex.: `meddesp-quiz`).
2. Carregue todos os ficheiros desta pasta: *Add file → Upload files* (arraste o conteúdo do zip, **incluindo a pasta `.github`**).
   - Se a pasta `.github` não aparecer no carregamento pelo browser, crie o ficheiro manualmente: *Add file → Create new file*, nome `.github/workflows/build-apk.yml`, e cole o conteúdo.
3. Abra o separador **Actions**. A compilação "Gerar APK Android" arranca sozinha (5–8 min).
4. Quando terminar (✔ verde), abra a execução e descarregue **MedDesp-Quiz-apk** em *Artifacts* (vem num .zip que contém o `.apk`).
5. Instale no telemóvel Android (autorize "instalar apps de fontes desconhecidas").

**Versão com link fixo:** crie uma *tag* `v1.0.0` (*Releases → Draft a new release → Choose a tag: v1.0.0 → Publish*). O APK fica anexado à release para partilhar com colegas.

## Desenvolvimento local (opcional)
```bash
npm install
npm run android:init     # cria o projeto Android e os ícones
npm run android:sync     # copia www/ para o Android após alterações
cd android && ./gradlew assembleDebug
npm run web:single       # gera dist/meddesp-quiz.html (um só ficheiro, abre em qualquer browser)
```

## Acrescentar questões
Edite `www/js/questoes.js` (ou `mecanismos.js`). Formato:
```js
{id:'j15', regiao:'Joelho', estrutura:'Ligamento', tipo:'caso',   // exame|mecanismo|diagnostico|tratamento|atualizacao|caso
 caso:'(opcional) cenário clínico', p:'Pergunta', o:['A','B','C','D'], c:1,   // índice da opção certa
 e:'Explicação', m:'Mecanismo de lesão (opcional)', t:'lachman',              // id da técnica animada (opcional)
 f:'B&K V1 Cap. 35'}
```
Faça commit: o GitHub gera um APK novo automaticamente.

> Ferramenta educativa. Não substitui o juízo clínico nem a consulta das fontes originais.

## Versão para computador (v1.2)
Na página de [Releases](https://github.com/mahulaantonio-sudo/meddesp-quiz/releases/latest):
- **Windows**: `MedDesp-Quiz-Windows-Instalador-…exe` (ou `…Portatil…exe`, corre sem instalar). Aviso do SmartScreen → *Mais informações* → *Executar mesmo assim* (a app não tem assinatura comercial).
- **Mac**: `MedDesp-Quiz-Mac-…dmg` → arrastar para Aplicações; na primeira vez, clique direito → *Abrir*.
- **Linux**: `MedDesp-Quiz-Linux-…AppImage` → dar permissão de execução.

Com o lembrete ativo, a app fica na bandeja do sistema e arranca com o computador para avisar à hora escolhida. O progresso do PC é independente do telemóvel.

Desenvolvimento: `npm run desktop` (abre a app) · `npm run desktop:build` (gera os instaladores em `dist-desktop/`).
