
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

const CATEGORIAS_URL = 'http://localhost:8000/api/categories';

const modalCadastro = document.getElementById('modal-cadastro');
const botaoAbrirCadastro = document.getElementById('abrir-cadastro');
const botaoFecharCadastro = document.getElementById('fechar-cadastro');
const botaoCancelarCadastro = document.getElementById('fechar-cadastro');
const formularioCadastro = document.getElementById('form-cadastro');
const selectCategoriaCadastro = document.getElementById('cadastro-categoria');
const mensagemCadastro = document.getElementById('cadastro-mensagem');
const botaoSalvarCadastro = document.getElementById('salvar-cadastro');
const campoStatusCadastro = document.getElementById('cadastro-status');
const botaoEditarVaga = document.getElementById('editar-vaga');
const botaoExcluirVaga = document.getElementById('excluir-vaga');

let vagaEmEdicaoId = null;
let statusAtualEdicao = 'aberta';
let vagaAtualDetalhes = null;

async function carregarCategoriasCadastro() {
    try {
        const resposta = await fetch(CATEGORIAS_URL);

        if (!resposta.ok) {
            throw new Error('Erro ao carregar categorias.');
        }

        const dados = await resposta.json();

        const categorias = Array.isArray(dados) ? dados : dados.value;

        selectCategoriaCadastro.innerHTML = '<option value="">Selecione uma categoria</option>';

        categorias.forEach(categoria => {
            const opcao = document.createElement('option');

            opcao.value = categoria.ID;
            opcao.textContent = categoria.NAME;

            selectCategoriaCadastro.appendChild(opcao);
        });

    } catch (erro) {
        selectCategoriaCadastro.innerHTML = '<option value="">Erro ao carregar categorias</option>';
        console.error(erro);
    }
}


function abrirCadastroVaga() {
    vagaEmEdicaoId = null;
    statusAtualEdicao = 'aberta';

    document.getElementById('cadastro-titulo').textContent = 'Cadastrar vaga';
    document.querySelector('#modal-cadastro .sobretitulo').textContent = 'NOVA OPORTUNIDADE';
    botaoSalvarCadastro.textContent = 'Cadastrar oportunidade';

    formularioCadastro.reset();
    campoStatusCadastro.value = 'aberta';

    modalCadastro.classList.add('aberto');
    modalCadastro.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    mensagemCadastro.textContent = '';
    mensagemCadastro.className = '';

    carregarCategoriasCadastro();
}


async function editarVaga(vaga) {
    vagaEmEdicaoId = vaga.ID;
    statusAtualEdicao = vaga.STATUS;

    fecharDetalhesVaga();

    formularioCadastro.reset();

    document.getElementById('cadastro-titulo').textContent = 'Editar vaga';
    document.querySelector('#modal-cadastro .sobretitulo').textContent = 'EDITAR OPORTUNIDADE';
    botaoSalvarCadastro.textContent = 'Salvar alterações';

    document.getElementById('cadastro-titulo-vaga').value = vaga.TITLE;
    document.getElementById('cadastro-empresa').value = vaga.COMPANY;
    document.getElementById('cadastro-localizacao').value = vaga.LOCATION;
    document.getElementById('cadastro-modalidade').value = vaga.WORK_MODEL;
    document.getElementById('cadastro-jornada').value = vaga.WORK_SCHEDULE;
    document.getElementById('cadastro-experiencia').value = vaga.EXPERIENCE_LEVEL;
    document.getElementById('cadastro-salario-min').value = vaga.SALARY_MIN ?? '';
    document.getElementById('cadastro-salario-max').value = vaga.SALARY_MAX ?? '';
    document.getElementById('cadastro-descricao').value = vaga.DESCRIPTION;
    campoStatusCadastro.value = vaga.STATUS;

    mensagemCadastro.textContent = '';
    mensagemCadastro.className = '';

    modalCadastro.classList.add('aberto');
    modalCadastro.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    await carregarCategoriasCadastro();
    selectCategoriaCadastro.value = vaga.CATEGORY_ID;
}



function fecharCadastroVaga() {
    modalCadastro.classList.remove('aberto');
    modalCadastro.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

botaoAbrirCadastro.addEventListener('click', abrirCadastroVaga);

botaoFecharCadastro.addEventListener('click', fecharCadastroVaga);

botaoCancelarCadastro.addEventListener('click', fecharCadastroVaga);

modalCadastro.querySelectorAll('[data-fechar-cadastro]').forEach(elemento => {
    elemento.addEventListener('click', fecharCadastroVaga);
});



formularioCadastro.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const salarioMin = document.getElementById('cadastro-salario-min').value;
    const salarioMax = document.getElementById('cadastro-salario-max').value;

    if (
        salarioMin !== '' &&
        salarioMax !== '' &&
        Number(salarioMin) > Number(salarioMax)
    ) {
        mensagemCadastro.textContent = 'O salário mínimo não pode ser maior que o máximo.';
        mensagemCadastro.className = 'mensagem-erro';
        return;
    }

    const vaga = {
        category_id: Number(selectCategoriaCadastro.value),
        title: document.getElementById('cadastro-titulo-vaga').value.trim(),
        company: document.getElementById('cadastro-empresa').value.trim(),
        description: document.getElementById('cadastro-descricao').value.trim(),
        location: document.getElementById('cadastro-localizacao').value.trim(),
        work_model: document.getElementById('cadastro-modalidade').value,
        work_schedule: document.getElementById('cadastro-jornada').value.trim(),
        salary_min: salarioMin === '' ? null : Number(salarioMin),
        salary_max: salarioMax === '' ? null : Number(salarioMax),
        experience_level: document.getElementById('cadastro-experiencia').value,
        status: campoStatusCadastro.value
    };

    const editando = vagaEmEdicaoId !== null;

    try {
        botaoSalvarCadastro.disabled = true;
        botaoSalvarCadastro.textContent = editando ? 'Salvando alterações...' : 'Cadastrando...';
        mensagemCadastro.textContent = editando ? 'Atualizando oportunidade...' : 'Enviando oportunidade...';
        mensagemCadastro.className = '';

        const resposta = await fetch(
            editando ? `${API_URL}/${vagaEmEdicaoId}` : API_URL,
            {
                method: editando ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(vaga)
            }
        );

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.MESSAGE || resultado.message || 'Não foi possível salvar a vaga.');
        }

        mensagemCadastro.textContent = editando
            ? 'Vaga atualizada com sucesso!'
            : 'Vaga cadastrada com sucesso!';
        mensagemCadastro.className = 'mensagem-sucesso';

        formularioCadastro.reset();
        vagaEmEdicaoId = null;
        statusAtualEdicao = 'aberta';

        await carregarVagas();

        setTimeout(() => {
            fecharCadastroVaga();
        }, 1000);

    } catch (erro) {
        mensagemCadastro.textContent = erro.message;
        mensagemCadastro.className = 'mensagem-erro';

    } finally {
        botaoSalvarCadastro.disabled = false;
        botaoSalvarCadastro.textContent = 'Cadastrar oportunidade';
    }
});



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

        vagaAtualDetalhes = vaga;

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

botaoEditarVaga.addEventListener('click', () => {
    if (vagaAtualDetalhes) {
        editarVaga(vagaAtualDetalhes);
    }
});

botaoExcluirVaga.addEventListener('click', async () => {
    if (!vagaAtualDetalhes) {
        return;
    }

    const confirmar = confirm(
        `Tem certeza que deseja excluir a vaga "${vagaAtualDetalhes.TITLE}"?`
    );

    if (!confirmar) {
        return;
    }

    try {
        const resposta = await fetch(
            `${API_URL}/${vagaAtualDetalhes.ID}`,
            {
                method: 'DELETE'
            }
        );

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.MESSAGE || 'Não foi possível excluir a vaga.');
        }

        fecharDetalhesVaga();
        vagaAtualDetalhes = null;

        await carregarVagas();

        alert('Vaga excluída com sucesso!');

    } catch (erro) {
        alert(erro.message);
    }
});

document.addEventListener('keydown', evento => {
    if (evento.key === 'Escape' && modalVaga.classList.contains('aberto')) {
        fecharDetalhesVaga();
    }
});

