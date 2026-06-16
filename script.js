/* ============================================ */
/* VARIÁVEIS GLOBAIS - Armazenam o estado do jogo */
/* ============================================ */

// Declara uma variável para armazenar a quantidade total de pontos no jogo
let totalPoints = 0;

// Declara uma variável que armazena quantos pontos cada clique ganha
let pointsPerClick = 1;

// Declara uma variável para contar quantas vezes o botão foi clicado
let clickCount = 0;

// Declara uma variável para armazenar o multiplicador ativo (ex: 2x, 5x, 10x)
let currentMultiplier = 1;

// Declara uma variável que armazena o ID do timeout do multiplicador (para cancelar depois)
let multiplierTimeout = null;

// Declara uma variável que armazena quantos power-ups estão ativos no momento
let activePowerUps = 0;

// Declara uma variável que armazena o ID do timeout do auto-clicker
let autoClickerTimeout = null;

// Declara uma variável que armazena o ID do intervalo do auto-clicker (para cancelar depois)
let autoClickerInterval = null;

/* ============================================ */
/* FUNÇÃO DE INICIALIZAÇÃO - Carrega dados ao abrir página */
/* ============================================ */

function initGame() {
    // Define a função que será executada quando a página carregar
    
    // Tenta carregar dados salvos no localStorage (cookie do navegador)
    const savedData = localStorage.getItem('cookieGameData');
    // localStorage.getItem() busca um item pelo nome 'cookieGameData'
    
    // Verifica se há dados salvos (se não for null/vazio)
    if (savedData) {
        // Se houver dados salvos, entra neste bloco
        
        // Converte a string JSON salva em um objeto JavaScript
        const gameData = JSON.parse(savedData);
        // JSON.parse() transforma uma string JSON em objeto JavaScript
        
        // Atribui os valores salvos às variáveis globais
        totalPoints = gameData.totalPoints || 0;
        // Usa o valor salvo ou 0 se não existir
        
        pointsPerClick = gameData.pointsPerClick || 1;
        // Restaura quantos pontos por clique tinham salvos
        
        clickCount = gameData.clickCount || 0;
        // Restaura o contador de cliques
    }
    
    // Chama a função que atualiza a exibição dos dados na tela
    updateDisplay();
    // updateDisplay() está definida mais abaixo e atualiza todos os números mostrados
}

/* ============================================ */
/* FUNÇÃO DE CLIQUE - Quando o cookie é clicado */
/* ============================================ */

function clickCookie() {
    // Define a função que será executada quando o botão do cookie for clicado
    
    // Incrementa o contador de cliques em 1
    clickCount++;
    // clickCount = clickCount + 1 (adiciona 1 ao valor anterior)
    
    // Calcula quantos pontos serão adicionados (pontos base × multiplicador)
    const pointsGained = pointsPerClick * currentMultiplier;
    // Se pointsPerClick = 1 e currentMultiplier = 2, pointsGained = 2
    
    // Adiciona os pontos ganhos ao total de pontos
    totalPoints += pointsGained;
    // totalPoints = totalPoints + pointsGained (soma os pontos)
    
    // Exibe o feedback visual dos pontos ganhos (aquele +1 flutuante)
    showClickFeedback(pointsGained);
    // Esta função está definida mais abaixo
    
    // Toca uma animação no botão do cookie para dar feedback visual
    animateButton();
    // Esta função está definida mais abaixo
    
    // Salva os dados no localStorage (cookie do navegador) para persistir dados
    saveGame();
    // Esta função está definida mais abaixo
    
    // Atualiza a exibição dos números na tela
    updateDisplay();
    // Esta função está definida mais abaixo
}

/* ============================================ */
/* FUNÇÃO DE FEEDBACK - Mostra pontos flutuantes */
/* ============================================ */

function showClickFeedback(points) {
    // Define a função que mostra o feedback visual dos pontos ao clicar
    
    // Seleciona o elemento HTML com id "clickFeedback" (aquele <p> que mostra +1)
    const feedback = document.getElementById('clickFeedback');
    // document.getElementById() busca um elemento pelo seu id
    
    // Altera o texto do elemento para mostrar quantos pontos foram ganhos
    feedback.textContent = '+' + points;
    // textContent muda o texto visível do elemento (sem HTML)
    
    // Reseta a animação removendo e adicionando a classe CSS
    feedback.style.animation = 'none';
    // Remove a animação (deixa em estado parado)
    
    // Usa setTimeout para dar tempo de reprocessar o CSS
    setTimeout(() => {
        // Define uma função que será executada após um pequeno delay
        feedback.style.animation = '';
        // Restaura a animação CSS original (a animação floatUp recomeça)
    }, 10);
    // setTimeout(função, 10ms) executa a função após 10 milissegundos
}

/* ============================================ */
/* FUNÇÃO DE ANIMAÇÃO - Anima o botão do cookie */
/* ============================================ */

function animateButton() {
    // Define a função que anima o botão para dar feedback ao clique
    
    // Seleciona o botão do cookie
    const button = document.getElementById('cookieButton');
    // document.getElementById() busca o elemento com id "cookieButton"
    
    // Remove a classe 'click-animation' (se ela tiver efeito CSS)
    button.classList.remove('click-animation');
    // classList.remove() remove uma classe CSS do elemento
    
    // Força o navegador a reprocessar o CSS (necessário para reiniciar animação)
    void button.offsetWidth;
    // Acessar offsetWidth força o navegador a recalcular estilos (é um "hack" mas funciona)
    
    // Adiciona a classe 'click-animation' de novo (reinicia a animação)
    button.classList.add('click-animation');
    // classList.add() adiciona uma classe CSS ao elemento
}

/* ============================================ */
/* FUNÇÃO DE ATUALIZAÇÃO - Atualiza números na tela */
/* ============================================ */

function updateDisplay() {
    // Define a função que atualiza todos os números mostrados na página
    
    // Seleciona o elemento que mostra a pontuação total
    const totalPointsElement = document.getElementById('totalPoints');
    // Busca o elemento com id "totalPoints"
    
    // Atualiza o texto do elemento com o valor atual de totalPoints
    totalPointsElement.textContent = totalPoints.toLocaleString('pt-BR');
    // toLocaleString('pt-BR') formata o número com separadores (ex: 1.000)
    
    // Seleciona o elemento que mostra pontos por clique
    const pointsPerClickElement = document.getElementById('pointsPerClick');
    // Busca o elemento com id "pointsPerClick"
    
    // Atualiza para mostrar o multiplicador ativo
    pointsPerClickElement.textContent = (pointsPerClick * currentMultiplier).toLocaleString('pt-BR');
    // Multiplica pontos base pelo multiplicador atual e formata
    
    // Seleciona o elemento que mostra o contador de cliques
    const clickCountElement = document.getElementById('clickCount');
    // Busca o elemento com id "clickCount"
    
    // Atualiza para mostrar quantas vezes foi clicado
    clickCountElement.textContent = clickCount.toLocaleString('pt-BR');
    // Formata o número com separadores
    
    // Seleciona o elemento que mostra power-ups ativos
    const activePowerUpsElement = document.getElementById('activePowerUps');
    // Busca o elemento com id "activePowerUps"
    
    // Atualiza para mostrar quantos power-ups estão ligados
    activePowerUpsElement.textContent = activePowerUps;
    // Mostra o número sem formatação (é um número pequeno)
    
    // Muda a cor do texto de pontos por clique se estiver com multiplicador
    if (currentMultiplier > 1) {
        // Verifica se o multiplicador está ativo (maior que 1)
        pointsPerClickElement.style.color = '#ff00ff';
        // Muda cor para magenta para indicar efeito ativo
    } else {
        // Se não está ativo...
        pointsPerClickElement.style.color = '#00ff99';
        // Volta a cor verde padrão
    }
}

/* ============================================ */
/* FUNÇÃO DE POWER-UP - Ativa multiplicadores */
/* ============================================ */

function activatePowerUp(multiplier, name, duration) {
    // Define a função que ativa um power-up com multiplicador
    
    // Parâmetros:
    // multiplier: número que multiplica os pontos (2, 5, 10)
    // name: nome do power-up (string como "Multiplicador 2x")
    // duration: tempo que o power-up fica ativo em milissegundos
    
    // Verifica se já existe um multiplicador ativo
    if (currentMultiplier > 1) {
        // Se sim, entra neste bloco
        
        // Limpa o timeout anterior (cancela a desativação automática)
        clearTimeout(multiplierTimeout);
        // clearTimeout() cancela uma ação agendada com setTimeout
    }
    
    // Define o novo multiplicador
    currentMultiplier = multiplier;
    // currentMultiplier recebe o valor do multiplicador (2, 5 ou 10)
    
    // Incrementa o contador de power-ups ativos
    activePowerUps++;
    // activePowerUps = activePowerUps + 1
    
    // Exibe uma mensagem no console do navegador (para debug/educação)
    console.log(`⚡ ${name} ativado! Multiplicador: ${multiplier}x | Duração: ${duration}ms`);
    // console.log() imprime mensagem no console (F12 para ver)
    
    // Agenda a desativação automática do power-up após o tempo especificado
    multiplierTimeout = setTimeout(() => {
        // setTimeout(função, tempo) executa a função após um tempo em milissegundos
        
        // Reseta o multiplicador para 1 (volta ao normal)
        currentMultiplier = 1;
        // currentMultiplier volta para não multiplicar
        
        // Decrementa o contador de power-ups ativos
        activePowerUps--;
        // activePowerUps = activePowerUps - 1
        
        // Exibe mensagem no console indicando fim do power-up
        console.log(`✓ ${name} expirou! Voltando ao normal...`);
        // Mensagem educativa para o usuário saber o que está acontecendo
        
        // Atualiza a exibição dos dados na tela
        updateDisplay();
        // Atualiza números e cores para refletir o fim do power-up
        
    }, duration);
    // O power-up dura o tempo especificado em 'duration'
    
    // Atualiza a exibição imediatamente
    updateDisplay();
    // Atualiza cores e números para mostrar o multiplicador ativo
    
    // Salva o estado do jogo
    saveGame();
    // Salva os dados no localStorage para persistência
}

/* ============================================ */
/* FUNÇÃO AUTO-CLICKER - Clica automaticamente */
/* ============================================ */

function activateAutoClicker(pointsPerTick, duration) {
    // Define a função que ativa o clique automático
    
    // Parâmetros:
    // pointsPerTick: pontos ganhos a cada clique automático
    // duration: tempo total que o auto-clicker fica ativo
    
    // Incrementa o contador de power-ups ativos
    activePowerUps++;
    // Conta este power-up como ativo
    
    // Exibe mensagem no console
    console.log(`🤖 Auto Clicker ativado! ${pointsPerTick} pontos a cada 100ms | Duração: ${duration}ms`);
    // Mensagem para debug e educação do usuário
    
    // Inicia um intervalo que executa cliques automáticos a cada 100 milissegundos
    autoClickerInterval = setInterval(() => {
        // setInterval(função, tempo) executa a função repetidamente a cada 'tempo' ms
        
        // Incrementa contador de cliques
        clickCount++;
        // Registra que um clique automático aconteceu
        
        // Adiciona pontos (com multiplicador se estiver ativo)
        totalPoints += pointsPerTick * currentMultiplier;
        // Ganha pontos do auto-clicker multiplicados se houver multiplicador ativo
        
        // Atualiza a exibição
        updateDisplay();
        // Mostra os números atualizados
        
    }, 100);
    // Auto-clicker clica a cada 100 milissegundos (10 cliques por segundo)
    
    // Agenda a desativação automática do auto-clicker após o tempo especificado
    autoClickerTimeout = setTimeout(() => {
        // setTimeout executa a função após 'duration' milissegundos
        
        // Para o intervalo automático (para de clicar)
        clearInterval(autoClickerInterval);
        // clearInterval() cancela um setInterval que estava em execução
        
        // Decrementa o contador de power-ups ativos
        activePowerUps--;
        // Remove este power-up da contagem
        
        // Exibe mensagem no console
        console.log(`✓ Auto Clicker expirou!`);
        // Indica que o poder terminou
        
        // Atualiza a exibição
        updateDisplay();
        // Mostra números atualizados
        
        // Salva o estado final do jogo
        saveGame();
        // Salva os dados no localStorage
        
    }, duration);
    // O auto-clicker dura 'duration' milissegundos
    
    // Atualiza a exibição imediatamente
    updateDisplay();
    // Mostra que um power-up está ativo
    
    // Salva o estado do jogo
    saveGame();
    // Salva os dados no localStorage
}

/* ============================================ */
/* FUNÇÃO DE SALVAMENTO - Salva no localStorage */
/* ============================================ */

function saveGame() {
    // Define a função que salva o estado do jogo em um cookie (localStorage)
    
    // Cria um objeto com os dados que queremos salvar
    const gameData = {
        // Inicia um objeto chamado gameData
        
        totalPoints: totalPoints,
        // Salva a pontuação total
        
        pointsPerClick: pointsPerClick,
        // Salva os pontos base por clique
        
        clickCount: clickCount
        // Salva o contador de cliques
    };
    // Fim do objeto (fechamento das chaves)
    
    // Converte o objeto JavaScript em uma string JSON
    const jsonData = JSON.stringify(gameData);
    // JSON.stringify() transforma objeto JavaScript em string JSON
    
    // Salva a string JSON no localStorage com a chave 'cookieGameData'
    localStorage.setItem('cookieGameData', jsonData);
    // localStorage.setItem(chave, valor) armazena dados no navegador
    
    // Exibe mensagem no console (apenas para desenvolvimento)
    console.log('💾 Jogo salvo com sucesso!', gameData);
    // Informa que o arquivo foi salvo
}

/* ============================================ */
/* FUNÇÃO DE RESET - Limpa os dados */
/* ============================================ */

function resetGame() {
    // Define a função que reseta o jogo e apaga o cookie
    
    // Pede confirmação ao usuário antes de deletar os dados
    const confirmed = confirm('⚠️ Tem certeza que quer deletar todos os dados e limpar o cookie? Esta ação não pode ser desfeita!');
    // confirm() mostra uma caixa de diálogo com sim/não
    
    // Verifica se o usuário clicou em "OK" (confirm retorna true) ou "Cancelar" (false)
    if (confirmed) {
        // Se confirmou (clicou em OK)...
        
        // Reseta todas as variáveis para o estado inicial
        totalPoints = 0;
        // Pontuação volta para zero
        
        pointsPerClick = 1;
        // Pontos por clique volta para 1
        
        clickCount = 0;
        // Contador de cliques volta para zero
        
        currentMultiplier = 1;
        // Multiplicador volta para normal (1x)
        
        activePowerUps = 0;
        // Power-ups ativos volta para zero
        
        // Limpa todos os timeouts e intervalos ativo
        clearTimeout(multiplierTimeout);
        // Cancela o timeout do multiplicador se estava agendado
        
        clearTimeout(autoClickerTimeout);
        // Cancela o timeout do auto-clicker se estava agendado
        
        clearInterval(autoClickerInterval);
        // Cancela o intervalo do auto-clicker se estava em execução
        
        // Deleta o cookie (dados salvos no localStorage)
        localStorage.removeItem('cookieGameData');
        // localStorage.removeItem(chave) remove um item do armazenamento
        
        // Exibe mensagem no console
        console.log('🗑️ Todos os dados foram deletados! Cookie removido!');
        // Informa que tudo foi apagado
        
        // Atualiza a exibição para mostrar zeros
        updateDisplay();
        // Mostra o estado resetado na tela
        
        // Exibe um alerta confirmando a ação
        alert('✅ Cookie deletado! Dados foram resetados. Recarregue a página se necessário.');
        // Informa ao usuário que a ação foi concluída
    }
    // Fim do if (se não confirmou, nada acontece)
}

/* ============================================ */
/* EVENT LISTENER - Executa initGame ao carregar */
/* ============================================ */

// Espera o HTML carregar completamente antes de executar o código
document.addEventListener('DOMContentLoaded', () => {
    // addEventListener() registra um ouvinte de evento (listener)
    // 'DOMContentLoaded' é disparado quando o HTML está completamente carregado
    // A função seta (=>) é executada quando o evento acontece
    
    // Chama a função de inicialização
    initGame();
    // Carrega os dados salvos e atualiza a tela
    
    // Exibe mensagens educativas no console
    console.log('%c🍪 Bem-vindo ao Cookie Clicker Educativo!', 'color: #00ff99; font-size: 16px; font-weight: bold;');
    // %c permite usar CSS no console para estilizar texto
    
    console.log('%cTodos os seus dados são salvos em "localStorage" (um tipo de cookie do navegador)', 'color: #00ffff; font-size: 12px;');
    // Mostra como funciona o localStorage
    
    console.log('%cTente: F12 → Application/Storage → Local Storage → Este site', 'color: #ffff00; font-size: 12px;');
    // Instruções para o usuário ver o cookie no navegador
    
    console.log('%cVocê pode copiar e colar a chave "cookieGameData" em outro navegador para transferir sua pontuação!', 'color: #00ff99; font-size: 12px;');
    // Mostra um caso de uso real de cookies
});
// Fim do addEventListener

/* ============================================ */
/* NOTAS EDUCATIVAS - Comentários finais */
/* ============================================ */

/*
RESUMO DO QUE APRENDEMOS:

1. COOKIES E LOCALSTORAGE:
   - localStorage é um tipo de cookie que armazena dados no navegador
   - Os dados persistem mesmo depois de fechar e reabrir a página
   - Cada site tem seu próprio localStorage isolado (segurança)
   - Limite: até 5-10MB de dados por site (varia por navegador)

2. JSON (JavaScript Object Notation):
   - JSON.stringify() converte objeto JS em string (para salvar)
   - JSON.parse() converte string em objeto JS (para usar)
   - É o padrão para armazenar dados em formato texto

3. EVENT LISTENERS:
   - addEventListener() registra ouvintes de eventos do usuário
   - DOMContentLoaded espera o HTML carregar antes de executar JS
   - onclick="" é uma forma mais simples (usada nos botões)

4. FUNÇÕES E PARÂMETROS:
   - function nome(parâmetro1, parâmetro2) define uma função
   - Os parâmetros são valores que a função recebe
   - return (não usado aqui) retorna um valor

5. ARRAYS E OBJETOS:
   - {} cria um objeto (tem propriedades: key: value)
   - [] cria um array (tem índices: 0, 1, 2, 3...)
   - object.propriedade ou object['propriedade'] acessa valores

6. MANIPULAÇÃO DO DOM:
   - document.getElementById() busca elemento por ID
   - element.textContent muda o texto
   - element.style.cor muda estilos CSS
   - element.classList.add/remove() adiciona/remove classes CSS

7. TIMING E DELAYS:
   - setTimeout(função, tempo) executa ONCE após um delay
   - setInterval(função, tempo) executa repetidamente a cada intervalo
   - clearTimeout() e clearInterval() cancelam ações agendadas

8. VARIÁVEIS GLOBAIS:
   - Declaradas fora de funções (escopo global)
   - Podem ser acessadas e modificadas por qualquer função
   - Cuidado: podem causar bugs difíceis de encontrar

SEGURANÇA:
   - NUNCA guarde senhas ou dados sensíveis em localStorage
   - localStorage pode ser acessado por JavaScript malicioso
   - Sempre proteja dados sensíveis no servidor (backend)
   - Para logins use autenticação segura (tokens JWT, OAuth, etc)

PARA EXPLORAR MAIS:
   - Abra F12 no navegador e vá em "Console"
   - Você verá todas as mensagens console.log()
   - Vai em "Application" → "Local Storage" para ver o cookie
   - Tente copiar e colar o JSON do localStorage em outro lugar!
*/
