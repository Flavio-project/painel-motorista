/* ===================================================================
   ARQUIVO DE LÓGICA PRINCIPAL (main.js)
   Este arquivo contém toda a interatividade do painel:
   - Conexão com o Firebase
   - Autenticação de usuários
   - Navegação do menu lateral e das telas
   - Lógica de CRUD para Clientes, Pilotos, Aeronaves e Auxiliares
   - Funcionalidades do formulário de lançamento (cálculos, etc.)
   - Funcionalidades antigas (Motoristas, Admins, OTA)
   =================================================================== */

// ======================================================
// IMPORTAÇÕES E CONFIGURAÇÃO DO FIREBASE
// ======================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, addDoc, deleteDoc, query, orderBy, onSnapshot } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";
import { getStorage, ref, uploadBytesResumable } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-storage.js";

// Suas credenciais do Firebase.
const firebaseConfig = {
    apiKey: "AIzaSyDs6inXCvQiC53hz3hjTgtzENeSMa5Rn5c",
    authDomain: "id-motorista.firebaseapp.com",
    projectId: "id-motorista",
    storageBucket: "id-motorista.appspot.com",
    messagingSenderId: "522454116992",
    appId: "1:522454116992:web:c2bd492c7d2483df8c5465"
};

// Inicializa os serviços do Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// ======================================================
// SELETORES DE ELEMENTOS DO DOM (Variáveis para acessar o HTML)
// ======================================================
// Telas e Contêineres Principais
const loginDiv = document.getElementById('login-div');
const painelDiv = document.getElementById('painel-div');
const spinner = document.getElementById('spinner');

// Elementos de Autenticação
const loginForm = document.getElementById('login-form');
const loginEmailInput = document.getElementById('login-email');
const loginPassInput = document.getElementById('login-pass');
const loginError = document.getElementById('login-error');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const welcomeMessage = document.getElementById('welcome-message');

// Elementos de Navegação da Nova Interface
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebar-toggle');
const menuItems = document.querySelectorAll('.menu-item');
const dropdownItems = document.querySelectorAll('.menu-item-dropdown');
const allLinks = document.querySelectorAll('.menu-item, .submenu-item');
const views = document.querySelectorAll('.view');

// Elementos do Formulário de Lançamento
const formLancamento = document.getElementById('form-lancamento');
const lancNumRelatorio = document.getElementById('lanc-num-relatorio');
const lancData = document.getElementById('lanc-data');
const lancClienteSelect = document.getElementById('lanc-cliente');
const lancFazenda = document.getElementById('lanc-fazenda');
const lancProprietario = document.getElementById('lanc-proprietario');
const lancGerente = document.getElementById('lanc-gerente');
const lancCidade = document.getElementById('lanc-cidade');
const lancEstado = document.getElementById('lanc-estado');
const lancPilotoSelect = document.getElementById('lanc-piloto');
const lancAeronaveSelect = document.getElementById('lanc-aeronave');
const lancAuxiliar1 = document.getElementById('lanc-auxiliar1');
const lancAuxiliar2 = document.getElementById('lanc-auxiliar2');
const trabInicial = document.getElementById('lanc-trab-inicial');
const trabFinal = document.getElementById('lanc-trab-final');
const transIdaInicial = document.getElementById('lanc-trans-ida-inicial');
const transIdaFinal = document.getElementById('lanc-trans-ida-final');
const transVoltaInicial = document.getElementById('lanc-trans-volta-inicial');
const transVoltaFinal = document.getElementById('lanc-trans-volta-final');
const lancCultura = document.getElementById('lanc-cultura');
const lancTipoAplicacao = document.getElementById('lanc-tipo-aplicacao');
const lancFaixa = document.getElementById('lanc-faixa');
const lancVazao = document.getElementById('lanc-vazao');
const lancVazaoUnidade = document.getElementById('lanc-vazao-unidade');
const lancArea = document.getElementById('lanc-area');
const lancTarifa = document.getElementById('lanc-tarifa');
const lancObs = document.getElementById('lanc-obs');
const displayTempoTrabalho = document.getElementById('display-tempo-trabalho');
const displayTempoIda = document.getElementById('display-tempo-ida');
const displayTempoVolta = document.getElementById('display-tempo-volta');
const displayTotalHoras = document.getElementById('display-total-horas');
const displayValorTotal = document.getElementById('display-valor-total');
const inputsDeCalculo = [trabInicial, trabFinal, transIdaInicial, transIdaFinal, transVoltaInicial, transVoltaFinal, lancArea, lancTarifa];

// Modal de Adicionar Cliente (do formulário de lançamento)
const addClientModal = document.getElementById('add-client-modal');
const openClientModalBtn = document.getElementById('open-client-modal-btn');
const closeClientModalBtn = document.getElementById('close-client-modal-btn');
const addClientForm = document.getElementById('add-client-form');
const newClientNameInput = document.getElementById('new-client-name');

// Elementos da Tela de Configurações
const configModal = document.getElementById('config-modal');
const configModalTitle = document.getElementById('config-modal-title');
const configModalForm = document.getElementById('config-modal-form');
const configModalBody = document.getElementById('config-modal-body');
const configModalEditId = document.getElementById('config-modal-edit-id');
const closeConfigModalBtn = document.getElementById('close-config-modal-btn');
const showClienteModalBtn = document.getElementById('show-cliente-modal-btn');
const showPilotoModalBtn = document.getElementById('show-piloto-modal-btn');
const showAeronaveModalBtn = document.getElementById('show-aeronave-modal-btn');
const showAuxiliarModalBtn = document.getElementById('show-auxiliar-modal-btn');
const clientesTableBody = document.querySelector('#clientes-table tbody');
const pilotosTableBody = document.querySelector('#pilotos-table tbody');
const aeronavesTableBody = document.querySelector('#aeronaves-table tbody');
const auxiliaresTableBody = document.querySelector('#auxiliares-table tbody');

// Elementos das Funcionalidades Originais (aba Geral das Configurações)
const addDriverForm = document.getElementById('add-driver-form');
const driverNameInput = document.getElementById('driver-name');
const driverPassInput = document.getElementById('driver-pass');
const driverAdminCheckbox = document.getElementById('driver-admin');
const driversList = document.getElementById('drivers-list');
const logsList = document.getElementById('logs-list');
const firmwareFileInput = document.getElementById('firmware-file');
const uploadFirmwareBtn = document.getElementById('upload-firmware-btn');
const uploadStatus = document.getElementById('upload-status');
const openRegisterAdminBtn = document.getElementById('open-register-admin-btn');
const registerAdminModal = document.getElementById('register-admin-modal');
const closeRegisterAdminBtn = document.querySelector('#register-admin-modal .close-btn');
const registerAdminForm = document.getElementById('register-admin-form');
const registerEmailInput = document.getElementById('register-email');
const registerPassInput = document.getElementById('register-pass');


// ======================================================
// VARIÁVEL DE ESTADO PARA O MODAL
// Usada para sabermos qual coleção ('clientes', 'pilotos', etc.) está sendo editada.
// ======================================================
let currentEditingCollection = '';


// ======================================================
// FUNÇÕES AUXILIARES
// ======================================================
// Mostra ou esconde a animação de carregamento (spinner)
const toggleSpinner = (show) => { spinner.style.display = show ? 'flex' : 'none'; };
// Gera um hash SHA-256 para a senha do motorista
async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}


// ======================================================
// LÓGICA DE NAVEGAÇÃO E UI (Interface do Usuário)
// ======================================================
// Evento para o botão de recolher/expandir a sidebar
sidebarToggle.addEventListener('click', () => { sidebar.classList.toggle('collapsed'); });

// Lógica para o menu sanfona (dropdown)
dropdownItems.forEach(item => {
    const link = item.querySelector('.has-submenu');
    link.addEventListener('click', (e) => {
        e.preventDefault();
        // Fecha outros submenus que possam estar abertos
        dropdownItems.forEach(otherItem => {
            if (otherItem !== item) {
                otherItem.classList.remove('open');
            }
        });
        // Abre ou fecha o submenu do item clicado
        item.classList.toggle('open');
    });
});

// Lógica para trocar a tela principal (view) ao clicar em um link do menu
allLinks.forEach(link => {
    // Adiciona o evento de clique apenas se NÃO for um link que abre submenu
    if (!link.classList.contains('has-submenu')) {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Lógica para marcar o link clicado como 'ativo' (muda a cor)
            allLinks.forEach(i => i.classList.remove('active'));
            link.classList.add('active');
            
            // Se o link clicado for um submenu-item, marca o menu 'pai' como ativo também
            const parentDropdown = link.closest('.menu-item-dropdown');
            if (parentDropdown) {
                parentDropdown.querySelector('.has-submenu').classList.add('active');
            }
            
            // Pega o nome da view a ser mostrada (ex: 'dashboard', 'config-clientes')
            const viewId = link.dataset.view;

            // Esconde todas as telas
            views.forEach(view => view.classList.remove('active-view'));
            // Mostra a tela correspondente ao link clicado
            const activeView = document.getElementById(`view-${viewId}`);
            if (activeView) {
                activeView.classList.add('active-view');
                
                // Se for uma tela de configuração, carrega a lista de itens
                if (viewId.startsWith('config-')) {
                    const collectionName = viewId.replace('config-', '');
                    listarItens(collectionName);
                }
            }
            
            // Regra para recolher o menu se a tela não for o dashboard
            if (viewId !== 'dashboard') {
                sidebar.classList.add('collapsed');
            } else {
                sidebar.classList.remove('collapsed');
            }
        });
    }
});


// ======================================================
// LÓGICA DE AUTENTICAÇÃO
// ======================================================
onAuthStateChanged(auth, async (user) => {
    toggleSpinner(true);
    if (user) {
        // Usuário está logado, verifica se é um admin
        const adminDocRef = doc(db, "admins", user.uid);
        const adminDoc = await getDoc(adminDocRef);
        if (adminDoc.exists()) {
            // Se for admin, mostra o painel principal
            loginDiv.style.display = 'none';
            painelDiv.style.display = 'flex';
            welcomeMessage.textContent = `Bem-vindo, ${user.email}`;
            
            // Carrega todos os dados iniciais necessários para o painel
            carregarDadosIniciaisDoFormulario();
            listarMotoristas();
            escutarLogsEmTempoReal();
            listarItens('clientes'); // Carrega a lista da primeira aba de config por padrão
        } else {
            // Se não for admin, exibe alerta e desloga
            alert("Você não tem permissão para acessar este painel.");
            await signOut(auth);
        }
    } else {
        // Usuário está deslogado, mostra a tela de login
        loginDiv.style.display = 'flex';
        painelDiv.style.display = 'none';
    }
    toggleSpinner(false);
});
// Evento para o formulário de login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    toggleSpinner(true);
    loginBtn.disabled = true;
    loginError.textContent = '';
    try {
        await signInWithEmailAndPassword(auth, loginEmailInput.value, loginPassInput.value);
    } catch (error) {
        loginError.textContent = 'Email ou senha inválidos.';
    } finally {
        toggleSpinner(false);
        loginBtn.disabled = false;
    }
});
// Evento para o botão de logout
logoutBtn.addEventListener('click', async () => { await signOut(auth); });

// ======================================================
// LÓGICA DE CRUD GENÉRICA PARA CONFIGURAÇÕES
// CRUD = Create (Criar), Read (Ler), Update (Atualizar), Delete (Deletar)
// ======================================================

// Objeto que contém os "desenhos" (templates) HTML para cada linha da tabela
const templates = {
    clientes: (item, id) => `<tr><td>${item.nome || ''}</td><td>${item.telefone || ''}</td><td>${item.email || ''}</td><td class="actions-cell"><button class="btn-edit" onclick="abrirModalEdicao('clientes', '${id}')">Editar</button><button class="btn-delete" onclick="deletarItem('clientes', '${id}')">Excluir</button></td></tr>`,
    pilotos: (item, id) => `<tr><td>${item.nome || ''}</td><td>${item.cpf || ''}</td><td>${item.telefone || ''}</td><td class="actions-cell"><button class="btn-edit" onclick="abrirModalEdicao('pilotos', '${id}')">Editar</button><button class="btn-delete" onclick="deletarItem('pilotos', '${id}')">Excluir</button></td></tr>`,
    auxiliares: (item, id) => `<tr><td>${item.nome || ''}</td><td>${item.cpf || ''}</td><td>${item.telefone || ''}</td><td class="actions-cell"><button class="btn-edit" onclick="abrirModalEdicao('auxiliares', '${id}')">Editar</button><button class="btn-delete" onclick="deletarItem('auxiliares', '${id}')">Excluir</button></td></tr>`,
    aeronaves: (item, id) => `<tr><td>${item.prefixo || ''}</td><td>${item.modelo || ''}</td><td>${item.status || ''}</td><td class="actions-cell"><button class="btn-edit" onclick="abrirModalEdicao('aeronaves', '${id}')">Editar</button><button class="btn-delete" onclick="deletarItem('aeronaves', '${id}')">Excluir</button></td></tr>`
};

/**
 * Lista os itens de uma coleção do Firestore em sua respectiva tabela no HTML.
 * ESTA FUNÇÃO FOI CORRIGIDA PARA ENCONTRAR O ID DA TABELA CORRETAMENTE.
 * @param {string} collectionName - O nome da coleção no Firestore (ex: 'clientes', 'pilotos').
 */
async function listarItens(collectionName) {
    const tableBody = document.querySelector(`#${collectionName}-table tbody`);
    if (!tableBody) return;
    let orderByField = (collectionName === 'aeronaves') ? 'prefixo' : 'nome';
    try {
        const q = query(collection(db, collectionName), orderBy(orderByField));
        const snapshot = await getDocs(q);
        tableBody.innerHTML = '';
        snapshot.forEach(doc => { tableBody.innerHTML += templates[collectionName](doc.data(), doc.id); });
    } catch (e) { 
        console.error(`Erro ao listar ${collectionName}:`, e); 
        tableBody.innerHTML = `<tr><td colspan="4">Não foi possível carregar os dados.</td></tr>`;
    }
}

// Objeto que contém os "desenhos" (templates) dos campos do formulário para o modal
const formTemplates = {
    clientes: (data = {}) => `<div class="input-group"><label>Nome</label><input type="text" id="form-cliente-nome" value="${data.nome || ''}" required></div><div class="input-group"><label>Telefone</label><input type="tel" id="form-cliente-telefone" value="${data.telefone || ''}"></div><div class="input-group"><label>Email</label><input type="email" id="form-cliente-email" value="${data.email || ''}"></div><div class="input-group"><label>CNPJ/CPF</label><input type="text" id="form-cliente-cnpj" value="${data.cnpj_cpf || ''}"></div>`,
    pilotos: (data = {}) => `<div class="input-group"><label>Nome</label><input type="text" id="form-piloto-nome" value="${data.nome || ''}" required></div><div class="input-group"><label>CPF</label><input type="text" id="form-piloto-cpf" value="${data.cpf || ''}"></div><div class="input-group"><label>Telefone</label><input type="tel" id="form-piloto-telefone" value="${data.telefone || ''}"></div>`,
    auxiliares: (data = {}) => `<div class="input-group"><label>Nome</label><input type="text" id="form-auxiliar-nome" value="${data.nome || ''}" required></div><div class="input-group"><label>CPF</label><input type="text" id="form-auxiliar-cpf" value="${data.cpf || ''}"></div><div class="input-group"><label>Telefone</label><input type="tel" id="form-auxiliar-telefone" value="${data.telefone || ''}"></div>`,
    aeronaves: (data = {}) => `<div class="input-group"><label>Prefixo</label><input type="text" id="form-aeronave-prefixo" value="${data.prefixo || ''}" required></div><div class="input-group"><label>Modelo</label><input type="text" id="form-aeronave-modelo" value="${data.modelo || ''}"></div><div class="input-group"><label>Status</label><select id="form-aeronave-status"><option value="Ativa" ${data.status === 'Ativa' ? 'selected' : ''}>Ativa</option><option value="Em Manutenção" ${data.status === 'Em Manutenção' ? 'selected' : ''}>Em Manutenção</option></select></div>`
};

// Abre o modal para ADICIONAR um novo item
function abrirModalCriacao(collectionName) {
    currentEditingCollection = collectionName;
    configModalEditId.value = '';
    const title = collectionName.charAt(0).toUpperCase() + collectionName.slice(1, -1);
    configModalTitle.textContent = `Adicionar ${title}`;
    configModalBody.innerHTML = formTemplates[collectionName]();
    configModal.style.display = 'flex';
}

// Abre o modal para EDITAR um item existente
async function abrirModalEdicao(collectionName, id) {
    currentEditingCollection = collectionName;
    try {
        const docRef = doc(db, collectionName, id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            configModalEditId.value = id;
            const title = collectionName.charAt(0).toUpperCase() + collectionName.slice(1, -1);
            configModalTitle.textContent = `Editar ${title}`;
            configModalBody.innerHTML = formTemplates[collectionName](docSnap.data());
            configModal.style.display = 'flex';
        }
    } catch (e) { console.error("Erro ao abrir modal de edição:", e); }
}

// Salva as informações do modal (seja criação ou edição)
configModalForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = configModalEditId.value;
    const collectionName = currentEditingCollection;
    if (!collectionName) return;
    let data = {};

    // Coleta os dados do formulário de acordo com a coleção que está sendo editada
    if (collectionName === 'clientes') {
        data = { nome: document.getElementById('form-cliente-nome').value, telefone: document.getElementById('form-cliente-telefone').value, email: document.getElementById('form-cliente-email').value, cnpj_cpf: document.getElementById('form-cliente-cnpj').value };
    } else if (collectionName === 'pilotos') {
        data = { nome: document.getElementById('form-piloto-nome').value, cpf: document.getElementById('form-piloto-cpf').value, telefone: document.getElementById('form-piloto-telefone').value };
    } else if (collectionName === 'auxiliares') {
        data = { nome: document.getElementById('form-auxiliar-nome').value, cpf: document.getElementById('form-auxiliar-cpf').value, telefone: document.getElementById('form-auxiliar-telefone').value };
    } else if (collectionName === 'aeronaves') {
        data = { prefixo: document.getElementById('form-aeronave-prefixo').value, modelo: document.getElementById('form-aeronave-modelo').value, status: document.getElementById('form-aeronave-status').value };
    }

    toggleSpinner(true);
    try {
        if (id) { await setDoc(doc(db, collectionName, id), data, { merge: true }); } 
        else { await addDoc(collection(db, collectionName), data); }
        alert('Item salvo com sucesso!');
        configModal.style.display = 'none';
        listarItens(collectionName);
    } catch (e) { console.error("Erro ao salvar:", e); alert("Ocorreu um erro ao salvar."); } 
    finally { toggleSpinner(false); }
});

// Deleta um item de uma coleção
async function deletarItem(collectionName, id) {
    if (confirm(`Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita.`)) {
        toggleSpinner(true);
        try {
            await deleteDoc(doc(db, collectionName, id));
            alert('Item excluído com sucesso!');
            listarItens(collectionName);
        } catch (e) { console.error("Erro ao excluir:", e); alert("Ocorreu um erro ao excluir.");} 
        finally { toggleSpinner(false); }
    }
}

// Conectando os botões para abrir os modais de criação
showClienteModalBtn.addEventListener('click', () => abrirModalCriacao('clientes'));
showPilotoModalBtn.addEventListener('click', () => abrirModalCriacao('pilotos'));
showAeronaveModalBtn.addEventListener('click', () => abrirModalCriacao('aeronaves'));
showAuxiliarModalBtn.addEventListener('click', () => abrirModalCriacao('auxiliares'));
closeConfigModalBtn.addEventListener('click', () => { configModal.style.display = 'none'; });

// Expondo funções para serem acessíveis pelos botões `onclick` no HTML
window.abrirModalEdicao = abrirModalEdicao;
window.deletarItem = deletarItem;

// ======================================================
// FUNCIONALIDADES ANTIGAS (GERENCIAMENTO DE MOTORISTAS, ETC.)
// ======================================================
async function listarMotoristas() { try { const q = query(collection(db, "drivers"), orderBy("nome")); const querySnapshot = await getDocs(q); driversList.innerHTML = ''; querySnapshot.forEach((doc) => { const driver = doc.data(); const li = document.createElement('li'); li.innerHTML = `<span>${driver.nome} ${driver.isAdmin ? ' (Admin Disp.)' : ''}</span><button class="delete-btn" data-id="${doc.id}">&times;</button>`; driversList.appendChild(li); }); } catch (error) { console.error("Erro ao listar motoristas:", error); } }
addDriverForm.addEventListener('submit', async (e) => { e.preventDefault(); toggleSpinner(true); const senhaHash = await sha256(driverPassInput.value); try { await addDoc(collection(db, "drivers"), { nome: driverNameInput.value, senhaHash, isAdmin: driverAdminCheckbox.checked, accessCount: 0 }); addDriverForm.reset(); await listarMotoristas(); } catch (error) { alert("Falha ao adicionar motorista."); } finally { toggleSpinner(false); } });
driversList.addEventListener('click', async (e) => { if (e.target.classList.contains('delete-btn')) { if (confirm("Tem certeza?")) { toggleSpinner(true); try { await deleteDoc(doc(db, "drivers", e.target.dataset.id)); await listarMotoristas(); } catch (error) { alert("Falha ao excluir."); } finally { toggleSpinner(false); } } } });
function escutarLogsEmTempoReal() { const q = query(collection(db, "logs"), orderBy("dataHora", "desc")); onSnapshot(q, (querySnapshot) => { logsList.innerHTML = ''; querySnapshot.forEach((doc) => { const log = doc.data(); const li = document.createElement('li'); li.textContent = `${log.dataHora} - ${log.nome} (${log.placa})`; logsList.appendChild(li); }); }, (error) => { logsList.innerHTML = '<li>Erro ao carregar logs.</li>'; }); }
uploadFirmwareBtn.addEventListener('click', () => { const file = firmwareFileInput.files[0]; if (!file) { alert("Selecione um arquivo .bin"); return; } toggleSpinner(true); uploadStatus.textContent = 'Enviando...'; const storageRef = ref(storage, 'firmware/firmware.bin'); const uploadTask = uploadBytesResumable(storageRef, file); uploadTask.on('state_changed', (s) => { uploadStatus.textContent = `Enviando... ${Math.round((s.bytesTransferred / s.totalBytes) * 100)}%`; }, (e) => { uploadStatus.textContent = 'Erro!'; toggleSpinner(false); }, () => { uploadStatus.textContent = 'Enviado com sucesso!'; firmwareFileInput.value = ''; toggleSpinner(false); }); });
openRegisterAdminBtn.addEventListener('click', () => { registerAdminModal.style.display = 'flex'; });
closeRegisterAdminBtn.addEventListener('click', () => { registerAdminModal.style.display = 'none'; });
window.addEventListener('click', (e) => { if (e.target == registerAdminModal) { registerAdminModal.style.display = 'none'; } });
registerAdminForm.addEventListener('submit', async (e) => { e.preventDefault(); toggleSpinner(true); try { const userCredential = await createUserWithEmailAndPassword(auth, registerEmailInput.value, registerPassInput.value); await setDoc(doc(db, "admins", userCredential.user.uid), { email: registerEmailInput.value, isAdmin: true }); alert(`Admin ${registerEmailInput.value} cadastrado!`); registerAdminForm.reset(); registerAdminModal.style.display = 'none'; } catch (error) { alert(`Erro: ${error.message}`); } finally { toggleSpinner(false); } });

// ======================================================
// LÓGICA DO FORMULÁRIO DE LANÇAMENTO
// ======================================================
async function popularSelect(collectionName, selectElement, campoNome) { try { const q = query(collection(db, collectionName), orderBy(campoNome)); const querySnapshot = await getDocs(q); const options = querySnapshot.docs.map(doc => `<option value="${doc.id}">${doc.data()[campoNome]}</option>`).join(''); selectElement.innerHTML = `<option value="">-- Selecione --</option>${options}`; } catch (error) { if (collectionName === 'aeronaves') { popularSelect(collectionName, selectElement, 'prefixo') } else {selectElement.innerHTML = `<option value="">Erro ao carregar</option>`;}} }
function carregarDadosIniciaisDoFormulario() { popularSelect('clientes', lancClienteSelect, 'nome'); popularSelect('pilotos', lancPilotoSelect, 'nome'); popularSelect('aeronaves', lancAeronaveSelect, 'prefixo'); popularSelect('auxiliares', lancAuxiliar1, 'nome'); popularSelect('auxiliares', lancAuxiliar2, 'nome'); }
function calcularTudo() { const vTrabInicial = parseFloat(trabInicial.value) || 0, vTrabFinal = parseFloat(trabFinal.value) || 0; const vIdaInicial = parseFloat(transIdaInicial.value) || 0, vIdaFinal = parseFloat(transIdaFinal.value) || 0; const vVoltaInicial = parseFloat(transVoltaInicial.value) || 0, vVoltaFinal = parseFloat(transVoltaFinal.value) || 0; const tempoTrabalho = vTrabFinal > vTrabInicial ? vTrabFinal - vTrabInicial : 0; const tempoIda = vIdaFinal > vIdaInicial ? vIdaFinal - vIdaInicial : 0; const tempoVolta = vVoltaFinal > vVoltaInicial ? vVoltaFinal - vVoltaInicial : 0; displayTempoTrabalho.textContent = `${tempoTrabalho.toFixed(1)}h`; displayTempoIda.textContent = `${tempoIda.toFixed(1)}h`; displayTempoVolta.textContent = `${tempoVolta.toFixed(1)}h`; displayTotalHoras.textContent = `${(tempoTrabalho + tempoIda + tempoVolta).toFixed(1)}h`; const vArea = parseFloat(lancArea.value) || 0, vTarifa = parseFloat(lancTarifa.value) || 0; displayValorTotal.textContent = (vArea * vTarifa).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
inputsDeCalculo.forEach(input => { input.addEventListener('input', calcularTudo); });
openClientModalBtn.addEventListener('click', () => { addClientModal.style.display = 'flex'; });
closeClientModalBtn.addEventListener('click', () => { addClientModal.style.display = 'none'; });
addClientForm.addEventListener('submit', async (e) => { e.preventDefault(); toggleSpinner(true); const novoNome = newClientNameInput.value.trim(); if (novoNome) { try { const docRef = await addDoc(collection(db, 'clientes'), { nome: novoNome }); addClientForm.reset(); addClientModal.style.display = 'none'; await carregarDadosIniciaisDoFormulario(); lancClienteSelect.value = docRef.id; } catch (error) { console.error("Erro ao adicionar cliente:", error); } } toggleSpinner(false); });
formLancamento.addEventListener('submit', async (e) => { e.preventDefault(); toggleSpinner(true); const dadosRelatorio = { numero_relatorio: lancNumRelatorio.value, data: lancData.value, criadoEm: new Date(), cliente_id: lancClienteSelect.value, cliente_nome: lancClienteSelect.options[lancClienteSelect.selectedIndex].text, fazenda: lancFazenda.value, proprietario: lancProprietario.value, gerente: lancGerente.value, cidade: lancCidade.value, estado: lancEstado.value, piloto_id: lancPilotoSelect.value, piloto_nome: lancPilotoSelect.options[lancPilotoSelect.selectedIndex].text, aeronave_id: lancAeronaveSelect.value, aeronave_prefixo: lancAeronaveSelect.options[lancAeronaveSelect.selectedIndex].text, auxiliar1_id: lancAuxiliar1.value || null, auxiliar2_id: lancAuxiliar2.value || null, horas_trabalho: parseFloat(displayTempoTrabalho.textContent) || 0, horas_translado_ida: parseFloat(displayTempoIda.textContent) || 0, horas_translado_volta: parseFloat(displayTempoVolta.textContent) || 0, horas_total: parseFloat(displayTotalHoras.textContent) || 0, cultura: lancCultura.value, tipo_aplicacao: lancTipoAplicacao.value, faixa_fx: parseFloat(lancFaixa.value) || 0, vazao_vz: parseFloat(lancVazao.value) || 0, vazao_unidade: lancVazaoUnidade.value, area_aplicada: parseFloat(lancArea.value) || 0, tarifa: parseFloat(lancTarifa.value) || 0, valor_total: (parseFloat(lancArea.value) || 0) * (parseFloat(lancTarifa.value) || 0), observacoes: lancObs.value, status_pagamento: 'ABERTO' }; try { await addDoc(collection(db, "servicos"), dadosRelatorio); alert('Relatório operacional salvo com sucesso!'); formLancamento.reset(); calcularTudo(); } catch (error) { alert('Ocorreu um erro ao salvar.'); } finally { toggleSpinner(false); } });