
const API_URL = 'http://localhost:8000/api/jobs';

const listaVagas = document.getElementById('lista-vagas');
const totalVagas = document.getElementById('total-vagas');

const campoBusca = document.getElementById('busca');
const campoLocalizacao = document.getElementById('localizacao');
const campoCategoria = document.getElementById('categoria');
const campoModalidade = document.getElementById('modalidade');
const campoOrdenacao = document.getElementById('ordenacao');
const botaoLimpar = document.getElementById('limpar-filtros');

let todasAsVagas = [];

function normalizar(texto) {
    return String(texto ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function formatarTexto(valor) {
    const textos = {
        presencial: 'Presencial',
        remoto: 'Remoto',
        hibrido: 'Híbrido',
        sem_experiencia: 'Sem experiência',
        junior: 'Júnior',
        pleno: 'Pleno',
        senior: 'Sênior'
    };

    return textos[valor] || valor || 'Não informado';
}

function formatarSalario(minimo, maximo) {
    const formatar = valor =>
        Number(valor).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });

    if (minimo != null && maximo != null) {
        return `${formatar(minimo)} a ${formatar(maximo)}`;
    }

    if (minimo != null) return `A partir de ${formatar(minimo)}`;
    if (maximo != null) return `Até ${formatar(maximo)}`;

    return 'Salário a combinar';
}

function preencherCategorias(vagas) {
    const categorias = [...new Set(
        vagas.map(vaga => vaga.CATEGORY_NAME).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, 'pt-BR'));

    campoCategoria.replaceChildren();

    const opcaoTodas = document.createElement('option');
    opcaoTodas.value = '';
    opcaoTodas.textContent = 'Todas as categorias';
    campoCategoria.appendChild(opcaoTodas);

    categorias.forEach(categoria => {
        const opcao = document.createElement('option');
        opcao.value = categoria;
        opcao.textContent = categoria;
        campoCategoria.appendChild(opcao);
    });
}

function criarEtiqueta(texto) {
    const etiqueta = document.createElement('span');
    etiqueta.className = 'etiqueta';
    etiqueta.textContent = texto;
    return etiqueta;
}

function criarCard(vaga) {
    const card = document.createElement('article');
    card.className = 'vaga-card';

    const titulo = document.createElement('h3');
    titulo.textContent = vaga.TITLE;

    const empresa = document.createElement('p');
    empresa.className = 'empresa';
    empresa.textContent = vaga.COMPANY;

    const etiquetas = document.createElement('div');
    etiquetas.className = 'etiquetas';
    etiquetas.append(
        criarEtiqueta(vaga.CATEGORY_NAME || 'Sem categoria'),
        criarEtiqueta(formatarTexto(vaga.WORK_MODEL)),
        criarEtiqueta(formatarTexto(vaga.EXPERIENCE_LEVEL))
    );

    const descricao = document.createElement('p');
    descricao.className = 'descricao';
    descricao.textContent = vaga.DESCRIPTION;

    const local = document.createElement('p');
    local.className = 'detalhe-vaga';
    local.textContent = `Localização: ${vaga.LOCATION}`;

    const jornada = document.createElement('p');
    jornada.className = 'detalhe-vaga';
    jornada.textContent = `Jornada: ${vaga.WORK_SCHEDULE}`;

    const salario = document.createElement('p');
    salario.className = 'salario';
    salario.textContent = formatarSalario(
        vaga.SALARY_MIN,
        vaga.SALARY_MAX
    );

    
const botaoDetalhes = document.createElement('button');
botaoDetalhes.type = 'button';
botaoDetalhes.className = 'botao botao-detalhes';
botaoDetalhes.textContent = 'Ver detalhes da vaga';
botaoDetalhes.addEventListener('click', () => {
    abrirDetalhesVaga(vaga.ID);
});

card.append(
    titulo,
    empresa,
    etiquetas,
    descricao,
    local,
    jornada,
    salario,
    botaoDetalhes
);

return card;

}

function obterVagasFiltradas() {
    const busca = normalizar(campoBusca.value);
    const localizacao = normalizar(campoLocalizacao.value);
    const categoria = campoCategoria.value;
    const modalidade = campoModalidade.value;

    const vagas = todasAsVagas.filter(vaga => {
        const textoBusca = normalizar(
            `${vaga.TITLE} ${vaga.COMPANY} ${vaga.DESCRIPTION}`
        );

        const textoLocal = normalizar(vaga.LOCATION);

        const correspondeBusca =
            !busca || textoBusca.includes(busca);

        const correspondeLocal =
            !localizacao || textoLocal.includes(localizacao);

        const correspondeCategoria =
            !categoria || vaga.CATEGORY_NAME === categoria;

        const correspondeModalidade =
            !modalidade || vaga.WORK_MODEL === modalidade;

        return correspondeBusca &&
            correspondeLocal &&
            correspondeCategoria &&
            correspondeModalidade;
    });

    switch (campoOrdenacao.value) {
        case 'salario-desc':
            vagas.sort((a, b) =>
                Number(b.SALARY_MAX ?? b.SALARY_MIN ?? 0) -
                Number(a.SALARY_MAX ?? a.SALARY_MIN ?? 0)
            );
            break;

        case 'salario-asc':
            vagas.sort((a, b) =>
                Number(a.SALARY_MIN ?? a.SALARY_MAX ?? Infinity) -
                Number(b.SALARY_MIN ?? b.SALARY_MAX ?? Infinity)
            );
            break;

        case 'titulo':
            vagas.sort((a, b) =>
                String(a.TITLE).localeCompare(String(b.TITLE), 'pt-BR')
            );
            break;

        default:
            vagas.sort((a, b) => Number(b.ID) - Number(a.ID));
    }

    return vagas;
}

function renderizarVagas() {
    const vagas = obterVagasFiltradas();

    totalVagas.textContent =
        `${vagas.length} ${vagas.length === 1
            ? 'vaga encontrada'
            : 'vagas encontradas'}`;

    listaVagas.replaceChildren();

    if (vagas.length === 0) {
        const mensagem = document.createElement('p');
        mensagem.className = 'mensagem';
        mensagem.textContent =
            'Nenhuma vaga encontrada. Experimente alterar ou limpar os filtros.';

        listaVagas.appendChild(mensagem);
        return;
    }

    vagas.forEach(vaga => {
        listaVagas.appendChild(criarCard(vaga));
    });
}

async function carregarVagas() {
    listaVagas.replaceChildren();

    const carregando = document.createElement('p');
    carregando.className = 'mensagem';
    carregando.textContent = 'Carregando oportunidades...';
    listaVagas.appendChild(carregando);

    try {
        const resposta = await fetch(API_URL);

        if (!resposta.ok) {
            throw new Error(`Erro HTTP ${resposta.status}`);
        }

        const dados = await resposta.json();

        if (!Array.isArray(dados)) {
            throw new Error('A API não retornou uma lista de vagas.');
        }

        todasAsVagas = dados.filter(vaga =>
            normalizar(vaga.STATUS) === 'aberta'
        );

        preencherCategorias(todasAsVagas);
        renderizarVagas();
    } catch (erro) {
        console.error('Erro ao carregar vagas:', erro);

        totalVagas.textContent = 'Erro ao carregar';

        const mensagem = document.createElement('p');
        mensagem.className = 'mensagem';
        mensagem.textContent =
            'Não foi possível carregar as vagas. Verifique se o backend está funcionando.';

        listaVagas.replaceChildren(mensagem);
    }
}

[
    campoBusca,
    campoLocalizacao,
    campoCategoria,
    campoModalidade,
    campoOrdenacao
].forEach(campo => {
    campo.addEventListener('input', renderizarVagas);
    campo.addEventListener('change', renderizarVagas);
});

botaoLimpar.addEventListener('click', () => {
    campoBusca.value = '';
    campoLocalizacao.value = '';
    campoCategoria.value = '';
    campoModalidade.value = '';
    campoOrdenacao.value = 'recentes';

    renderizarVagas();
});

carregarVagas();


const modalVaga = document.getElementById('modal-vaga');
const modalTitulo = document.getElementById('modal-titulo');
const modalEmpresa = document.getElementById('modal-empresa');
const modalCorpo = document.getElementById('modal-corpo');

function formatarCampo(valor, alternativa = 'Não informado') {
    if (valor === null || valor === undefined || String(valor).trim() === '') {
        return alternativa;
    }

    return String(valor);
}

function criarItemModal(rotulo, valor) {
    const item = document.createElement('div');
    item.className = 'modal-item';

    const legenda = document.createElement('span');
    legenda.textContent = rotulo;

    const conteudo = document.createElement('strong');
    conteudo.textContent = formatarCampo(valor);

    item.append(legenda, conteudo);
    return item;
}

function criarSecaoModal(titulo, texto) {
    const secao = document.createElement('section');
    secao.className = 'modal-secao';

    const subtitulo = document.createElement('h3');
    subtitulo.textContent = titulo;

    const paragrafo = document.createElement('p');
    paragrafo.className = 'modal-descricao';
    paragrafo.textContent = formatarCampo(texto);

    secao.append(subtitulo, paragrafo);
    return secao;
}

async function abrirDetalhesVaga(id) {
    modalVaga.classList.add('aberto');
    modalVaga.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    modalTitulo.textContent = 'Carregando detalhes...';
    modalEmpresa.textContent = '';
    modalCorpo.replaceChildren();

    const carregando = document.createElement('p');
    carregando.className = 'mensagem';
    carregando.textContent = 'Buscando informações da vaga...';
    modalCorpo.appendChild(carregando);

    try {
        const resposta = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`
        );

        if (!resposta.ok) {
            throw new Error(
                resposta.status === 404
                    ? 'Esta vaga não foi encontrada.'
                    : `Não foi possível carregar a vaga (erro ${resposta.status}).`
            );
        }

        const vaga = await resposta.json();

        modalTitulo.textContent = formatarCampo(vaga.TITLE, 'Detalhes da vaga');
        modalEmpresa.textContent =
            `${formatarCampo(vaga.COMPANY)} · ${formatarCampo(vaga.LOCATION)}`;

        const grade = document.createElement('div');
        grade.className = 'modal-grade';

        grade.append(
            criarItemModal('Categoria', vaga.CATEGORY_NAME),
            criarItemModal('Modalidade', formatarTexto(vaga.WORK_MODEL)),
            criarItemModal('Jornada', vaga.WORK_SCHEDULE),
            criarItemModal('Experiência', formatarTexto(vaga.EXPERIENCE_LEVEL)),
            criarItemModal('Salário', formatarSalario(vaga.SALARY_MIN, vaga.SALARY_MAX)),
            criarItemModal('Status', formatarTexto(vaga.STATUS))
        );

        modalCorpo.replaceChildren(
            grade,
            criarSecaoModal('Descrição da vaga', vaga.DESCRIPTION)
        );
    } catch (erro) {
        console.error('Erro ao carregar detalhes da vaga:', erro);

        modalTitulo.textContent = 'Não foi possível abrir a vaga';
        modalEmpresa.textContent = '';

        const mensagem = document.createElement('p');
        mensagem.className = 'mensagem';
        mensagem.textContent =
            erro.message || 'Verifique a conexão com a API e tente novamente.';

        modalCorpo.replaceChildren(mensagem);
    }
}

function fecharDetalhesVaga() {
    modalVaga.classList.remove('aberto');
    modalVaga.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

document.getElementById('fechar-modal')
    .addEventListener('click', fecharDetalhesVaga);

document.getElementById('modal-fechar-rodape')
    .addEventListener('click', fecharDetalhesVaga);

modalVaga.querySelectorAll('[data-fechar-modal]').forEach(elemento => {
    elemento.addEventListener('click', fecharDetalhesVaga);
});

document.addEventListener('keydown', evento => {
    if (evento.key === 'Escape' && modalVaga.classList.contains('aberto')) {
        fecharDetalhesVaga();
    }
});

