# temas

Temas para o app Claude (desktop e celular), feitos como mod do Claude Code.

- **natal**: cores natalinas, neve caindo, pinheiros enfeitados e estrelas piscando devagar.
- **claude**: um bonequinho 3D original cor de terracota, com antena luminosa, girando no fundo (desenhado na GPU por raymarching). Onde o shader não roda, aparece um desenho parado do boneco.

Troque o tema com o comando `/tema natal`, `/tema claude` ou `/tema nenhum`. A escolha fica guardada para as próximas conversas. Os temas aparecem no app desktop e no celular; o terminal não desenha temas.

## Instalar

No app desktop: clique em **+** ao lado da caixa de mensagem, depois **Plugins**, **Add marketplace** com `Akioki-accounting/prototype-juau`, e então **Add plugin**.

No prompt de uma sessão no terminal:

```
/plugin install temas --marketplace Akioki-accounting/prototype-juau
```

Responda `y` para adicionar o marketplace e escolha o escopo (o de usuário vem primeiro). Ou, de fora de uma sessão:

```
claude plugin install temas --marketplace Akioki-accounting/prototype-juau
```
