let agendamentos = JSON.parse(localStorage.getItem('agendamentos')) || [];

const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('.nav-link');

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetPage = link.getAttribute('data-page');
        
        navLinks.forEach(nav => nav.classList.remove('active'));
        link.classList.add('active');
        
        pages.forEach(page => page.classList.remove('active'));
        document.getElementById(targetPage).classList.add('active');
        
        if (targetPage === 'dashboard') {
            atualizarDashboard();
        } else if (targetPage === 'agendamentos') {
            carregarAgendamentos();
        } else if (targetPage === 'faturamento') {
            atualizarFaturamento();
        }
    });
});

document.getElementById('form-agendamento').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const nomeCliente = document.getElementById('nome-cliente').value;
    const enderecoCliente = document.getElementById('endereco-cliente').value;
    const tipoServico = document.getElementById('tipo-servico').value;
    const dataAgendamento = document.getElementById('data-agendamento').value;
    const horaAgendamento = document.getElementById('hora-agendamento').value;
    const precoServico = parseFloat(document.getElementById('preco-servico').value) || 0;
    
    const novoAgendamento = {
        id: Date.now(),
        nomeCliente,
        enderecoCliente,
        tipoServico,
        dataAgendamento,
        horaAgendamento,
        precoServico,
        status: 'pendente',
        statusPagamento: 'pendente',
        formaPagamento: '',
        dataCriacao: new Date().toISOString()
    };
    
    agendamentos.push(novoAgendamento);
    salvarDados();
    
    document.getElementById('form-agendamento').reset();
    
    alert('Agendamento salvo com sucesso!');
    
    navLinks.forEach(nav => nav.classList.remove('active'));
    document.querySelector('[data-page="agendamentos"]').classList.add('active');
    
    pages.forEach(page => page.classList.remove('active'));
    document.getElementById('agendamentos').classList.add('active');
    
    carregarAgendamentos();
});

function carregarAgendamentos() {
    const lista = document.getElementById('lista-agendamentos');
    lista.innerHTML = '';
    
    const agendamentosOrdenados = [...agendamentos].sort((a, b) => {
        return new Date(b.dataAgendamento + 'T' + b.horaAgendamento) - 
               new Date(a.dataAgendamento + 'T' + a.horaAgendamento);
    });
    
    agendamentosOrdenados.forEach(agendamento => {
        const tr = document.createElement('tr');
        
        const dataFormatada = new Date(agendamento.dataAgendamento).toLocaleDateString('pt-BR');
        
        let statusClass = '';
        let statusText = '';
        switch(agendamento.status) {
            case 'pendente':
                statusClass = 'status-pendente';
                statusText = 'Pendente';
                break;
            case 'andamento':
                statusClass = 'status-andamento';
                statusText = 'Em Andamento';
                break;
            case 'concluido':
                statusClass = 'status-concluido';
                statusText = 'Concluído';
                break;
        }
        
        let pagamentoClass = '';
        let pagamentoText = '';
        switch(agendamento.statusPagamento) {
            case 'pendente':
                pagamentoClass = 'status-pendente-pagamento';
                pagamentoText = 'Pendente';
                break;
            case 'pago':
                pagamentoClass = 'status-pago';
                pagamentoText = 'Pago';
                break;
        }
        
        tr.innerHTML = `
            <td>${agendamento.nomeCliente}</td>
            <td>${dataFormatada} ${agendamento.horaAgendamento}</td>
            <td>${agendamento.tipoServico || 'Não especificado'}</td>
            <td><span class="${statusClass}">${statusText}</span></td>
            <td><span class="${pagamentoClass}">${pagamentoText}</span></td>
            <td class="action-buttons">
                <button onclick="editarAgendamento(${agendamento.id})">Editar</button>
                <button onclick="atualizarStatus(${agendamento.id})" class="btn-success">Status</button>
                <button onclick="registrarPagamento(${agendamento.id})">Pagamento</button>
                <button onclick="excluirAgendamento(${agendamento.id})" class="btn-danger">Excluir</button>
            </td>
        `;
        
        lista.appendChild(tr);
    });
}

function atualizarDashboard() {
    const hoje = new Date().toISOString().split('T')[0];
    
    document.getElementById('total-agendamentos').textContent = agendamentos.length;
    
    const agendamentosHoje = agendamentos.filter(a => a.dataAgendamento === hoje);
    document.getElementById('agendamentos-hoje').textContent = agendamentosHoje.length;
    
    const mesAtual = new Date().getMonth();
    const anoAtual = new Date().getFullYear();
    
    const faturamentoMensal = agendamentos
        .filter(a => {
            const data = new Date(a.dataAgendamento);
            return data.getMonth() === mesAtual && 
                   data.getFullYear() === anoAtual && 
                   a.statusPagamento === 'pago';
        })
        .reduce((total, a) => total + a.precoServico, 0);
        
    document.getElementById('faturamento-mensal').textContent = 
        `R$ ${faturamentoMensal.toFixed(2)}`;
    
    const servicosConcluidos = agendamentos.filter(a => a.status === 'concluido').length;
    document.getElementById('servicos-concluidos').textContent = servicosConcluidos;
    
    const listaHoje = document.getElementById('agendamentos-hoje-list');
    listaHoje.innerHTML = '';
    
    if (agendamentosHoje.length === 0) {
        listaHoje.innerHTML = '<p>Nenhum agendamento para hoje.</p>';
    } else {
        agendamentosHoje.forEach(agendamento => {
            const card = document.createElement('div');
            card.className = 'card';
            
            let statusClass = '';
            let statusText = '';
            switch(agendamento.status) {
                case 'pendente':
                    statusClass = 'status-pendente';
                    statusText = 'Pendente';
                    break;
                case 'andamento':
                    statusClass = 'status-andamento';
                    statusText = 'Em Andamento';
                    break;
                case 'concluido':
                    statusClass = 'status-concluido';
                    statusText = 'Concluído';
                    break;
            }
            
            card.innerHTML = `
                <div class="card-header">
                    <div class="card-title">${agendamento.nomeCliente}</div>
                    <span class="${statusClass}">${statusText}</span>
                </div>
                <div class="card-content">
                    <p><strong>Endereço:</strong> ${agendamento.enderecoCliente}</p>
                    <p><strong>Serviço:</strong> ${agendamento.tipoServico || 'Não especificado'}</p>
                    <p><strong>Horário:</strong> ${agendamento.horaAgendamento}</p>
                    <p><strong>Preço:</strong> R$ ${agendamento.precoServico.toFixed(2)}</p>
                </div>
            `;
            
            listaHoje.appendChild(card);
        });
    }
}

function atualizarFaturamento() {
    const totalFaturado = agendamentos
        .filter(a => a.statusPagamento === 'pago')
        .reduce((total, a) => total + a.precoServico, 0);
        
    const servicosRealizados = agendamentos.filter(a => a.status === 'concluido').length;
    
    const pagamentosPendentes = agendamentos
        .filter(a => a.statusPagamento === 'pendente' && a.status === 'concluido')
        .reduce((total, a) => total + a.precoServico, 0);
    
    document.getElementById('total-faturado').textContent = `R$ ${totalFaturado.toFixed(2)}`;
    document.getElementById('servicos-realizados').textContent = servicosRealizados;
    document.getElementById('pagamentos-pendentes').textContent = `R$ ${pagamentosPendentes.toFixed(2)}`;
    
    const detalheFaturamento = document.getElementById('detalhe-faturamento');
    detalheFaturamento.innerHTML = '';
    
    const agrupamento = {};
    
    agendamentos.forEach(a => {
        if (a.statusPagamento === 'pago') {
            const data = new Date(a.dataAgendamento);
            const chave = `${data.getMonth() + 1}/${data.getFullYear()}`;
            
            if (!agrupamento[chave]) {
                agrupamento[chave] = {
                    servicos: 0,
                    total: 0
                };
            }
            
            agrupamento[chave].servicos++;
            agrupamento[chave].total += a.precoServico;
        }
    });
    
    const meses = Object.keys(agrupamento).sort((a, b) => {
        const [mesA, anoA] = a.split('/').map(Number);
        const [mesB, anoB] = b.split('/').map(Number);
        
        if (anoA !== anoB) return anoB - anoA;
        return mesB - mesA;
    });
    
    meses.forEach(mes => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${mes}</td>
            <td>${agrupamento[mes].servicos}</td>
            <td>R$ ${agrupamento[mes].total.toFixed(2)}</td>
        `;
        detalheFaturamento.appendChild(tr);
    });
    
    if (meses.length === 0) {
        detalheFaturamento.innerHTML = '<tr><td colspan="3">Nenhum faturamento registrado.</td></tr>';
    }
}

function atualizarStatus(id) {
    const agendamento = agendamentos.find(a => a.id === id);
    if (!agendamento) return;
    
    const novoStatus = prompt(
        `Status atual: ${agendamento.status}\n\nNovo status:\n1 - Pendente\n2 - Em Andamento\n3 - Concluído\n\nDigite o número correspondente:`
    );
    
    let status;
    switch(novoStatus) {
        case '1':
            status = 'pendente';
            break;
        case '2':
            status = 'andamento';
            break;
        case '3':
            status = 'concluido';
            break;
        default:
            alert('Opção inválida!');
            return;
    }
    
    agendamento.status = status;
    salvarDados();
    carregarAgendamentos();
    alert('Status atualizado com sucesso!');
}

function registrarPagamento(id) {
    const agendamento = agendamentos.find(a => a.id === id);
    if (!agendamento) return;
    
    if (agendamento.precoServico <= 0) {
        alert('Este agendamento não tem preço definido. Por favor, adicione um preço primeiro.');
        return;
    }
    
    const formaPagamento = prompt(
        `Forma de pagamento:\n1 - Dinheiro\n2 - PIX\n3 - Cartão\n\nDigite o número correspondente:`
    );
    
    let forma;
    switch(formaPagamento) {
        case '1':
            forma = 'Dinheiro';
            break;
        case '2':
            forma = 'PIX';
            break;
        case '3':
            forma = 'Cartão';
            break;
        default:
            alert('Opção inválida!');
            return;
    }
    
    agendamento.formaPagamento = forma;
    agendamento.statusPagamento = 'pago';
    salvarDados();
    carregarAgendamentos();
    alert('Pagamento registrado com sucesso!');
}

function excluirAgendamento(id) {
    if (confirm('Tem certeza que deseja excluir este agendamento?')) {
        agendamentos = agendamentos.filter(a => a.id !== id);
        salvarDados();
        carregarAgendamentos();
        alert('Agendamento excluído com sucesso!');
    }
}

function editarAgendamento(id) {
    const agendamento = agendamentos.find(a => a.id === id);
    if (!agendamento) return;
    
    document.getElementById('nome-cliente').value = agendamento.nomeCliente;
    document.getElementById('endereco-cliente').value = agendamento.enderecoCliente;
    document.getElementById('tipo-servico').value = agendamento.tipoServico;
    document.getElementById('data-agendamento').value = agendamento.dataAgendamento;
    document.getElementById('hora-agendamento').value = agendamento.horaAgendamento;
    document.getElementById('preco-servico').value = agendamento.precoServico;
    
    agendamentos = agendamentos.filter(a => a.id !== id);
    
    navLinks.forEach(nav => nav.classList.remove('active'));
    document.querySelector('[data-page="novo-agendamento"]').classList.add('active');
    
    pages.forEach(page => page.classList.remove('active'));
    document.getElementById('novo-agendamento').classList.add('active');
}

function salvarDados() {
    localStorage.setItem('agendamentos', JSON.stringify(agendamentos));
}

document.addEventListener('DOMContentLoaded', () => {
    const hoje = new Date().toISOString().split('T')[0];
    document.getElementById('data-agendamento').min = hoje;
    
    carregarAgendamentos();
    atualizarDashboard();
});