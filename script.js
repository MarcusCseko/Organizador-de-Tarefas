// Classe para gerenciar as tarefas
class GerenciadorTarefas {
    constructor() {
        this.tarefas = this.carregarTarefas();
        this.filtroAtual = 'todas';
        this.inicializarElementos();
        this.inicializarEventListeners();
        this.atualizarUI();
    }

    // Inicializar elementos DOM
    inicializarElementos() {
        this.tarefaInput = document.getElementById('tarefaInput');
        this.adicionarBtn = document.getElementById('adicionarBtn');
        this.listaTarefas = document.getElementById('listaTarefas');
        this.emptyState = document.getElementById('emptyState');
        this.totalTarefas = document.getElementById('totalTarefas');
        this.tarefasConcluidas = document.getElementById('tarefasConcluidas');
        this.tarefasPendentes = document.getElementById('tarefasPendentes');
        this.limparConcluidas = document.getElementById('limparConcluidas');
        this.limparTodas = document.getElementById('limparTodas');
        this.filterBtns = document.querySelectorAll('.filter-btn');
    }

    // Inicializar event listeners
    inicializarEventListeners() {
        // Adicionar tarefa
        this.adicionarBtn.addEventListener('click', () => this.adicionarTarefa());
        this.tarefaInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.adicionarTarefa();
            }
        });

        // Filtros
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.filtroAtual = e.target.dataset.filter;
                this.atualizarFiltros();
                this.atualizarUI();
            });
        });

        // Ações em lote
        this.limparConcluidas.addEventListener('click', () => this.limparTarefasConcluidas());
        this.limparTodas.addEventListener('click', () => this.limparTodasTarefas());
    }

    // Adicionar nova tarefa
    adicionarTarefa() {
        const texto = this.tarefaInput.value.trim();
        
        if (!texto) {
            this.mostrarMensagem('Digite uma tarefa válida!', 'error');
            return;
        }

        const novaTarefa = {
            id: Date.now(),
            texto: texto,
            concluida: false,
            dataCriacao: new Date().toISOString()
        };

        this.tarefas.push(novaTarefa);
        this.salvarTarefas();
        this.tarefaInput.value = '';
        this.atualizarUI();
        this.mostrarMensagem('Tarefa adicionada com sucesso!', 'success');
    }

    // Alternar estado de conclusão
    alternarConclusao(id) {
        this.tarefas = this.tarefas.map(tarefa => 
            tarefa.id === id ? { ...tarefa, concluida: !tarefa.concluida } : tarefa
        );
        this.salvarTarefas();
        this.atualizarUI();
    }

    // Remover tarefa
    removerTarefa(id) {
        this.tarefas = this.tarefas.filter(tarefa => tarefa.id !== id);
        this.salvarTarefas();
        this.atualizarUI();
        this.mostrarMensagem('Tarefa removida!', 'info');
    }

    // Limpar tarefas concluídas
    limparTarefasConcluidas() {
        const tarefasConcluidas = this.tarefas.filter(t => t.concluida).length;
        
        if (tarefasConcluidas === 0) {
            this.mostrarMensagem('Não há tarefas concluídas para limpar!', 'info');
            return;
        }

        if (confirm(`Deseja remover ${tarefasConcluidas} tarefa(s) concluída(s)?`)) {
            this.tarefas = this.tarefas.filter(tarefa => !tarefa.concluida);
            this.salvarTarefas();
            this.atualizarUI();
            this.mostrarMensagem('Tarefas concluídas removidas!', 'success');
        }
    }

    // Limpar todas as tarefas
    limparTodasTarefas() {
        if (this.tarefas.length === 0) {
            this.mostrarMensagem('Não há tarefas para limpar!', 'info');
            return;
        }

        if (confirm('Deseja remover TODAS as tarefas? Esta ação não pode ser desfeita.')) {
            this.tarefas = [];
            this.salvarTarefas();
            this.atualizarUI();
            this.mostrarMensagem('Todas as tarefas foram removidas!', 'success');
        }
    }

    // Atualizar filtros
    atualizarFiltros() {
        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === this.filtroAtual);
        });
    }

    // Obter tarefas filtradas
    obterTarefasFiltradas() {
        switch (this.filtroAtual) {
            case 'concluidas':
                return this.tarefas.filter(t => t.concluida);
            case 'pendentes':
                return this.tarefas.filter(t => !t.concluida);
            default:
                return this.tarefas;
        }
    }

    // Atualizar interface do usuário
    atualizarUI() {
        const tarefasFiltradas = this.obterTarefasFiltradas();
        
        // Atualizar lista
        this.renderizarTarefas(tarefasFiltradas);
        
        // Atualizar estatísticas
        this.atualizarEstatisticas();
        
        // Mostrar/ocultar empty state
        this.emptyState.classList.toggle('hidden', tarefasFiltradas.length > 0);
        this.listaTarefas.classList.toggle('hidden', tarefasFiltradas.length === 0);
    }

    // Renderizar tarefas na lista
    renderizarTarefas(tarefas) {
        this.listaTarefas.innerHTML = '';

        tarefas.forEach(tarefa => {
            const li = document.createElement('li');
            li.className = `tarefa-item ${tarefa.concluida ? 'concluida' : ''}`;
            li.setAttribute('data-id', tarefa.id);

            li.innerHTML = `
                <div class="tarefa-checkbox" data-id="${tarefa.id}"></div>
                <span class="tarefa-texto">${this.escapeHTML(tarefa.texto)}</span>
                <button class="btn-remover" data-id="${tarefa.id}">Remover</button>
            `;

            // Event listeners para os elementos dentro da tarefa
            const checkbox = li.querySelector('.tarefa-checkbox');
            const removerBtn = li.querySelector('.btn-remover');

            checkbox.addEventListener('click', (e) => {
                e.stopPropagation();
                this.alternarConclusao(tarefa.id);
            });

            removerBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.removerTarefa(tarefa.id);
            });

            // Clique na tarefa inteira também marca como concluída
            li.addEventListener('click', (e) => {
                if (e.target !== removerBtn) {
                    this.alternarConclusao(tarefa.id);
                }
            });

            this.listaTarefas.appendChild(li);
        });
    }

    // Atualizar estatísticas
    atualizarEstatisticas() {
        const total = this.tarefas.length;
        const concluidas = this.tarefas.filter(t => t.concluida).length;
        const pendentes = total - concluidas;

        this.totalTarefas.textContent = total;
        this.tarefasConcluidas.textContent = concluidas;
        this.tarefasPendentes.textContent = pendentes;
    }

    // Mostrar mensagem temporária
    mostrarMensagem(mensagem, tipo) {
        // Criar elemento de mensagem
        const mensagemEl = document.createElement('div');
        mensagemEl.className = `mensagem mensagem-${tipo}`;
        mensagemEl.textContent = mensagem;
        mensagemEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: slideInRight 0.3s ease;
        `;

        // Estilos baseados no tipo
        const estilos = {
            success: 'background: #28a745;',
            error: 'background: #dc3545;',
            info: 'background: #17a2b8;'
        };

        mensagemEl.style.cssText += estilos[tipo] || estilos.info;

        document.body.appendChild(mensagemEl);

        // Remover após 3 segundos
        setTimeout(() => {
            mensagemEl.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (mensagemEl.parentNode) {
                    mensagemEl.parentNode.removeChild(mensagemEl);
                }
            }, 300);
        }, 3000);
    }

    // Salvar tarefas no localStorage
    salvarTarefas() {
        localStorage.setItem('tarefas', JSON.stringify(this.tarefas));
    }

    // Carregar tarefas do localStorage
    carregarTarefas() {
        const tarefasSalvas = localStorage.getItem('tarefas');
        return tarefasSalvas ? JSON.parse(tarefasSalvas) : [];
    }

    // Utilitário para evitar XSS
    escapeHTML(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
}

// Adicionar estilos de animação para mensagens
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Inicializar a aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    new GerenciadorTarefas();
});