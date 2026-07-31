const searchInput = document.querySelector("[data-search-input]");
const resultsContainer = document.querySelector("[data-results-container]");
const resultsHeader = document.querySelector("[data-results-header]");
const statusMessage = document.querySelector("[data-status-message]");

const DEFAULT_EMPTY_STATE = "Digite um termo e pressione Enter para buscar repositórios no GitHub.";

function setState(message, isLoading = false) {
  resultsContainer.innerHTML = "";
  statusMessage.textContent = message;
  statusMessage.classList.remove("is-hidden");
  resultsHeader.classList.toggle(
    "is-hidden",
    !message || message === DEFAULT_EMPTY_STATE,
  );

  if (isLoading === true) {
    statusMessage.textContent = "Buscando repositórios...";
  }
}

function renderRepositories(repositories) {
  resultsContainer.innerHTML = "";

  if (!repositories.length) {
    setState("Nenhum repositório encontrado para esta busca.");
    return;
  }

  const list = document.createElement("div");
  list.className = "results-list";

  repositories.forEach((repository) => {
    const card = document.createElement("article");
    card.className = "repo-card";

    const avatar = document.createElement("img");
    avatar.className = "repo-avatar";
    avatar.src =
      repository.owner.avatar_url ||
      "https://avatars.githubusercontent.com/in/unknown";
    avatar.alt = `${repository.owner.login} avatar`;

    const content = document.createElement("div");
    content.className = "repo-content";

    const title = document.createElement("div");
    title.className = "repo-title";

    const repoLink = document.createElement("a");
    repoLink.href = repository.html_url;
    repoLink.target = "_blank";
    repoLink.rel = "noreferrer";
    repoLink.textContent = repository.full_name;

    title.appendChild(repoLink);

    const meta = document.createElement("div");
    meta.className = "repo-meta";

    const ownerText = document.createElement("span");
    ownerText.textContent = `Autor: ${repository.owner.login}`;
    meta.appendChild(ownerText);

    const starsText = document.createElement("span");
    starsText.textContent = `Estrelas: ${repository.stargazers_count}`;
    meta.appendChild(starsText);

    const description = document.createElement("p");
    description.className = "repo-description";
    description.textContent =
      repository.description || "Nenhuma descrição informada.";

    const footer = document.createElement("div");
    footer.className = "repo-footer";

    const language = document.createElement("span");
    language.textContent = `Linguagem: ${repository.language || "Indefinida"}`;
    footer.appendChild(language);

    const link = document.createElement("a");
    link.href = repository.html_url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = "Abrir no GitHub";
    footer.appendChild(link);

    content.appendChild(title);
    content.appendChild(meta);
    content.appendChild(description);
    content.appendChild(footer);

    card.appendChild(avatar);
    card.appendChild(content);
    list.appendChild(card);
  });

  resultsContainer.appendChild(list);
  statusMessage.classList.add("is-hidden");
  resultsHeader.classList.remove("is-hidden");
}

async function searchRepositories(query) {
  const term = query.trim();

  if (!term) {
    setState(DEFAULT_EMPTY_STATE);
    return;
  }

  setState("", true);

  try {
    const response = await fetch(
      `https://api.github.com/search/repositories?q=${encodeURIComponent(term)}&sort=stars&per_page=10`,
    );

    if (!response.ok) {
      throw new Error(
        "Não foi possível buscar os repositórios. Tente novamente.",
      );
    }

    const data = await response.json();
    renderRepositories(data.items || []);
  } catch (error) {
    setState("Ocorreu um erro ao buscar os repositórios.");
  }
}

searchInput.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "enter") {
    event.preventDefault();
    searchRepositories(searchInput.value);
  }
});

setState(DEFAULT_EMPTY_STATE);