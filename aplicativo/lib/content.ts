import type { Exercise, Lesson, Module, Track } from './types';

const question = (prompt: string, options: string[], correctIndex: number, explanation: string, code?: string): Omit<Exercise, 'id'> => ({ prompt, options, correctIndex, explanation, ...(code ? { code } : {}) });
const lesson = (id: string, title: string, description: string, theory: Lesson['theory'], questions: Omit<Exercise, 'id'>[], minutes = 5): Lesson => ({
  id, title, description, theory, minutes, xp: 30,
  exercises: questions.map((exercise, index) => ({ ...exercise, id: `${id}-${index + 1}` })),
});

export const tracks: Track[] = [
  {
    id: 'logica', title: 'Lógica de programação', description: 'Do primeiro algoritmo às funções: aprenda a resolver problemas passo a passo.', icon: 'code', color: 'indigo',
    modules: [
      {
        id: 'fundamentos', title: 'Primeiros algoritmos', description: 'Entenda instruções, variáveis e expressões.', premium: false,
        lessons: [
          lesson('primeiros-passos', 'O que é um algoritmo?', 'Transforme um problema em uma sequência clara de instruções.', [
            { title: 'Um caminho para resolver um problema', text: 'Um algoritmo é uma sequência finita de instruções para resolver um problema. Antes de programar, identifique as entradas, o resultado esperado e as etapas que conectam os dois. Para calcular o dobro de um número, a entrada é o número, o processamento é multiplicar por dois e a saída é o resultado.' },
            { title: 'Ordem e precisão fazem diferença', text: 'O computador executa as instruções na ordem definida e não deduz intenções. Uma receita precisa dizer o que fazer com cada valor antes de exibir o resultado. Podemos representar esse raciocínio em pseudocódigo, uma descrição legível que não depende de uma linguagem específica.', code: 'leia numero\ndobro ← numero * 2\nescreva dobro' },
          ], [
            question('Qual alternativa descreve um algoritmo?', ['Uma sequência finita de instruções para resolver um problema', 'Uma peça física do computador', 'Uma linguagem usada somente na internet', 'Uma coleção de instruções sem ordem'], 0, 'Um algoritmo organiza instruções e deve terminar, produzindo uma solução para o problema proposto.'),
            question('No cálculo do dobro, qual é a entrada?', ['O dobro calculado', 'O número informado', 'A multiplicação já realizada', 'A tela do computador'], 1, 'A entrada é o dado recebido antes do processamento: neste caso, o número que será multiplicado por dois.'),
            question('Qual será a saída quando numero vale 7?', ['7', '9', '14', '2'], 2, 'A instrução multiplica 7 por 2 e guarda 14 em dobro, que é exibido na última etapa.', 'dobro ← numero * 2\nescreva dobro'),
          ], 4),
          lesson('variaveis-e-tipos', 'Variáveis e tipos', 'Guarde informações e escolha o tipo adequado para cada dado.', [
            { title: 'Nomes para valores', text: 'Uma variável associa um nome a um valor que pode mudar durante a execução. Use nomes que expliquem a informação, como idade ou totalCompra. A atribuição coloca um valor na variável; uma atribuição posterior substitui o valor anterior. Em nosso pseudocódigo, a seta indica essa operação.', code: 'pontos ← 10\npontos ← pontos + 5\nescreva pontos // 15' },
            { title: 'Cada dado tem uma natureza', text: 'Inteiros representam contagens, reais representam valores com parte decimal, textos representam sequências de caracteres e booleanos representam verdadeiro ou falso. O tipo influencia as operações possíveis. Um CEP deve ser tratado como texto para preservar zeros iniciais, pois não representa uma quantidade.' },
          ], [
            question('Qual é o valor final de pontos?', ['10', '5', '15', '50'], 2, 'A segunda atribuição lê o valor atual, soma 5 e substitui 10 por 15.', 'pontos ← 10\npontos ← pontos + 5'),
            question('Qual tipo representa melhor uma condição de aprovação?', ['Texto longo', 'Booleano', 'Inteiro negativo', 'Lista de nomes'], 1, 'Uma condição de aprovação pode assumir verdadeiro ou falso, os dois valores de um booleano.'),
            question('Por que guardar um CEP como texto?', ['Para somar CEPs', 'Porque textos não ocupam memória', 'Para evitar qualquer validação', 'Para preservar zeros iniciais e seu formato'], 3, 'O CEP é um identificador, não uma quantidade. Texto conserva os zeros iniciais e permite representar seu formato.'),
          ]),
          lesson('operadores-e-expressoes', 'Operadores e expressões', 'Combine valores, compare resultados e controle a prioridade das operações.', [
            { title: 'Calcular com expressões', text: 'Uma expressão combina valores e operadores para produzir outro valor. Multiplicação e divisão têm prioridade sobre adição e subtração; parênteses tornam a intenção explícita e alteram a ordem. O operador de resto, representado por %, ajuda a descobrir se um inteiro é par ou ímpar.', code: 'media ← (nota1 + nota2) / 2\nresto ← 9 % 2 // 1' },
            { title: 'Comparar para decidir', text: 'Operadores relacionais, como maior que e menor que, produzem booleanos. O operador lógico E exige que ambas as condições sejam verdadeiras, enquanto OU exige pelo menos uma. NÃO inverte o valor lógico. No pseudocódigo desta trilha, = compara igualdade e ← faz atribuição.' },
          ], [
            question('Quanto vale 2 + 3 * 4?', ['20', '14', '24', '9'], 1, 'A multiplicação vem primeiro: 3 vezes 4 é 12; depois somamos 2, obtendo 14.'),
            question('Qual expressão identifica um número inteiro par?', ['numero % 2 = 0', 'numero + 2 = 0', 'numero / 2 = 0', 'numero > 2'], 0, 'Números pares deixam resto zero ao serem divididos por dois. O tamanho do número não determina sua paridade.'),
            question('Qual é o resultado de verdadeiro E falso?', ['Verdadeiro', 'Um número inteiro', 'Falso', 'Um texto vazio'], 2, 'O operador E só resulta em verdadeiro quando as duas condições são verdadeiras.'),
          ]),
        ],
      },
      {
        id: 'decisoes-e-repeticoes', title: 'Decisões e repetições', description: 'Escolha caminhos e automatize tarefas repetidas.', premium: false,
        lessons: [
          lesson('condicionais', 'Decisões com se e senão', 'Execute instruções diferentes conforme uma condição.', [
            { title: 'Escolher um caminho', text: 'Uma estrutura condicional avalia uma expressão booleana. Quando ela é verdadeira, executa o bloco de se; quando é falsa, pode executar o bloco de senão. As duas alternativas representam caminhos exclusivos nessa decisão. Pense nas fronteiras: idade maior ou igual a 18 inclui exatamente 18.', code: 'se idade >= 18 então\n  escreva "Maior de idade"\nsenão\n  escreva "Menor de idade"\nfim' },
            { title: 'Testar as fronteiras', text: 'Para validar uma condição, teste um valor abaixo, um igual e um acima do limite. Também considere entradas inválidas antes de aplicar regras do domínio. Uma nota negativa não deve simplesmente ser classificada como reprovação se o intervalo permitido é de zero a dez.' },
          ], [
            question('Com idade igual a 18, qual mensagem será exibida?', ['Menor de idade', 'As duas mensagens', 'Nenhuma mensagem', 'Maior de idade'], 3, 'O operador >= inclui o valor do limite. Por isso, 18 satisfaz a condição.'),
            question('Quais notas verificam a fronteira de aprovação em nota >= 7?', ['0, 1 e 2', '6,9; 7; 7,1', '8, 9 e 10', 'Apenas 10'], 1, 'Valores imediatamente abaixo, no limite e acima mostram se a comparação inclui corretamente a fronteira.'),
            question('Qual deve ser a primeira ação com uma nota de -2?', ['Aprovar o aluno', 'Somar dez automaticamente', 'Sinalizar que está fora do intervalo permitido', 'Ignorar a nota e concluir'], 2, 'A entrada precisa ser validada antes da classificação, porque -2 não pertence ao intervalo de notas definido.'),
          ]),
          lesson('repeticao-enquanto', 'Repetição com enquanto', 'Repita instruções até uma condição deixar de ser verdadeira.', [
            { title: 'Uma condição antes de cada volta', text: 'O laço enquanto verifica a condição antes de executar seu bloco. Se ela já começa falsa, o bloco não executa nenhuma vez. É útil quando a quantidade de repetições depende de uma condição, como continuar lendo dados enquanto o usuário não escolher sair.', code: 'contador ← 1\nenquanto contador <= 3 faça\n  escreva contador\n  contador ← contador + 1\nfim' },
            { title: 'Garantir progresso', text: 'O estado precisa mudar de modo que a condição de parada possa ser alcançada. Esquecer de atualizar o contador pode criar um laço infinito. Acompanhe o valor no início e no fim de cada iteração para verificar a execução e a quantidade de saídas.' },
          ], [
            question('Quais valores o exemplo exibe?', ['0, 1, 2', '1, 2, 3', '1, 2, 3, 4', 'Somente 3'], 1, 'O contador começa em 1, executa até 3 e passa a 4 após a terceira volta, encerrando o laço.'),
            question('O que acontece se a condição começa falsa?', ['Executa uma vez', 'Executa duas vezes', 'O bloco não executa', 'Sempre ocorre um erro'], 2, 'Enquanto testa a condição antes do bloco, permitindo zero execuções quando ela é falsa inicialmente.'),
            question('Qual mudança pode causar repetição infinita no exemplo?', ['Remover a atualização do contador', 'Começar contador em 4', 'Trocar o limite por 2', 'Exibir um texto em vez do número'], 0, 'Sem atualizar contador, ele continua em 1 e a condição contador <= 3 permanece verdadeira.'),
          ]),
          lesson('repeticao-para', 'Repetição com para', 'Use contadores quando a quantidade de passos é conhecida.', [
            { title: 'Percorrer um intervalo', text: 'O laço para facilita a repetição quando conhecemos o intervalo ou a coleção a percorrer. No pseudocódigo desta lição, para i de 1 até 4 inclui os dois extremos e avança uma unidade por volta. Linguagens reais têm sintaxes e convenções diferentes; sempre confirme se o limite é incluído.', code: 'soma ← 0\npara i de 1 até 4 faça\n  soma ← soma + i\nfim\nescreva soma // 10' },
            { title: 'Acumular resultados', text: 'Um acumulador guarda um resultado parcial entre as iterações. Para somar, normalmente começamos em zero; para multiplicar, em um. Inicializar o acumulador dentro do laço apagaria o resultado anterior a cada volta. Contadores registram quantidade; acumuladores combinam valores.' },
          ], [
            question('Qual é a soma de 1 até 4 no exemplo?', ['4', '6', '10', '16'], 2, 'O acumulador recebe 1 + 2 + 3 + 4, totalizando 10 ao final das quatro iterações.'),
            question('Onde inicializar soma para acumular todas as voltas?', ['Antes do laço', 'Dentro de cada volta', 'Depois de exibir o resultado', 'Somente quando i for 4'], 0, 'Inicializar antes preserva o resultado parcial; reinicializar dentro descartaria as somas anteriores.'),
            question('Qual valor inicial é adequado para um produto acumulado?', ['0', '-1', '10', '1'], 3, 'Um é o elemento neutro da multiplicação. Começar em zero faria qualquer produto permanecer zero.'),
          ]),
        ],
      },
      {
        id: 'dados-e-funcoes', title: 'Dados e funções', description: 'Organize coleções, reutilize soluções e encontre erros.', premium: false,
        lessons: [
          lesson('listas-e-indices', 'Listas e índices', 'Organize valores em uma coleção e acesse suas posições.', [
            { title: 'Uma coleção com ordem', text: 'Uma lista reúne vários valores sob um mesmo nome. Em JavaScript, arrays usam índices a partir de zero: o primeiro elemento está na posição 0. Uma lista com três elementos tem índices válidos 0, 1 e 2. O comprimento informa a quantidade de elementos, não o último índice.', code: 'const notas = [7, 9, 8];\nconsole.log(notas[0]); // 7\nconsole.log(notas.length); // 3' },
            { title: 'Percorrer sem ultrapassar limites', text: 'Para acessar cada posição de um array em JavaScript, inicie o índice em zero e continue enquanto ele for menor que length. Usar menor ou igual acessa uma posição extra. Antes de calcular uma média, verifique se a lista está vazia para evitar uma divisão por zero.' },
          ], [
            question('Qual é o valor de notas[1] no exemplo?', ['7', '9', '8', '3'], 1, 'Os índices começam em zero. A posição 1 corresponde ao segundo elemento, cujo valor é 9.'),
            question('Qual é o último índice de uma lista com 5 elementos?', ['5', '6', '4', '0'], 2, 'Com índices iniciados em zero, as posições são 0, 1, 2, 3 e 4. O último índice é comprimento menos um.'),
            question('Qual condição evita uma posição extra ao percorrer um array?', ['i < lista.length', 'i <= lista.length', 'i > lista.length', 'i = lista.length'], 0, 'A comparação estrita mantém i abaixo do comprimento, dentro do intervalo válido de índices.'),
          ]),
          lesson('funcoes-e-parametros', 'Funções e parâmetros', 'Dê nomes a soluções e reutilize código com entradas diferentes.', [
            { title: 'Uma solução reutilizável', text: 'Uma função agrupa instruções para uma tarefa e pode receber parâmetros. Na declaração, numero é um parâmetro; na chamada dobro(6), 6 é um argumento. Prefira funções com uma responsabilidade clara, como calcular um valor, para facilitar leitura e testes.', code: 'function dobro(numero) {\n  return numero * 2;\n}\nconst resultado = dobro(6); // 12' },
            { title: 'Retornar não é imprimir', text: 'Return devolve um valor para quem chamou a função e encerra aquela execução. Exibir uma mensagem no console apenas mostra informação; não oferece esse valor ao chamador. Uma variável criada dentro da função normalmente pertence ao seu escopo local e não deve ser usada diretamente fora dele.' },
          ], [
            question('Qual valor a chamada dobro(6) retorna?', ['6', '2', '12', 'Nenhum valor'], 2, 'O argumento 6 é associado ao parâmetro numero, e return devolve 6 vezes 2, ou seja, 12.'),
            question('Na declaração dobro(numero), o que é numero?', ['Um parâmetro', 'O nome da função', 'Uma saída obrigatória na tela', 'Uma palavra reservada de JavaScript'], 0, 'Numero é o parâmetro que recebe o argumento informado em cada chamada da função.'),
            question('Qual instrução fornece o resultado ao chamador?', ['console.log', 'return', 'Um comentário', 'O nome do arquivo'], 1, 'Return devolve um valor que pode ser armazenado e usado em outras expressões pelo chamador.'),
          ]),
          lesson('depuracao-e-testes', 'Depuração e testes', 'Compare o esperado com o observado e investigue a causa do erro.', [
            { title: 'Encontrar o primeiro desvio', text: 'Depurar é investigar por que o programa não produz o resultado esperado. Reproduza o erro com uma entrada conhecida, acompanhe as variáveis e encontre a primeira etapa em que o valor diverge do esperado. Um teste de mesa registra a execução manual de cada instrução.', code: 'const notas = [6, 8];\nconst media = (notas[0] + notas[1]) / 2;\n// Esperado: 7' },
            { title: 'Testes que protegem a regra', text: 'Um teste compara um resultado observado com um resultado esperado. Inclua situações comuns, fronteiras e entradas inválidas. Depois de corrigir um erro, mantenha um caso que o reproduzia como teste de regressão. Um programa executar sem lançar erros não garante que sua lógica esteja correta.' },
          ], [
            question('Qual é a média esperada das notas 6 e 8?', ['14', '7', '8', '6'], 1, 'A média aritmética soma os dois valores e divide pela quantidade: (6 + 8) / 2 = 7.'),
            question('Qual é um bom primeiro passo para investigar um resultado errado?', ['Reescrever tudo', 'Apagar os testes', 'Reproduzir com uma entrada e saída esperadas', 'Alterar valores ao acaso'], 2, 'Uma reprodução concreta torna o problema observável e permite comparar cada etapa com o esperado.'),
            question('Para que serve um teste de regressão?', ['Impedir que um erro corrigido reapareça', 'Substituir todos os outros testes', 'Garantir velocidade máxima', 'Ocultar uma falha conhecida'], 0, 'O teste preserva o cenário do erro e alerta quando uma alteração futura volta a quebrar aquela regra.'),
          ], 6),
        ],
      },
    ],
  },
  {
    id: 'banco-de-dados', title: 'Banco de dados', description: 'Modele informações e faça suas primeiras consultas SQL.', icon: 'database', color: 'amber',
    modules: [{ id: 'fundamentos-relacionais', title: 'Fundamentos relacionais', description: 'Tabelas, relações e consultas na prática.', premium: true, lessons: [
      lesson('tabelas-e-chaves', 'Tabelas e chaves', 'Entenda registros, atributos e identificadores.', [
        { title: 'Informações estruturadas', text: 'Um banco relacional organiza dados em tabelas. Cada linha representa um registro e cada coluna descreve um atributo. Uma tabela de alunos pode ter id, nome e email. Tipos e restrições ajudam a manter os registros consistentes, como exigir um nome e impedir emails duplicados.' },
        { title: 'Identificar e relacionar', text: 'A chave primária identifica cada linha sem ambiguidade: seus valores são únicos e não nulos. Uma chave estrangeira referencia uma chave da tabela relacionada e mantém integridade referencial. Nomes podem se repetir; por isso, normalmente não são bons identificadores de alunos.', code: 'CREATE TABLE alunos (\n  id INTEGER PRIMARY KEY,\n  nome TEXT NOT NULL,\n  email TEXT UNIQUE NOT NULL\n);' },
      ], [
        question('O que uma linha da tabela alunos representa?', ['Um atributo', 'Um aluno registrado', 'Todas as tabelas', 'Uma consulta SQL'], 1, 'Cada linha corresponde a um registro, enquanto as colunas representam seus atributos.'),
        question('Qual propriedade deve ter uma chave primária?', ['Pode ser sempre nula', 'Pode se repetir livremente', 'É única e não nula', 'Precisa ser um nome'], 2, 'A chave primária precisa distinguir cada registro; duplicação ou ausência impediriam essa identificação.'),
        question('Qual é o papel de uma chave estrangeira?', ['Relacionar registros com integridade referencial', 'Criptografar todas as colunas', 'Ordenar automaticamente a tabela', 'Duplicar o banco inteiro'], 0, 'A chave estrangeira referencia uma chave em outra tabela e impede relações com registros inexistentes conforme a restrição.'),
      ]),
      lesson('consultas-select', 'Consultas com SELECT', 'Selecione colunas, filtre linhas e ordene resultados.', [
        { title: 'Perguntar ao banco', text: 'SELECT escolhe as colunas que aparecerão no resultado e FROM indica a tabela consultada. WHERE filtra as linhas por uma condição. Selecionar colunas explicitamente comunica a intenção e evita trazer dados desnecessários. A consulta de leitura não altera os registros.', code: 'SELECT nome, nota\nFROM alunos\nWHERE nota >= 7\nORDER BY nota DESC;' },
        { title: 'Ordenação e filtros', text: 'ORDER BY define a ordenação, com ASC para crescente e DESC para decrescente. Sem ORDER BY, não conte com uma ordem garantida. Valores nulos representam ausência de informação e são testados com IS NULL, não com igualdade. Entradas externas devem usar parâmetros em vez de montar SQL por concatenação.' },
      ], [
        question('Quais alunos passam pelo filtro nota >= 7?', ['Somente os de nota 10', 'Todos sem exceção', 'Os de nota menor que 7', 'Os de nota 7 ou maior'], 3, 'O filtro inclui o limite 7 e qualquer valor maior, pois usa a comparação maior ou igual.'),
        question('O que ORDER BY nota DESC faz?', ['Ordena da maior nota para a menor', 'Apaga notas repetidas', 'Ordena da menor para a maior', 'Atualiza a nota'], 0, 'DESC solicita ordem decrescente. Essa cláusula organiza o resultado sem mudar os dados armazenados.'),
        question('Como filtrar registros sem email em SQL?', ['email = NULL', 'email IS NULL', 'email > NULL', 'email = 0'], 1, 'NULL indica ausência e exige IS NULL. Comparações comuns com NULL não resultam em verdadeiro.'),
      ]),
      lesson('relacionamentos-e-join', 'Relacionamentos e JOIN', 'Combine informações sem duplicar dados de cadastro.', [
        { title: 'Separar entidades', text: 'Em um sistema de cursos, alunos e cursos são entidades distintas. Como um aluno pode entrar em vários cursos e um curso tem vários alunos, usamos uma tabela de matrículas para representar a relação muitos para muitos. Ela guarda referências aos dois registros, sem repetir todos os seus dados.' },
        { title: 'Combinar pelas chaves', text: 'INNER JOIN combina linhas que satisfazem a condição de relacionamento. Alunos sem matrícula não aparecem no exemplo. LEFT JOIN preservaria todas as linhas da tabela à esquerda, com NULL onde não há correspondência. Uma relação um para muitos pode produzir várias linhas para o mesmo aluno.', code: 'SELECT a.nome, m.curso_id\nFROM alunos AS a\nINNER JOIN matriculas AS m ON m.aluno_id = a.id;' },
      ], [
        question('Como modelar alunos inscritos em vários cursos?', ['Uma tabela por aluno', 'Um texto com todos os cursos', 'Uma tabela de matrículas com referências', 'Apagar a tabela de cursos'], 2, 'Uma tabela associativa representa cada matrícula, permitindo a relação muitos para muitos sem duplicar cadastros.'),
        question('Qual aluno aparece no INNER JOIN do exemplo?', ['Somente aluno com matrícula correspondente', 'Todo aluno, mesmo sem matrícula', 'Somente aluno sem matrícula', 'Nenhum aluno'], 0, 'INNER JOIN exige correspondência na condição ON; registros sem matrícula ficam fora desse resultado.'),
        question('Qual JOIN preserva alunos à esquerda mesmo sem matrícula?', ['INNER JOIN', 'LEFT JOIN', 'Nenhum JOIN permite isso', 'ORDER BY'], 1, 'LEFT JOIN mantém os registros da tabela à esquerda e preenche com NULL as colunas sem correspondência.'),
      ], 6),
    ] }],
  },
  {
    id: 'desenvolvimento-web', title: 'Desenvolvimento web', description: 'Construa sua base em HTML, CSS e JavaScript.', icon: 'globe', color: 'emerald',
    modules: [{ id: 'bases-da-web', title: 'Bases da web', description: 'Estrutura, apresentação e interação no navegador.', premium: true, lessons: [
      lesson('html-semantico', 'HTML semântico', 'Estruture uma página com elementos que comunicam significado.', [
        { title: 'Estrutura com significado', text: 'HTML descreve a estrutura e o significado do conteúdo. Títulos organizam a hierarquia, parágrafos agrupam texto e main identifica o conteúdo principal. Use um botão para uma ação e um link para navegar. Elementos semânticos ajudam navegadores, leitores de tela e manutenção do código.', code: '<main>\n  <h1>Minha trilha</h1>\n  <p>Aprenda um pouco por dia.</p>\n  <button type="button">Começar</button>\n</main>' },
        { title: 'Formulários acessíveis', text: 'Uma label deve estar associada ao campo por for e id correspondentes. Placeholder é uma dica temporária, não substitui o rótulo. Imagens informativas precisam de um texto alternativo que comunique sua função; imagens decorativas devem usar alt vazio para não criar ruído na leitura.' },
      ], [
        question('Qual elemento representa uma ação como abrir um menu?', ['div sem comportamento', 'button', 'p', 'h1'], 1, 'Button já possui semântica de ação e suporte de interação por teclado, facilitando a acessibilidade.'),
        question('Como associar um rótulo ao campo com id="email"?', ['label for="email"', 'label href="email"', 'p id="email"', 'Somente placeholder'], 0, 'For aponta para o id do campo, criando uma associação programática que também permite clicar no rótulo.'),
        question('Qual alt usar em uma imagem apenas decorativa?', ['"imagem"', 'O nome do arquivo', 'Uma descrição longa obrigatória', 'Uma string vazia'], 3, 'Alt vazio informa que a imagem pode ser ignorada por leitores de tela porque não acrescenta conteúdo.'),
      ]),
      lesson('css-e-responsividade', 'CSS e responsividade', 'Estilize a página para diferentes tamanhos de tela.', [
        { title: 'A caixa de cada elemento', text: 'CSS controla apresentação. No modelo de caixa, conteúdo, padding, borda e margin têm papéis diferentes. Padding é espaço interno; margin é externo. Com box-sizing: border-box, a largura declarada inclui padding e borda, tornando o dimensionamento mais previsível.', code: '.card {\n  box-sizing: border-box;\n  width: 100%;\n  padding: 1rem;\n  border: 1px solid #ddd;\n}' },
        { title: 'Adaptar, não apenas encolher', text: 'Interfaces responsivas adaptam o layout ao espaço disponível. Use larguras fluidas, limites máximos e media queries quando o conteúdo precisar de outra organização. Uma abordagem mobile first começa com uma coluna e adiciona colunas em telas maiores. Evite larguras fixas que causem rolagem horizontal.' },
      ], [
        question('Qual propriedade cria espaço dentro da borda?', ['margin', 'padding', 'color', 'display'], 1, 'Padding separa o conteúdo da borda; margin cria distância do lado externo da caixa.'),
        question('Com border-box, o que a largura declarada inclui?', ['Apenas texto', 'A margem externa', 'Conteúdo, padding e borda', 'Toda a tela'], 2, 'Border-box inclui conteúdo, padding e borda na largura, mas deixa margin fora dela.'),
        question('Qual é uma estratégia mobile first?', ['Começar com uma coluna e ampliar o layout quando houver espaço', 'Usar sempre largura de 1400px', 'Ocultar todo conteúdo no celular', 'Remover o foco do teclado'], 0, 'O layout básico atende telas pequenas e media queries adicionam organização quando o espaço aumenta.'),
      ]),
      lesson('javascript-e-eventos', 'JavaScript e eventos', 'Responda às ações do usuário e atualize a interface.', [
        { title: 'Interação no navegador', text: 'JavaScript permite reagir a eventos como cliques. O DOM representa os elementos da página e pode ser consultado para obter referências. addEventListener registra uma função que será executada quando o evento ocorrer. Verifique se o elemento existe antes de usar sua referência.', code: 'const botao = document.querySelector("#iniciar");\nif (botao) {\n  botao.addEventListener("click", () => {\n    botao.textContent = "Vamos estudar!";\n  });\n}' },
        { title: 'Conteúdo e validação seguros', text: 'Para mostrar um texto informado pelo usuário, prefira textContent: ele não interpreta HTML. Inserir conteúdo não confiável com innerHTML pode permitir scripts ou marcação maliciosa. Validação no navegador melhora a experiência, mas o servidor também precisa validar dados e permissões antes de salvar ou autorizar ações.' },
      ], [
        question('Quando a função registrada em click será executada?', ['Ao carregar qualquer arquivo', 'Quando houver um clique no botão', 'A cada segundo automaticamente', 'Somente quando o servidor reiniciar'], 1, 'O listener aguarda o evento click do elemento e então executa a função associada.'),
        question('Qual propriedade é adequada para exibir texto não confiável?', ['innerHTML', 'outerHTML', 'textContent', 'Um atributo onclick'], 2, 'TextContent insere texto literal sem interpretá-lo como marcação HTML, reduzindo risco de injeção.'),
        question('Por que validar também no servidor?', ['Porque o cliente pode ser alterado ou contornado', 'Porque HTML nunca funciona', 'Para evitar qualquer feedback visual', 'Porque eventos não aceitam funções'], 0, 'Requisições podem ser enviadas fora da interface. O servidor precisa garantir regras e permissões independentemente do cliente.'),
      ], 6),
    ] }],
  },
];

export function findLesson(id: string): { track: Track; module: Module; lesson: Lesson } | undefined {
  for (const track of tracks) {
    for (const trackModule of track.modules) {
      const lesson = trackModule.lessons.find(item => item.id === id);
      if (lesson) return { track, module: trackModule, lesson };
    }
  }
  return undefined;
}

