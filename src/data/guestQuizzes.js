const packs = [
  {
    id: 'local-one-piece', title: 'One Piece', categoryId: 'shonen', categoryLabel: 'Shonen',
    difficulty: 'easy', timeLimitSeconds: 30, pointsPerAnswer: 10, cover: 'sea',
    questions: [
      ['Qual é o sonho de Luffy?', ['Virar almirante', 'Encontrar o All Blue', 'Ser o Rei dos Piratas', 'Mapear o mundo'], 2],
      ['Quem é o capitão dos Piratas do Chapéu de Palha?', ['Monkey D. Luffy', 'Roronoa Zoro', 'Usopp', 'Sanji'], 0],
      ['Qual é a função de Nami na tripulação?', ['Médica', 'Arqueóloga', 'Carpinteira', 'Navegadora'], 3],
      ['Quem foi o primeiro a se juntar à tripulação de Luffy?', ['Sanji', 'Roronoa Zoro', 'Tony Tony Chopper', 'Brook'], 1],
      ['Qual é o nome do primeiro navio dos Chapéus de Palha?', ['Thousand Sunny', 'Oro Jackson', 'Going Merry', 'Red Force'], 2],
    ],
  },
  {
    id: 'local-naruto', title: 'Naruto', categoryId: 'shonen', categoryLabel: 'Shonen',
    difficulty: 'medium', timeLimitSeconds: 20, pointsPerAnswer: 20, cover: 'sun',
    questions: [
      ['Em qual vila Naruto cresceu?', ['Vila da Areia', 'Vila da Folha', 'Vila da Névoa', 'Vila da Pedra'], 1],
      ['Quem lidera o Time 7 no início da série?', ['Iruka', 'Asuma', 'Kurenai', 'Kakashi'], 3],
      ['Qual é o nome da Raposa de Nove Caudas?', ['Kurama', 'Shukaku', 'Gyūki', 'Matatabi'], 0],
      ['Qual personagem é conhecido por usar o estilo Punho Gentil?', ['Rock Lee', 'Shikamaru', 'Neji', 'Kiba'], 2],
      ['Qual destes ninjas ensinou o Rasengan a Naruto?', ['Might Guy', 'Jiraiya', 'Orochimaru', 'Yamato'], 1],
    ],
  },
  {
    id: 'local-kaguya', title: 'Kaguya-sama', categoryId: 'seinen', categoryLabel: 'Seinen',
    difficulty: 'hard', timeLimitSeconds: 12, pointsPerAnswer: 30, cover: 'petal',
    questions: [
      ['Quem é o presidente do conselho estudantil no começo da série?', ['Yu Ishigami', 'Miko Iino', 'Miyuki Shirogane', 'Chika Fujiwara'], 2],
      ['Em qual escola se passa a maior parte da história?', ['Karasuno', 'Shuchiin', 'U.A.', 'Ouran'], 1],
      ['Qual integrante do conselho ocupa o cargo de tesoureiro no início?', ['Yu Ishigami', 'Kaguya Shinomiya', 'Ai Hayasaka', 'Kei Shirogane'], 0],
      ['Quem trabalha como assistente pessoal de Kaguya?', ['Miko Iino', 'Kobachi Osaragi', 'Chika Fujiwara', 'Ai Hayasaka'], 3],
      ['Qual é o nome da irmã mais nova de Miyuki?', ['Maki', 'Kei', 'Nagisa', 'Moêha'], 1],
    ],
  },
];

const rounds = packs.map(({ questions, pointsPerAnswer, ...quiz }) => ({
  quiz: { ...quiz, questionCount: questions.length },
  pointsPerAnswer,
  questions: questions.map(([text, choices, correctIndex], index) => ({
    id: `${quiz.id}-${index + 1}`,
    text,
    options: choices.map((choice, optionIndex) => ({ id: String(optionIndex + 1), text: choice })),
    correctOptionId: String(correctIndex + 1),
    timeLimitSeconds: quiz.timeLimitSeconds,
    contentLanguage: 'pt-BR',
  })),
}));

export const guestCatalog = rounds.map(({ quiz }) => quiz);

export function getGuestRound(id) {
  return rounds.find(({ quiz }) => quiz.id === id);
}

export function gradeGuestRound(id, answers, attemptId, completedAt = Date.now()) {
  const round = getGuestRound(id);
  if (!round) throw new Error('Quiz local indisponível.');

  const choices = new Map(answers.map(({ questionId, optionId }) => [questionId, optionId]));
  let correctAnswers = 0;
  let answeredQuestions = 0;
  for (const question of round.questions) {
    const choice = choices.get(question.id);
    if (!question.options.some((option) => option.id === choice)) continue;
    answeredQuestions += 1;
    if (choice === question.correctOptionId) correctAnswers += 1;
  }

  return {
    attemptId,
    completedAt,
    quizId: round.quiz.id,
    quizTitle: round.quiz.title,
    points: correctAnswers * round.pointsPerAnswer,
    correctAnswers,
    totalQuestions: round.questions.length,
    answeredQuestions,
    mode: 'guest',
  };
}
