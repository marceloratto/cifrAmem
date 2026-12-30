# uso: publica_ratto.sh "mensagem"  → só publica se testa_ratto.sh passou e nada mudou em lulux/ depois
grep -q "geral 1" /tmp/geral || { echo "NAO PUBLICADO: testes nao passaram"; exit 1; }
[ -n "$(find /home/claude/ratto/lulux -newer /tmp/geral -type f | head -1)" ] && { echo "NAO PUBLICADO: mudou depois do teste"; exit 1; }
cd /home/claude/ratto && git add -A && git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -q -m "$1" && git fetch -q origin main && git rebase -q origin/main && git -c push.negotiate=true push -q origin main 2>&1 | grep -v "moved\|github.com/marc"; git status -sb | head -1 | grep -q "ahead" && echo "NAO PUBLICADO: push falhou" || { echo PUBLICADO; git log --oneline -1; }; rm -f /tmp/geral
