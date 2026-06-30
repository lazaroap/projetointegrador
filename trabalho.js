const seed = require("./seed");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

let ocorrencias = [];
let fila = [];
let historico = [];
let hashTable = [];
let IDOcorrencia = 1000;
let proximaChegada = 1;
let colisoes = 0;
const TAMANHO_HASH_TABLE = 10;

for (let i = 1; i <= TAMANHO_HASH_TABLE; i++) {
  hashTable.push([]);
}

// Para popular o BD a função popularBD() é chamada no final do arquivo, caso não queira popular, delete a chamada.
async function popularBD() {
  seed.forEach((dado) => {
    let ocorrencia = {
      id: IDOcorrencia,
      nome: dado.nome,
      tipo: dado.tipo,
      descricao: dado.descricao,
      prioridade: dado.prioridade,
      chegada: proximaChegada,
      status: "Aberto",
    };

    ocorrencias.push(ocorrencia);
    fila.push(ocorrencia);
    historico.push(`Ocorrência cadastrada: ${ocorrencia.id}`);
    inserirNaHashTable(ocorrencia);
    IDOcorrencia = IDOcorrencia + 1;
    proximaChegada = proximaChegada + 1;
  });
}

function input(pergunta) {
  return new Promise((resolve) => {
    rl.question(pergunta, (resposta) => {
      resolve(resposta);
    });
  });
}

function showLogs(ocorrencia) {
  console.log("ID:", ocorrencia.id);
  console.log("Nome:", ocorrencia.nome);
  console.log("Tipo:", ocorrencia.tipo);
  console.log("Descrição:", ocorrencia.descricao);
  console.log("Prioridade:", ocorrencia.prioridade);
  console.log("Ordem de chegada:", ocorrencia.chegada);
  console.log("Status:", ocorrencia.status);
}

function inserirNaHashTable(ocorrencia) {
  const indice = gerarHash(ocorrencia.nome);
  if (hashTable[indice].length > 0) {
    colisoes = colisoes + 1;
  }
  hashTable[indice].push(ocorrencia);
}

function gerarHash(nome) {
  let soma = 0;

  for (const letra of nome) {
    soma = soma + letra.charCodeAt(0);
  }

  return soma % TAMANHO_HASH_TABLE;
}

function verHistorico() {
  console.log("\n HISTÓRICO");

  if (historico.length === 0) {
    console.log("Histórico vazio");
    return;
  }

  for (let i = historico.length - 1; i >= 0; i--) {
    console.log("-", historico[i]);
  }
}

function desfazerUltimaAcao() {
  console.log("\n DESFAZER A ÚLTINA AÇÃO");

  if (historico.length === 0) {
    console.log("Histórico vazio");
    return;
  }

  const ocor = historico.pop();
  console.log(`Última ação desfeita: ${ocor}`);
}

async function cadastrarOcorrencia() {
  console.log("\nCADASTRAR OCORRÊNCIA");

  const nome = await input("Nome do requisitante: ");
  const tipo = await input("Tipo da ocorrência: ");
  const descricao = await input("Descrição: ");
  const prioridadeTexto = await input("Prioridade de 1 a 5: ");
  const prioridade = Number(prioridadeTexto);

  if (Number.isNaN(prioridade) || prioridade < 1 || prioridade > 5) {
    console.log(
      "Prioridade inválida! Deve ser um número de 1 a 5. Cadastro cancelado.",
    );
    return;
  }

  const ocorrencia = {
    id: IDOcorrencia,
    nome: nome,
    tipo: tipo,
    descricao: descricao,
    prioridade: prioridade,
    chegada: proximaChegada,
    status: "Aberto",
  };

  ocorrencias.push(ocorrencia);
  fila.push(ocorrencia);
  historico.push(`Ocorrência cadastrada: ${ocorrencia.id}`);
  inserirNaHashTable(ocorrencia);

  IDOcorrencia = IDOcorrencia + 1;
  proximaChegada = proximaChegada + 1;

  showLogs(ocorrencia);
}

function listarOcorrencias() {
  console.log("\nLISTAR OCORRÊNCIAS");

  if (ocorrencias.length === 0) {
    console.log("Nenhuma ocorrência cadastrada.");
    return;
  }

  for (let i = 0; i < ocorrencias.length; i++) {
    const ocorrencia = ocorrencias[i];
    console.log("\n-------------------------");
    showLogs(ocorrencia);
  }
}

async function buscaPorNome() {
  console.log("\n BUSCA POR NOME");
  const nome = await input("Digite o nome da busca: ");
  const indice = gerarHash(nome);
  const dados = hashTable[indice];
  let encontrou = false;

  for (let i = 0; i < dados.length; i++) {
    let ocorrencia = dados[i];
    if (ocorrencia.nome === nome) {
      console.log("\nOCORRÊNCIA: ");
      showLogs(ocorrencia);
      encontrou = true;
    }
  }

  if (!encontrou) {
    console.log("\n Nenhuma ocorrência encontrada");
  }
}

async function atenderOcorrenciaChegada() {
  console.log("\nATENDER OCORRÊNCIA POR ORDEM DE CHEGADA");

  if (fila.length === 0) {
    console.log("Nenhuma ocorrência na fila de atendimento.");
    return;
  }

  const ocorrencia = fila.shift();
  ocorrencia.status = "Atendido";
  historico.push(`Ocorrencia ${ocorrencia.id} atendida`);

  console.log("Ocorrência atendida!");
  showLogs(ocorrencia);
}

function ordenarOcorrencias() {
  console.log("\nORDENAR OCORRÊNCIAS POR PRIORIDADE");

  if (ocorrencias.length === 0) {
    console.log("Nenhuma ocorrência cadastrada");
    return;
  }

  const ocorrenciasAux = [];
  for (let i = 0; i < ocorrencias.length; i++) {
    ocorrenciasAux.push(ocorrencias[i]);
  }

  for (let i = 0; i < ocorrenciasAux.length - 1; i++) {
    let maior = i;
    for (let j = i + 1; j < ocorrenciasAux.length; j++) {
      if (ocorrenciasAux[j].prioridade > ocorrenciasAux[maior].prioridade) {
        maior = j;
      }
    }

    const temp = ocorrenciasAux[i];
    ocorrenciasAux[i] = ocorrenciasAux[maior];
    ocorrenciasAux[maior] = temp;
  }

  for (let i = 0; i < ocorrenciasAux.length; i++) {
    console.log("\n- - - -");
    showLogs(ocorrenciasAux[i]);
  }
}

async function main() {
  await popularBD();

  while (true) {
    console.log("\n===== MENU =====");
    console.log("1 - Cadastrar ocorrência");
    console.log("2 - Listar ocorrências");
    console.log("3 - Atender ocorrência por ordem de chegada");
    console.log("4 - Ver histórico de ações");
    console.log("5 - Desfazer última ação");
    console.log("6 - Buscar por nome");
    console.log("7 - Ordenar por prioridade");
    console.log("8 - Ver colisões");
    console.log("9 - Ver Hash Table");
    console.log("0 - Sair");

    const opcao = await input("Escolha uma opção: ");

    if (opcao === "1") {
      await cadastrarOcorrencia();
    } else if (opcao === "2") {
      listarOcorrencias();
    } else if (opcao === "3") {
      await atenderOcorrenciaChegada();
    } else if (opcao === "4") {
      verHistorico();
    } else if (opcao === "5") {
      desfazerUltimaAcao();
    } else if (opcao === "6") {
      await buscaPorNome();
    } else if (opcao === "7") {
      ordenarOcorrencias();
    } else if (opcao === "8") {
      console.log(`Colisões: ${colisoes}`);
    } else if (opcao === "9") {
      console.log(hashTable);
    } else if (opcao === "0") {
      console.log("Saindo...");
      break;
    } else {
      console.log("Opção inválida.");
    }
  }

  rl.close();
}

main();

// Itens implementados no trabalho:
// - Cadastro de ocorrências.
// - Listagem geral das ocorrências.
// - Fila para atendimento por ordem de chegada.
// - Pilha para histórico de ações.
// - Hash table para busca por nome ou tipo.
// - Algoritmo de ordenação manual.
// Itens extras:
// - Contar colisões na hash table.
// - Gerar automaticamente uma massa de testes com várias ocorrências.

// Estruturas utilizadas no trabalho:
// - Lista para armazenar as ocorrências, a fila e o histórico.
// - Fila para atendimento por ordem de chegada.
// - Pilha para histórico de ações.
// - Hash table para busca por nome ou tipo.
// - Algoritmo de ordenação manual para ordenar as ocorrências por prioridade.

// O que não foi implementado no trabalho:
// - Árvore binária ou AVL.
// - Heap para atendimento por prioridade.

// Itens extras não implementados no trabalho:
// - Implementar árvore AVL com balanceamento.
// - Implementar heap manualmente, sem biblioteca pronta.
// - Adicionar salvamento e carregamento em arquivo .txt ou .json.
// - Gerar relatório final ordenado.
// - Comparar busca linear, busca por árvore e busca por hash table.
// - Medir tempo de execução de algumas operações.

// Respostas às perguntas do trabalho:
// - Onde foi usada a fila? Foi usada para armazenar as ocorrências por ordem de chegada, onde o primeiro dado a entrar é o primeiro a sair, nas funções cadastrarOcorrencia() e atenderOcorrenciaChegada().
// - Onde foi usada a pilha? Foi usada para armazenar o histórico de ações, onde o último dado a entrar é o primeiro a sair, nas funções verHistorico() e desfazerUltimaAcao().
// - Onde foi usada a árvore? Não utilizei nenham algoritmo de árvore.
// - Onde foi usada a heap? Não utilizei nenhum algoritmo de heap.
// - Onde foi usada a hash table? Foi usada para armazenar as ocorrências utilizaindo o nome para gerar o índice, nas funções inserirNaHashTable() e buscaPorNome().
// - Qual algoritmo de ordenação foi implementado? Foi implementado o algoritmo de ordenação selection sort na função ordenarOcorrencias() para ordenar as ocorrências por prioridade, do maior para o menor valor.
// - Qual estrutura foi mais adequada para busca rápida? A hash table foi a estrutura mais adequada para busca rápida, pois permite acessar os dados em tempo constante O(1) na média, utilizando o nome da ocorrência para gerar o índice e localizar rapidamente a ocorrência desejada.
// - Qual estrutura foi mais adequada para atendimento por prioridade? Foi implementado somente a fila para atendimento por ordem de chegada, mas para atender por ordem de prioridade, poderia usar a função de ordenação implementada e atender a de maior prioridade, mas não iria ser muito correto pois se atender uma por ordem de chegada depois, teria que rodar o algoritmo de ordenação novamente para atender a próxima ocorrência de maior prioridade, então o ideal seria implementar uma heap para atender por prioridade.
// - Qual foi a maior dificuldade do grupo? Implementar a hasTable e o algoritmo de ordenação.
