# Melhorias — M281 a M300

> Detalhamento das melhorias **M281–M300**. Índice em [MELHORIAS.md](MELHORIAS.md).

---

### ✅ Melhoria 281 — Histórico de YouTube de 19 a 21/12 Registrado na Conta Principal

- **Status**: Concluído
- **Data**: 21 de dezembro de 2026
- **Pedido**: músicas ouvidas no YouTube normal (sábado, ontem e hoje) não estavam no histórico da conta principal; registrar a partir do histórico de exibição que o usuário colou.
- **O que foi feito**: 64 reproduções gravadas direto no banco de produção (script único, não é funcionalidade do sistema), na fonte `takeout` (tempo estimado, não exato), com a duração inteira de cada vídeo. Sábado 19/12: 16; ontem 20/12: 33; hoje 21/12: 15 (somadas às 3 que a extensão já tinha registrado de verdade). Repetições conforme o usuário disse: Arctic Monkeys 5 vezes hoje (2 já existiam, entraram mais 3) e 3 ontem, Legends Never Die 3 ontem, Dark Horse 1 ontem e 1 sábado. 5 vídeos novos criados e identificados como música; os outros 35 já estavam no catálogo. Projeção para a tela de música refeita (`app:musica:projetar-spotify -u 2 --sem-vinculo`).
- **Horários**: o YouTube não guarda a hora no histórico, então são aproximados: sábado 20:00–21:22, ontem 19:30–22:14, hoje 09:41–11:08 (Brasília), na ordem do histórico e uma música logo após a outra.
- **Decisões**: "Ariana Grande - bye" aparecia em "Hoje" só no JSON e não no texto colado, então não entrou hoje (só ontem e sábado). "stereo love" ficou em `revisar` (a IA não teve certeza de que é música) e só entra nos relatórios quando for confirmada. Nada foi apagado nem alterado nas reproduções existentes.
- **Desfazer**: os 64 UUIDs gravados estão em `/tmp/hist/desfazer_uuids.json` no container de produção (`reproducao_youtube`), e a projeção é refeita com o mesmo comando.
- **Arquivos**: nenhum do repositório; só este registro.

---

