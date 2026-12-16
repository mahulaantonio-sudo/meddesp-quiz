# MedDesp Quiz — instruções para sessões de manutenção

App Android (Capacitor) e de computador (Electron, `desktop/`) de quiz de Medicina Desportiva para estudantes/internos. Código web offline em `www/`; o APK e os instaladores para Windows/Mac/Linux são compilados pelo GitHub Actions (`.github/workflows/build-apk.yml`, jobs `apk`, `desktop` e `release`) em cada push para `main` e publicados na release `v<version do package.json>`. Testar o Electron localmente: `npx electron-builder --linux AppImage` e arrancar `dist-desktop/linux-unpacked/meddesp-quiz --no-sandbox` com `xvfb-run`.

## Regras de conteúdo
- Português europeu (PT-PT). Nível: estudante universitário / interno.
- Basear-se em Brukner & Khan 5.ª ed. (V1/V2), Magee 5.ª ed., Iriarte & Pedret (Ecografía Musculoesquelética) e consensos/guidelines atuais; citar a fonte em `f`.
- Texto original — nunca copiar parágrafos dos livros. **Nunca incluir figuras/imagens de livros** (direitos de autor). As imagens ecográficas são esquemas desenhados em `www/js/eco.js`.
- Antes de afirmar uma "atualização" ou guideline recente, verificar na web (fonte primária). Na dúvida, não incluir e registar em `ROADMAP.md` como "a verificar".
- Não alterar nem remover ids existentes (o progresso dos utilizadores depende deles). Acrescentar sempre no fim de BASE (`base*.js`) — os ids gerados dependem da ordem.

## Antes de cada push
1. `node tests/validar.js` (tem de passar)
2. `python3 tests/e2e.py` (tem de passar; instalar playwright se necessário)
3. Subir `version` no `package.json` (minor para funcionalidades/conteúdo novo, patch para correções)
4. Acrescentar entrada em `CHANGELOG.md`
5. Atualizar `ROADMAP.md` (marcar feito, acrescentar ideias)
6. Commit com identidade genérica: `git -c user.name="MedDesp Quiz" -c user.email="meddesp-quiz@users.noreply.github.com" commit ...`
7. Push para `main`. Não é possível fazer push de tags a partir da sessão — a release é criada pelo workflow.
8. Confirmar que o workflow termina com sucesso (API pública `https://api.github.com/repos/mahulaantonio-sudo/meddesp-quiz/actions/runs`). Se falhar, corrigir e fazer novo push; nunca deixar a `main` com build partida.

## Limites
- Uma sessão = uma versão coesa e testada. Mudanças pequenas e seguras > reescritas grandes.
- Não mexer em `android-keystore/` (mudar a chave impede atualizar o APK por cima).
- Não adicionar dependências de rede/analytics/anúncios; a app tem de funcionar offline.
