// Chave pra identificar os dados salvos pela nossa aplicação no navegador.
const STORAGE_KEY = "nlw_prompts_storage"

// Estado para carrregar os  prompts salvos e exibi-los na interface.
// "selectedId" guarda o ID do prompt atualmente selecionado e também podemos deletar um prompt e tambbém salvar o mesmo.
const state = {
  prompts: [],
  selectedId: null,
}

// Seletores dos elementos HTML por ID
const elements = {
  promptTitle: document.getElementById("prompt-title"),
  promptContent: document.getElementById("prompt-content"),
  titleWrapper: document.getElementById("title-wrapper"),
  contentWrapper: document.getElementById("content-wrapper"),
  btnOpen: document.getElementById("btn-open"),
  btnCollapse: document.getElementById("btn-collapse"),
  sidebar: document.querySelector(".sidebar"),
  btnSave: document.getElementById("btn-save"),
  list: document.getElementById("prompt-list"),
  search: document.getElementById("search-input"),
  btnNew: document.getElementById("btn-new"),
  btnCopy: document.getElementById("btn-copy"),
}

// Atualiza o estado do wrapper com base no conteúdo do elemento
function updateEditableWrapperState(element, wrapper) {
  const hasText = element.textContent.trim().length > 0
  wrapper.classList.toggle("is-empty", !hasText)
}

// Funções para abrir e fechar a sidebar
function openSidebar() {
 elements.sidebar.classList.add("open")
 elements.sidebar.classList.remove("collapsed")
}

function closeSidebar() {
  elements.sidebar.classList.remove("open")
  elements.sidebar.classList.add("collapsed")
}

// Atualiza o estado de todos os wrappers editáveis
function updateAllEditableStates() {
  updateEditableWrapperState(elements.promptTitle, elements.titleWrapper)
  updateEditableWrapperState(elements.promptContent, elements.contentWrapper)
}

// Anexa os manipuladores de eventos de entrada(input) a todos os elementos editáveis em tempo real
function attachAllEditableHandlers() {
  elements.promptTitle.addEventListener("input", function () {
    updateEditableWrapperState(elements.promptTitle, elements.titleWrapper)
  })

  elements.promptContent.addEventListener("input", function ()  {
    updateEditableWrapperState(elements.promptContent, elements.contentWrapper)
  })
}

function save(){
   const title = elements.promptTitle.textContent.trim()
   const content = elements.promptContent.innerHTML.trim()
   const hasContent = elements.promptContent.textContent.trim()
   
  if  (!title || !hasContent) {
    alert("Por favor, preencha o título ou o conteúdo do prompt antes de salvar.")
    return
  }

  if (state.selectedId) {
  // Editando um prompt existente
  const existingPrompt = state.prompts.find((p) => p.id === state.selectedId)

    if (existingPrompt) {
      existingPrompt.title = title || "Sem Título"
      existingPrompt.content = content || "Sem Conteúdo"
    }
  } else {
    // Criando um novo prompt
    const newPrompt = {
      id: Date.now().toString(36),
      title,
      content,
    }
    // Adiciona o novo prompt no início da lista
    state.prompts.unshift(newPrompt)
    // Define o ID selecionado para o novo prompt
    state.selelctedId = newPrompt.id
  }

  renderList(elements.search.value)
  persist()
  alert("Prompt salvo com sucesso!")
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.prompts))
  } catch (error) {
    console.error("Erro ao salvar os prompts no localStorage:", error)
  }
}

function load() {
  try {
    const storage = localStorage.getItem(STORAGE_KEY)
    state.prompts = storage ? JSON.parse(storage) : []
    state.selectedId = null

  } catch (error) {
    console.log("Erro ao carregar os prompts do localStorage:", error)
  }
}

function createPromptListItem(prompt) {
  const tmp = document.createElement("div")
  tmp.innerHTML = prompt.content
  return `
   <li class="prompt-item" data-id="${prompt.id}" data-action="select">
      <div class="prompt-item-content">
        <span class="prompt-item-title">${prompt.title}</span>
        <span class="prompt-item-description">${tmp.textContent}</span>
      </div>
        <button class="btn-icon" title="Remover" data-action="remove">
           <img src="assets/remove.svg" alt="Remover" class="icon icon-trash" />
        </button>
   </li>
  `
}

function renderList(filterText = "") {
  const filteredPrompts = state.prompts.filter((prompt) => 
    prompt.title.toLowerCase().includes(filterText.toLowerCase().trim())
  ).map((p) => createPromptListItem(p)).join("")

  elements.list.innerHTML = filteredPrompts
}

function newPrompt() {
  state.selectedId = null
  elements.promptTitle.textContent = ""
  elements.promptContent.textContent = ""
  updateAllEditableStates()
  elements.promptTitle.focus()
}

function copySelected() {
  try {
    const content = elements.promptContent

    if (!navigator.clipboard) {
      console.error("API de área de transferência não suportada neste navegador.")
      return
    }

     navigator.clipboard.writeText(content.innerText)

     alert("Prompt copiado para a área de transferência!")

  } catch (error) {
    console.error("Erro ao copiar o prompt:", error)
}
}

// Eventos dos botões
elements.btnSave.addEventListener("click", save)

// Evento de clique no botão de novo prompt
elements.btnNew.addEventListener("click", newPrompt)

// Evento de clique no botão de copiar prompt
elements.btnCopy.addEventListener("click", copySelected)

// Evento de input para o campo de busca
elements.search.addEventListener("input", function (event) {
  renderList(event.target.value)
})

// Evento de clique na lista de prompts
elements.list.addEventListener("click", function (event) {
  const removeBtn = event.target.closest("[data-action='remove']")
  const item = event.target.closest("[data-id]")
  
  if (!item) return
  
  const id = item.getAttribute("data-id")
  state.selectedId = id
  
  if (removeBtn) {
    // Remover prompt
    state.prompts = state.prompts.filter((p) => p.id !== id)
    renderList(elements.search.value)
    persist()
    return
  }

  if (event.target.closest("[data-action='select']")) {
    const prompt = state.prompts.find((p) => p.id === id) 

    if (prompt) {
      elements.promptTitle.textContent = prompt.title
      elements.promptContent.innerHTML = prompt.content
      updateAllEditableStates()
    }
  }
})

// Inicialização
function init() {
  load()
  renderList("")
  attachAllEditableHandlers()
  updateAllEditableStates()

  // Estado inicial da sidebar aberta (desktop) ou fechada (mobile)
  elements.sidebar.classList.remove("open")
  elements.sidebar.classList.remove("collapse")
  
  // Adiciona os event listeners para abrir/fechar sidebar
  elements.btnOpen.addEventListener("click", openSidebar)
  elements.btnCollapse.addEventListener("click", closeSidebar)
}

// Executa a inicialização ao carregar o script
init()
