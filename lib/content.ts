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
      {
        id: 'estruturas-de-dados', title: 'Estruturas de dados', description: 'Vetores, busca, ordenação e custo dos algoritmos.', premium: false,
        lessons: [
        lesson('vetores-e-listas', 'Vetores e listas', 'Guarde vários valores em uma única estrutura e percorra cada um.', [
          { title: 'Várias informações, uma estrutura', text: 'Um vetor (ou lista) guarda uma sequência de valores sob um único nome. Cada posição tem um índice, e na maioria das linguagens a contagem começa em zero: o primeiro elemento fica no índice 0. Em vez de criar nota1, nota2 e nota3, você usa notas[0], notas[1] e notas[2].' },
          { title: 'Percorrer com repetição', text: 'Para processar todos os elementos, combine a estrutura com um laço. O índice vai de 0 até o tamanho menos um. Acessar uma posição que não existe é um erro comum, chamado de acesso fora dos limites.', code: 'notas ← [8, 6, 10]\nsoma ← 0\npara i de 0 até 2 faça\n  soma ← soma + notas[i]\nfim\nescreva soma' },
        ], [
          question('Em um vetor com 5 elementos, qual é o índice do último?', ['5', '4', '1', '0'], 1, 'Como a contagem começa em zero, um vetor com cinco elementos usa os índices de 0 a 4. O último fica no índice 4.'),
          question('Qual será a saída do exemplo com notas [8, 6, 10]?', ['24', '18', '8', '10'], 0, 'O laço soma 8, 6 e 10, acumulando 24 na variável soma, que é exibida no final.', 'notas ← [8, 6, 10]\nsoma ← 0\npara i de 0 até 2 faça\n  soma ← soma + notas[i]\nfim\nescreva soma'),
          question('O que acontece ao acessar notas[3] em um vetor de 3 elementos?', ['Retorna a média das notas', 'Cria automaticamente uma nova posição', 'Acessa uma posição inexistente, gerando erro', 'Retorna sempre zero sem problemas'], 2, 'Com três elementos os índices válidos são 0, 1 e 2. Usar o índice 3 está fora dos limites e costuma causar erro ou resultado inválido.'),
        ], 4),
          lesson('busca-linear-e-binaria', 'Busca linear e binária', 'Compare duas formas de encontrar um valor em uma coleção.', [
          { title: 'Procurar um elemento por vez', text: 'Na busca linear, você compara o valor procurado com cada elemento, do início ao fim, até encontrar ou acabar a lista. Funciona em qualquer coleção, ordenada ou não, mas no pior caso examina todos os elementos.' },
          { title: 'Dividir o problema ao meio', text: 'A busca binária exige uma coleção ordenada. Ela compara o valor com o elemento do meio e descarta metade das posições a cada passo. Em 1.000 elementos, bastam cerca de 10 comparações, enquanto a busca linear pode precisar de 1.000.' },
        ], [
          question('Qual é a condição para usar busca binária?', ['A coleção deve estar ordenada', 'A coleção deve ter só números pares', 'A coleção deve ter poucos elementos', 'A coleção deve estar vazia'], 0, 'A busca binária decide qual metade descartar comparando com o elemento do meio, o que só faz sentido se os valores estiverem em ordem.'),
          question('Em uma lista não ordenada, qual busca é aplicável diretamente?', ['Busca binária', 'Busca linear', 'Nenhuma busca funciona', 'Somente busca por hash obrigatoriamente'], 1, 'A busca linear examina elemento por elemento e não depende de ordenação, por isso funciona em listas desordenadas.'),
          question('Por que a busca binária é mais rápida em listas grandes?', ['Porque lê a lista de trás para frente', 'Porque ignora o valor procurado', 'Porque descarta metade das posições a cada comparação', 'Porque altera os elementos antes de comparar'], 2, 'A cada comparação, metade dos candidatos é eliminada. O número de passos cresce muito devagar quando a lista aumenta.'),
        ], 5),
          lesson('ordenacao-e-complexidade', 'Ordenação e complexidade', 'Entenda como ordenar dados e como medir o custo de um algoritmo.', [
          { title: 'Colocar os dados em ordem', text: 'Ordenar é reorganizar elementos segundo um critério, como nota crescente. No método da bolha, elementos vizinhos fora de ordem são trocados repetidamente até a lista ficar ordenada. É simples de entender, mas faz muitas comparações em listas grandes.' },
          { title: 'Medir o custo', text: 'A complexidade descreve como o trabalho cresce com o tamanho da entrada. Um laço simples é proporcional a n; dois laços aninhados sobre os mesmos dados costumam ser proporcionais a n ao quadrado. Entre dois algoritmos corretos, o de menor crescimento tende a escalar melhor.' },
        ], [
          question('O que o método da bolha faz a cada passada?', ['Apaga elementos repetidos', 'Troca vizinhos que estão fora de ordem', 'Divide a lista ao meio', 'Soma todos os elementos'], 1, 'A cada passada, pares adjacentes fora de ordem são trocados. Repetindo o processo, a lista termina ordenada.'),
          question('Qual crescimento é típico de dois laços aninhados sobre n elementos?', ['Proporcional a n ao quadrado', 'Constante, independente de n', 'Proporcional ao logaritmo de n', 'Sempre igual a 2'], 0, 'Para cada um dos n elementos o laço interno percorre outros n, resultando em cerca de n vezes n operações.'),
          question('Para que serve analisar a complexidade de um algoritmo?', ['Para escolher o nome das variáveis', 'Para prever como o tempo cresce quando a entrada aumenta', 'Para trocar a linguagem de programação', 'Para eliminar a necessidade de testes'], 1, 'A análise de complexidade estima o crescimento do custo com o tamanho da entrada e ajuda a comparar alternativas corretas.'),
        ], 5),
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
    ] },
    { id: 'sql-na-pratica', title: 'SQL na prática', description: 'Altere dados, resuma informações e organize melhor as tabelas.', premium: true, lessons: [
      lesson('insert-update-delete', 'INSERT, UPDATE e DELETE', 'Inclua, altere e remova registros com segurança.', [
        { title: 'Inserir e alterar', text: 'INSERT INTO adiciona uma nova linha informando a tabela, as colunas e os valores. UPDATE altera linhas existentes e usa SET para dizer o novo valor. Sempre acompanhe UPDATE de uma cláusula WHERE; sem ela, todas as linhas da tabela são modificadas.', code: 'INSERT INTO alunos (nome, email)\nVALUES (\'Ana\', \'ana@escola.com\');\nUPDATE alunos SET nome = \'Ana Lima\' WHERE id = 1;' },
        { title: 'Remover com cuidado', text: 'DELETE FROM remove linhas de uma tabela. Assim como no UPDATE, o WHERE define quais registros serão removidos; sem ele, a tabela fica vazia. Em sistemas reais, vale testar o filtro com um SELECT antes e usar transações para poder desfazer.' },
      ], [
        question('O que acontece em UPDATE alunos SET nome = \'X\' sem WHERE?', ['Altera somente o primeiro aluno', 'Altera o nome de todos os alunos', 'Não faz nada', 'Apaga a tabela'], 1, 'Sem WHERE a condição não restringe nenhuma linha, então todas as linhas da tabela recebem o novo valor.'),
        question('Qual comando adiciona uma nova linha a uma tabela?', ['SELECT', 'DELETE', 'INSERT INTO', 'ORDER BY'], 2, 'INSERT INTO cria um novo registro informando a tabela e os valores das colunas.'),
        question('Qual é uma boa prática antes de um DELETE com filtro?', ['Executar sem o WHERE para ser mais rápido', 'Testar o mesmo filtro com um SELECT primeiro', 'Apagar a tabela inteira', 'Desligar o banco de dados'], 1, 'Rodar um SELECT com o mesmo WHERE mostra exatamente quais linhas seriam removidas, evitando apagar dados por engano.'),
      ], 5),
      lesson('agregacoes-group-by', 'Agregações e GROUP BY', 'Resuma dados com COUNT, SUM, AVG e agrupamentos.', [
        { title: 'Funções de agregação', text: 'Funções de agregação resumem várias linhas em um valor: COUNT conta registros, SUM soma, AVG calcula a média, MIN e MAX retornam o menor e o maior valor. Elas permitem responder perguntas como quantos alunos existem ou qual é a nota média.' },
        { title: 'Agrupar e filtrar grupos', text: 'GROUP BY divide as linhas em grupos e aplica a agregação a cada grupo. WHERE filtra linhas antes de agrupar, enquanto HAVING filtra os grupos já calculados.', code: 'SELECT curso_id, AVG(nota) AS media\nFROM matriculas\nGROUP BY curso_id\nHAVING AVG(nota) >= 7;' },
      ], [
        question('Qual função retorna a quantidade de linhas?', ['SUM', 'COUNT', 'MAX', 'ORDER'], 1, 'COUNT conta registros; SUM soma valores numéricos e MAX devolve o maior valor.'),
        question('No exemplo, o que o GROUP BY curso_id faz?', ['Apaga os cursos repetidos', 'Calcula a média separadamente para cada curso', 'Ordena os alunos por nome', 'Junta todas as notas em uma média única'], 1, 'GROUP BY forma um grupo por curso e a função AVG é calculada dentro de cada grupo.', 'SELECT curso_id, AVG(nota) AS media\nFROM matriculas\nGROUP BY curso_id\nHAVING AVG(nota) >= 7;'),
        question('Qual a diferença principal entre WHERE e HAVING?', ['WHERE filtra linhas antes de agrupar; HAVING filtra grupos depois', 'Não há diferença', 'HAVING só funciona sem agregações', 'WHERE só funciona com GROUP BY'], 0, 'WHERE atua sobre as linhas originais; HAVING atua sobre os resultados agregados dos grupos.'),
      ], 6),
      lesson('normalizacao', 'Normalização', 'Organize tabelas para reduzir repetição e inconsistências.', [
        { title: 'Por que normalizar', text: 'Normalizar é organizar as tabelas para evitar dados repetidos e anomalias. Se o nome do curso é copiado em cada matrícula, uma correção exige mudar muitas linhas e pode deixar versões diferentes do mesmo dado. Guardar o curso em uma tabela própria e referenciá-lo por chave evita isso.' },
        { title: 'As primeiras formas normais', text: 'Na 1FN, cada coluna guarda um valor atômico, sem listas dentro de uma célula. Na 2FN, os atributos dependem da chave inteira. Na 3FN, atributos não dependem de outros atributos que não são chave. Na prática, a normalização equilibra consistência e desempenho.' },
      ], [
        question('Qual problema a normalização ajuda a evitar?', ['Dados repetidos e inconsistentes', 'Uso de chaves primárias', 'Criação de tabelas', 'Consultas com SELECT'], 0, 'Ao separar informações em tabelas relacionadas, cada fato é guardado uma só vez, o que reduz repetição e divergências.'),
        question('Qual situação viola a 1FN?', ['Uma coluna com um único telefone por linha', 'Uma coluna telefones guardando vários números separados por vírgula', 'Uma tabela com chave primária', 'Uma coluna do tipo data'], 1, 'A 1FN exige valores atômicos. Vários telefones em uma só célula impedem filtrar e relacionar cada número corretamente.'),
        question('Onde guardar o nome do curso para não repeti-lo em cada matrícula?', ['Em todas as matrículas, por segurança', 'Em uma tabela de cursos, referenciada por chave', 'Em um arquivo de texto qualquer', 'Dentro do nome do aluno'], 1, 'Uma tabela de cursos com chave primária guarda o nome uma vez, e as matrículas apontam para ela por uma chave estrangeira.'),
      ], 6),
    ] }
    ],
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
    ] },
    { id: 'web-dinamica', title: 'Web dinâmica', description: 'HTTP, APIs, JavaScript assíncrono e segurança.', premium: true, lessons: [
      lesson('http-e-apis', 'HTTP e APIs', 'Entenda como cliente e servidor conversam na web.', [
        { title: 'Pedido e resposta', text: 'O navegador envia uma requisição HTTP e o servidor devolve uma resposta. A requisição tem método, endereço e cabeçalhos; a resposta tem um código de status. GET busca dados, POST envia dados para criar algo, PUT altera e DELETE remove.' },
        { title: 'Códigos de status e REST', text: 'Os códigos 2xx indicam sucesso, 4xx indicam erro do cliente (como 404, não encontrado, e 401, não autenticado) e 5xx indicam erro do servidor. Uma API REST expõe recursos por endereços, como /alunos/7, e usa os métodos HTTP para as operações. Os dados costumam trafegar em JSON.', code: 'GET /alunos/7\n200 OK\n{ "id": 7, "nome": "Ana" }' },
      ], [
        question('Qual método HTTP é usado normalmente para buscar dados?', ['POST', 'GET', 'DELETE', 'PUT'], 1, 'GET solicita um recurso sem alterá-lo. POST cria, PUT atualiza e DELETE remove.'),
        question('O que significa o status 404?', ['Sucesso', 'Erro interno do servidor', 'Recurso não encontrado', 'Acesso permitido'], 2, '404 indica que o recurso solicitado não foi encontrado. É um erro da família 4xx, do lado do cliente.'),
        question('Qual formato de dados é muito usado em APIs REST?', ['JSON', 'JPEG', 'MP3', 'EXE'], 0, 'JSON é leve, legível e fácil de gerar e interpretar em várias linguagens, por isso é o formato mais comum em APIs.'),
      ], 5),
      lesson('javascript-assincrono-fetch', 'JavaScript assíncrono e fetch', 'Busque dados sem travar a interface.', [
        { title: 'Esperar sem travar', text: 'Buscar dados na rede leva tempo. Em vez de travar a página, o JavaScript usa operações assíncronas: a requisição é iniciada e o resultado chega depois. Uma Promise representa um valor que ficará disponível no futuro e pode terminar com sucesso ou com erro.' },
        { title: 'async, await e tratamento de erro', text: 'A função fetch devolve uma Promise. Com async e await, o código espera o resultado de forma legível. Como a rede pode falhar, use try e catch e verifique response.ok, já que um status 404 não gera exceção por si só.', code: 'async function carregar() {\n  try {\n    const r = await fetch(\'/api/me\');\n    if (!r.ok) throw new Error(\'Falhou\');\n    return await r.json();\n  } catch (e) {\n    console.error(e);\n  }\n}' },
      ], [
        question('O que uma Promise representa?', ['Um valor que estará disponível no futuro', 'Uma variável sempre constante', 'Um estilo CSS', 'Um tipo de formulário'], 0, 'A Promise representa o resultado futuro de uma operação assíncrona, que pode ser cumprida com um valor ou rejeitada com um erro.'),
        question('Para que serve o await dentro de uma função async?', ['Para apagar a Promise', 'Para esperar o resultado da Promise antes de seguir', 'Para repetir a função infinitamente', 'Para converter texto em HTML'], 1, 'Await pausa a função async até a Promise terminar, sem bloquear o restante da página.'),
        question('Por que checar response.ok depois do fetch?', ['Porque fetch sempre lança erro em qualquer status', 'Porque um status de erro como 404 não rejeita a Promise sozinho', 'Porque response.ok converte o JSON', 'Porque evita o uso de await'], 1, 'O fetch só rejeita em falhas de rede. Respostas como 404 ou 500 chegam normalmente, então é preciso verificar response.ok.'),
      ], 6),
      lesson('seguranca-web-basica', 'Segurança web básica', 'Conheça os riscos mais comuns e como se proteger.', [
        { title: 'Nunca confie na entrada', text: 'Todo dado enviado pelo usuário pode ser malicioso. A injeção de SQL acontece quando a entrada é concatenada em uma consulta e altera seu significado. A defesa é usar consultas parametrizadas, que separam o código SQL dos valores informados.' },
        { title: 'XSS, senhas e HTTPS', text: 'No XSS, um script inserido pelo atacante é executado no navegador de outra pessoa; escapar a saída e usar textContent reduz o risco. Senhas nunca devem ser guardadas em texto puro: use um hash lento com sal. O HTTPS criptografa a conexão e protege os dados em trânsito.' },
      ], [
        question('Qual é a defesa mais indicada contra injeção de SQL?', ['Consultas parametrizadas', 'Esconder o botão de enviar', 'Usar letras maiúsculas', 'Aumentar o tamanho da senha do banco'], 0, 'Com consultas parametrizadas, o valor do usuário é tratado como dado e nunca como parte do comando SQL.'),
        question('Como as senhas devem ser armazenadas?', ['Em texto puro, para facilitar a recuperação', 'Como hash seguro com sal', 'Em um cookie do navegador', 'No código do front-end'], 1, 'Guardar somente um hash lento com sal impede que vazamentos exponham as senhas originais.'),
        question('O que o HTTPS protege?', ['A conexão entre navegador e servidor, criptografando os dados em trânsito', 'Somente a cor do site', 'O nome do arquivo HTML', 'A velocidade do processador'], 0, 'O HTTPS criptografa a comunicação, dificultando que terceiros leiam ou alterem os dados enquanto trafegam.'),
      ], 5),
    ] }
    ],
  },
  {
    id: 'poo', title: 'Programação orientada a objetos', description: 'Classes, objetos, encapsulamento, herança e polimorfismo.', icon: 'code', color: 'violet',
    modules: [
    { id: 'fundamentos-poo', title: 'Fundamentos de POO', description: 'Pense em objetos para organizar programas maiores.', premium: false, lessons: [
      lesson('classes-e-objetos', 'Classes e objetos', 'Modele coisas do mundo real com atributos e comportamentos.', [
        { title: 'Molde e instância', text: 'Uma classe é um molde que descreve atributos (dados) e métodos (comportamentos). Um objeto é uma instância da classe, criado a partir desse molde. A classe Aluno pode ter nome e nota, e cada aluno cadastrado é um objeto com seus próprios valores.' },
        { title: 'Construtor e métodos', text: 'O construtor inicializa o objeto ao criá-lo. Métodos operam sobre os atributos do próprio objeto, normalmente referenciado por this ou self. Dois objetos da mesma classe têm estados independentes: alterar um não muda o outro.', code: 'classe Aluno\n  nome\n  nota\n  método aprovado()\n    retorne nota >= 7\nfim\n\nana ← novo Aluno("Ana", 8)' },
      ], [
        question('Qual é a relação entre classe e objeto?', ['Objeto é um molde e classe é a cópia', 'Classe é o molde e objeto é uma instância dele', 'São sempre a mesma coisa', 'Classe só existe em banco de dados'], 1, 'A classe define a estrutura e o comportamento; cada objeto é uma instância concreta criada a partir dela.'),
        question('O que é um atributo?', ['Um dado que descreve o objeto', 'Um erro de sintaxe', 'Um tipo de repetição', 'Um arquivo de imagem'], 0, 'Atributos guardam o estado do objeto, como o nome e a nota de um aluno.'),
        question('Se dois objetos Aluno são criados, o que acontece ao mudar a nota de um deles?', ['A nota do outro também muda', 'Somente o objeto alterado muda', 'A classe é apagada', 'Os dois são removidos'], 1, 'Cada objeto mantém seu próprio estado, então alterar um atributo em um objeto não afeta os demais.'),
      ], 5),
      lesson('encapsulamento', 'Encapsulamento', 'Proteja o estado interno dos objetos.', [
        { title: 'Esconder detalhes', text: 'Encapsulamento significa agrupar dados e comportamentos na mesma classe e controlar o acesso ao que é interno. Atributos costumam ser privados, e a classe oferece métodos públicos para ler ou alterar o estado de forma controlada.' },
        { title: 'Validar na entrada', text: 'Ao expor um método como depositar(valor), a classe pode recusar valores negativos e manter o saldo sempre consistente. Se o atributo fosse público, qualquer parte do programa poderia colocá-lo em um estado inválido.', code: 'classe Conta\n  privado saldo\n  método depositar(valor)\n    se valor > 0 então saldo ← saldo + valor\n  fim\nfim' },
      ], [
        question('Qual é o objetivo do encapsulamento?', ['Deixar todos os atributos públicos', 'Controlar o acesso ao estado interno do objeto', 'Eliminar os métodos', 'Duplicar objetos'], 1, 'O encapsulamento protege o estado interno e define uma interface controlada para usá-lo.'),
        question('Por que o saldo da conta deveria ser privado?', ['Para ocupar menos memória', 'Para que só métodos da classe o alterem, mantendo regras de validação', 'Para impedir que a conta tenha métodos', 'Porque números não podem ser públicos'], 1, 'Com o saldo privado, as alterações passam por métodos que aplicam as regras, evitando valores inválidos.'),
        question('No exemplo, o que o método depositar faz com um valor negativo?', ['Soma ao saldo normalmente', 'Ignora o valor, pois a condição valor > 0 é falsa', 'Apaga a conta', 'Troca o sinal e deposita'], 1, 'A condição exige valor maior que zero. Para valores negativos o saldo não é alterado.', 'classe Conta\n  privado saldo\n  método depositar(valor)\n    se valor > 0 então saldo ← saldo + valor\n  fim\nfim'),
      ], 5),
      lesson('heranca-e-polimorfismo', 'Herança e polimorfismo', 'Reaproveite comportamento e trate objetos diferentes de forma uniforme.', [
        { title: 'Herdar de outra classe', text: 'Na herança, uma subclasse reaproveita atributos e métodos de uma superclasse e pode acrescentar ou redefinir comportamentos. Cachorro e Gato podem herdar de Animal, que já define nome e o método emitirSom.' },
        { title: 'Um comportamento, várias formas', text: 'Polimorfismo permite chamar o mesmo método em objetos de classes diferentes, e cada um responde à sua maneira. Uma lista de Animais pode chamar emitirSom em todos: o cachorro late e o gato mia. Prefira herança quando existe uma relação "é um"; caso contrário, considere composição.', code: 'para cada animal em animais\n  animal.emitirSom()\nfim' },
      ], [
        question('O que a herança permite?', ['Reaproveitar atributos e métodos de outra classe', 'Apagar a superclasse', 'Executar o programa mais rápido sempre', 'Evitar o uso de objetos'], 0, 'A subclasse herda o que a superclasse define e pode estender ou redefinir esse comportamento.'),
        question('No exemplo, por que cada animal responde de forma diferente a emitirSom?', ['Porque o método é sorteado', 'Por causa do polimorfismo: cada classe redefine o método', 'Porque a lista está ordenada', 'Porque a classe Animal é privada'], 1, 'No polimorfismo, o método chamado é o da classe real do objeto, então cachorro e gato produzem sons distintos.', 'para cada animal em animais\n  animal.emitirSom()\nfim'),
        question('Quando a herança é indicada?', ['Quando existe uma relação "é um" entre as classes', 'Sempre que duas classes têm atributos com o mesmo nome', 'Para esconder dados', 'Para evitar criar construtores'], 0, 'Herança modela a relação "é um", como Cachorro é um Animal. Sem essa relação, a composição costuma ser melhor.'),
      ], 6),
    ] },
    ],
  },
  {
    id: 'engenharia-de-software', title: 'Engenharia de software', description: 'Requisitos, métodos ágeis, UML, Git, testes e código limpo.', icon: 'code', color: 'sky',
    modules: [
    { id: 'processo-de-software', title: 'Processo de software', description: 'Do requisito ao diagrama: como projetos são planejados.', premium: false, lessons: [
      lesson('requisitos-de-software', 'Requisitos de software', 'Descubra o que o sistema precisa fazer e com que qualidade.', [
        { title: 'O que o sistema deve fazer', text: 'Requisitos funcionais descrevem as funções do sistema, como cadastrar aluno ou emitir boletim. Requisitos não funcionais descrevem qualidades, como desempenho, segurança, usabilidade e disponibilidade. Ambos precisam ser claros e verificáveis.' },
        { title: 'Histórias e critérios', text: 'Em equipes ágeis, requisitos viram histórias de usuário: "Como aluno, quero ver minhas notas para acompanhar meu desempenho". Cada história ganha critérios de aceite, que dizem como saber que ela está pronta. Requisitos vagos, como "rápido", geram interpretações diferentes.' },
      ], [
        question('Qual é um exemplo de requisito funcional?', ['O sistema deve cadastrar um novo aluno', 'O sistema deve responder em menos de 2 segundos', 'O sistema deve ser bonito', 'O sistema deve funcionar em qualquer lugar'], 0, 'Cadastrar aluno é uma função que o sistema executa. Tempo de resposta é um requisito não funcional.'),
        question('Qual alternativa é um requisito não funcional?', ['Emitir boletim', 'Cadastrar professor', 'Proteger os dados com autenticação', 'Listar disciplinas'], 2, 'Segurança é uma qualidade do sistema, e não uma função de negócio, por isso é não funcional.'),
        question('Para que servem os critérios de aceite de uma história?', ['Para definir quando a história está concluída', 'Para escolher a linguagem', 'Para substituir os testes', 'Para decorar a tela'], 0, 'Os critérios de aceite tornam objetivo o que significa "pronto", reduzindo interpretações diferentes.'),
      ], 5),
      lesson('ciclo-de-vida-e-metodos-ageis', 'Ciclo de vida e métodos ágeis', 'Compare o modelo em cascata com o desenvolvimento iterativo.', [
        { title: 'Etapas do desenvolvimento', text: 'O ciclo de vida de software passa por levantamento de requisitos, projeto, implementação, testes, implantação e manutenção. No modelo em cascata, cada etapa termina antes da próxima começar, o que funciona bem quando os requisitos são estáveis.' },
        { title: 'Entregar em ciclos curtos', text: 'Métodos ágeis, como Scrum, dividem o trabalho em ciclos curtos chamados sprints. A cada sprint a equipe entrega uma parte funcional e recebe feedback, adaptando o plano. No Scrum há papéis (Product Owner, Scrum Master, time), reuniões diárias e uma retrospectiva ao final.' },
      ], [
        question('Qual característica define o modelo em cascata?', ['Etapas sequenciais, uma terminando antes da próxima', 'Entregas semanais obrigatórias', 'Ausência de testes', 'Mudança constante dos requisitos'], 0, 'No modelo em cascata, as fases acontecem em sequência, e voltar a uma etapa anterior costuma ser custoso.'),
        question('O que é uma sprint no Scrum?', ['Um bug grave', 'Um ciclo curto de trabalho com entrega de uma parte funcional', 'Um tipo de banco de dados', 'Uma linguagem de programação'], 1, 'A sprint é um intervalo de tempo fixo e curto em que o time entrega um incremento do produto.'),
        question('Qual é a principal vantagem dos métodos ágeis?', ['Eliminar a necessidade de planejamento', 'Receber feedback cedo e adaptar o plano', 'Nunca precisar de requisitos', 'Evitar o trabalho em equipe'], 1, 'Entregas frequentes geram feedback rápido, permitindo ajustar o rumo antes de gastar muito esforço.'),
      ], 5),
      lesson('uml-diagramas', 'UML e diagramas', 'Represente o sistema com diagramas padronizados.', [
        { title: 'Uma linguagem visual', text: 'A UML é uma linguagem visual para modelar sistemas. O diagrama de casos de uso mostra os atores e o que eles fazem no sistema, como o aluno consultando notas. É útil no início, para conversar com quem não programa.' },
        { title: 'Estrutura e sequência', text: 'O diagrama de classes mostra classes, atributos, métodos e relacionamentos, como herança e associação. O diagrama de sequência mostra a ordem das mensagens trocadas entre objetos ao longo do tempo. Cada diagrama responde a uma pergunta diferente sobre o sistema.' },
      ], [
        question('Qual diagrama mostra atores e suas interações com o sistema?', ['Diagrama de casos de uso', 'Diagrama de classes', 'Diagrama de sequência', 'Diagrama de pizza'], 0, 'O diagrama de casos de uso descreve quem usa o sistema e quais funcionalidades cada ator utiliza.'),
        question('O que o diagrama de classes representa?', ['O horário das reuniões', 'Classes, atributos, métodos e relacionamentos', 'Somente as telas do aplicativo', 'Apenas o banco de dados físico'], 1, 'O diagrama de classes descreve a estrutura estática do sistema: o que existe e como se relaciona.'),
        question('Qual diagrama enfatiza a ordem das mensagens entre objetos?', ['Diagrama de sequência', 'Diagrama de casos de uso', 'Diagrama de pacotes', 'Diagrama de classes'], 0, 'O diagrama de sequência organiza as mensagens ao longo do tempo, mostrando quem chama quem e em qual ordem.'),
      ], 5),
    ] },
    { id: 'qualidade-e-equipe', title: 'Qualidade e trabalho em equipe', description: 'Versionamento, testes e boas práticas de código.', premium: true, lessons: [
      lesson('git-e-versionamento', 'Git e versionamento', 'Registre a história do código e trabalhe em equipe sem sobrescrever o trabalho dos outros.', [
        { title: 'Histórico de mudanças', text: 'O Git guarda o histórico do projeto em commits, cada um com uma mensagem que explica a mudança. Isso permite voltar a versões anteriores e entender quem mudou o quê. O fluxo básico é alterar arquivos, adicionar à área de preparação e fazer o commit.', code: 'git add .\ngit commit -m "Adiciona login"\ngit push' },
        { title: 'Ramos e colaboração', text: 'Branches (ramos) permitem desenvolver uma funcionalidade isolada sem afetar a versão principal. Depois, o ramo é integrado por merge, normalmente revisado em um pull request. Se duas pessoas alteram a mesma linha, ocorre um conflito, que precisa ser resolvido manualmente.' },
      ], [
        question('Para que serve um commit?', ['Para registrar um conjunto de mudanças no histórico', 'Para apagar o repositório', 'Para instalar bibliotecas', 'Para iniciar o servidor'], 0, 'O commit grava um ponto no histórico com uma mensagem, permitindo consultar ou voltar a esse estado depois.'),
        question('Qual a vantagem de usar uma branch para uma nova funcionalidade?', ['Desenvolver sem afetar a versão principal', 'Impedir que outras pessoas vejam o código', 'Deixar de usar commits', 'Compilar mais rápido'], 0, 'A branch isola o trabalho em andamento, e o merge só acontece quando a funcionalidade está pronta e revisada.'),
        question('O que causa um conflito de merge?', ['Duas alterações diferentes na mesma parte do mesmo arquivo', 'Um commit com mensagem longa', 'Um arquivo vazio', 'O uso de letras maiúsculas'], 0, 'Quando o Git não consegue decidir qual versão de um trecho manter, ele sinaliza o conflito para ser resolvido manualmente.'),
      ], 5),
      lesson('testes-de-software', 'Testes de software', 'Garanta que o código faz o que deveria, hoje e depois de cada mudança.', [
        { title: 'Por que testar', text: 'Testes automatizados verificam o comportamento do código e avisam quando uma mudança quebra algo que funcionava. Testes unitários verificam pequenas partes isoladas, como uma função; testes de integração verificam se partes diferentes funcionam juntas.' },
        { title: 'Escrever bons testes', text: 'Um bom teste segue o padrão preparar, executar e verificar. Teste o caso comum, os limites (como zero e valores máximos) e as entradas inválidas. Testes devem ser rápidos e independentes entre si, e um teste que falha precisa apontar com clareza o que está errado.', code: 'teste("dobro de 7 é 14", () => {\n  esperar(dobro(7)).igualA(14)\n})' },
      ], [
        question('O que um teste unitário verifica?', ['Uma pequena parte isolada do código', 'O sistema inteiro em produção', 'O design das telas', 'A velocidade da internet'], 0, 'Testes unitários focam em unidades pequenas, como funções, de forma isolada e rápida.'),
        question('Quais casos vale testar além do caso comum?', ['Somente casos impossíveis', 'Limites e entradas inválidas', 'Nenhum outro caso', 'Apenas o nome das variáveis'], 1, 'Muitos erros aparecem nas fronteiras e em entradas inesperadas, por isso eles merecem testes próprios.'),
        question('Qual benefício os testes automatizados trazem ao mudar o código?', ['Detectar rapidamente quando algo que funcionava quebrou', 'Eliminar a necessidade de ler o código', 'Aumentar o tamanho do arquivo', 'Impedir qualquer alteração'], 0, 'Rodar os testes depois de cada mudança revela regressões cedo, quando ainda é barato corrigir.'),
      ], 5),
      lesson('codigo-limpo', 'Código limpo', 'Escreva código que outras pessoas (e você mesmo) consigam entender.', [
        { title: 'Nomes e funções pequenas', text: 'Código limpo comunica a intenção. Prefira nomes que expliquem o propósito, como calcularMediaFinal, em vez de abreviações como calc2. Funções pequenas, que fazem uma só coisa, são mais fáceis de entender, testar e reutilizar.' },
        { title: 'Evitar repetição e complexidade', text: 'O princípio DRY (não se repita) recomenda reunir lógica duplicada em um só lugar, para que uma correção valha para todos os usos. Comentários devem explicar o porquê, e não repetir o que o código já diz. Refatorar é melhorar a estrutura sem mudar o comportamento, apoiado por testes.' },
      ], [
        question('Qual nome de função comunica melhor a intenção?', ['calc2', 'x', 'calcularMediaFinal', 'f1'], 2, 'Um nome descritivo permite entender o que a função faz sem precisar ler seu corpo.'),
        question('O que significa o princípio DRY?', ['Evitar duplicar lógica, centralizando-a em um só lugar', 'Usar sempre variáveis curtas', 'Escrever o máximo de comentários', 'Nunca criar funções'], 0, 'DRY reduz repetição: corrigir a lógica em um ponto passa a valer para todos os lugares que a usam.'),
        question('O que é refatorar?', ['Reescrever o sistema com nova funcionalidade', 'Melhorar a estrutura do código sem mudar o comportamento', 'Apagar os testes', 'Trocar o banco de dados'], 1, 'Refatorar reorganiza o código para torná-lo mais claro e simples, mantendo o resultado externo igual.'),
      ], 5),
    ] },
    ],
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

