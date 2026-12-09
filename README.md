# AnimeQuiz Mobile

Jogo de perguntas sobre anime para Android, iOS e web. O modo visitante funciona sem internet e sem cadastro. A conta online usa a API Java V2 para carregar o catálogo, corrigir as partidas e guardar os dados da conta.

## Telas

Capturas do APK rodando em um emulador Android.

| Boas-vindas | Catálogo offline | Partida | Resultado | Histórico |
| --- | --- | --- | --- | --- |
| <img src="docs/screenshots/01-boas-vindas.png" width="155" alt="Tela inicial com acesso como visitante"> | <img src="docs/screenshots/02-catalogo.png" width="155" alt="Catálogo offline de quizzes"> | <img src="docs/screenshots/03-partida.png" width="155" alt="Pergunta de One Piece com alternativas e cronômetro"> | <img src="docs/screenshots/04-resultado.png" width="155" alt="Resultado de 50 pontos salvo no dispositivo"> | <img src="docs/screenshots/05-historico.png" width="155" alt="Histórico de partidas no dispositivo"> |

## Como jogar

- **Visitante.** Toque em **Jogar como visitante** na tela inicial. Há 15 perguntas em português distribuídas entre One Piece, Naruto e Kaguya-sama. Cada quiz tem cinco perguntas, cronômetro por dificuldade e correção local. Nome, preferências de aparência e idioma da interface, favoritos, pontuação e histórico ficam no aparelho.
- **Conta online.** Oferece cadastro, login, recuperação de senha, perfil com foto, favoritos e catálogo da API Java com suporte a português e inglês. A API calcula a pontuação oficial. A opção Google requer um binário nativo e OAuth configurado.

## Tecnologias e requisitos acadêmicos

| Requisito | Onde aparece |
| --- | --- |
| React Native 0.86 e Expo SDK 57 | Aplicativo mobile com componentes React Native e build Android pelo Expo EAS. |
| Componentização e props | `QuizCard`, `TextField`, `AppButton` e `HistoryEntry` recebem dados e ações das telas. |
| `StyleSheet` e Flexbox | Organização de telas, cartões, filtros e alternativas. |
| `useState` e `useEffect` | Seleção de respostas, formulários, cronômetro e recuperação do estado local. |
| Expo Router com parâmetros | Catálogo passa `quizId` à partida, que passa a referência da tentativa ao resultado. |
| `FlatList` | Catálogo, favoritos e histórico. |
| Formulários com validação | Nome de visitante, cadastro, login e recuperação de senha. |
| Persistência local | AsyncStorage para os dados do visitante e SecureStore para a sessão online no app nativo. |
| Ícones e assets | Marca, ícone adaptativo, splash, ícones PNG e capas locais. |

## Instalação

Para testar no Android, baixe o APK, abra o arquivo e instale o app. No emulador ou em um dispositivo conectado com depuração USB, também é possível executar `adb install AnimeQuiz-Mobile-1.2.0.apk`. [Baixar APK 1.2.0](https://expo.dev/artifacts/eas/0b1vNFJ31o2guke1EtqU6_kytl1gd144p8b-ghrDgCY.apk) · [Build no Expo EAS](https://expo.dev/accounts/sn6-team/projects/mobile-animequiz/builds/df48b445-fa2e-40e7-a763-a037fa23aac6)

Para desenvolver, use Node.js 22.13 ou superior e npm. Na raiz do repositório, instale as dependências e inicie o projeto.

```sh
npm ci
npm run start:go
```

Abra o projeto no Expo Go compatível com o SDK 57 ou pressione `a` para abrir no emulador Android. Para a versão web, execute `npm run web`.

A URL pública da API é a configuração padrão. Para usar outro servidor, copie `.env.example` para `.env.local` e defina `EXPO_PUBLIC_API_URL` com a origem do servidor, sem acrescentar caminhos de endpoints. O modo visitante funciona sem configuração de API.

## Verificação e build

```sh
npm run lint -- --no-cache
npm run typecheck
npm test
npm run check:apk -- --config-only
npm run check:final
```

`npm run check:final` consulta o servidor público e valida a documentação do contrato V2. Os testes automatizados cobrem a correção local, expiração do cronômetro, persistência, repetição de tentativas e integração HTTP com respostas simuladas.

Na entrega, os 40 testes, o lint, o typecheck e as exportações Android e web foram concluídos com sucesso.

No APK assinado, o teste no emulador Android começou pela primeira abertura em modo avião. A partida de One Piece terminou com 5 acertos e 50 pontos. Após encerrar e reabrir o aplicativo, o nome editado, o XP, o favorito e o histórico continuaram disponíveis.

Para gerar outro APK com o perfil `final`, use uma conta Expo com acesso ao projeto.

```sh
npm run expo:login
npm run build:apk:final
```

Este projeto contou com o auxílio de inteligência artificial durante seu desenvolvimento. <h1> CODEX </h1>
