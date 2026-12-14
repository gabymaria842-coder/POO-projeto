(function () {
  const STORAGE_KEYS = {
    UTILIZADORES: "gs_utilizadores",
    ESPACOS: "gs_espacos",
    RESERVAS: "gs_reservas",
    SESSAO: "gs_sessao"
  };

  const DADOS_INICIAIS = {
    utilizadores: [
      { id: "1", nome: "João Silva", email: "joao@email.pt", password: "1234", perfil: "NORMAL" },
      { id: "2", nome: "Ana Costa", email: "ana@email.pt", password: "1234", perfil: "NORMAL" },
      { id: "3", nome: "Maria Admin", email: "admin@email.pt", password: "admin123", perfil: "ADMIN" }
    ],
    espacos: [
      {
        id: 1,
        nome: "Campo Principal",
        tipo: "Campo de futebol",
        localizacao: "Zona Norte",
        capacidade: 22,
        estado: "Disponível",
        equipamentos: [{ id: 101, nome: "Bolas de Futebol", quantidade: 10, estado: "Bom" }]
      },
      {
        id: 2,
        nome: "Court Ténis 1",
        tipo: "Court de ténis",
        localizacao: "Zona Sul",
        capacidade: 4,
        estado: "Disponível",
        equipamentos: [{ id: 201, nome: "Redes", quantidade: 2, estado: "Novo" }]
      }
    ],
    reservas: [
      {
        id: 1,
        utilizadorId: "1",
        utilizadorNome: "João Silva",
        espacoId: 1,
        espacoNome: "Campo Principal",
        data: "2026-12-11",
        horaInicio: "14:00",
        horaFim: "16:00",
        estado: "Confirmada"
      },
      {
        id: 2,
        utilizadorId: "1",
        utilizadorNome: "João Silva",
        espacoId: 2,
        espacoNome: "Court Ténis 1",
        data: "2026-12-12",
        horaInicio: "10:00",
        horaFim: "11:30",
        estado: "Pendente"
      }
    ]
  };

  function inicializarDados() {
    if (!localStorage.getItem(STORAGE_KEYS.UTILIZADORES)) {
      localStorage.setItem(STORAGE_KEYS.UTILIZADORES, JSON.stringify(DADOS_INICIAIS.utilizadores));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ESPACOS)) {
      localStorage.setItem(STORAGE_KEYS.ESPACOS, JSON.stringify(DADOS_INICIAIS.espacos));
    }
    if (!localStorage.getItem(STORAGE_KEYS.RESERVAS)) {
      localStorage.setItem(STORAGE_KEYS.RESERVAS, JSON.stringify(DADOS_INICIAIS.reservas));
    }
  }

  function getUtilizadores() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.UTILIZADORES)) || [];
  }

  function salvarUtilizadores(lista) {
    localStorage.setItem(STORAGE_KEYS.UTILIZADORES, JSON.stringify(lista));
  }

  function getEspacos() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.ESPACOS)) || [];
  }

  function salvarEspacos(lista) {
    localStorage.setItem(STORAGE_KEYS.ESPACOS, JSON.stringify(lista));
  }

  function getReservas() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.RESERVAS)) || [];
  }

  function salvarReservas(reservas) {
    localStorage.setItem(STORAGE_KEYS.RESERVAS, JSON.stringify(reservas));
  }

  function getUtilizadorAtual() {
    const id = localStorage.getItem(STORAGE_KEYS.SESSAO);
    if (!id) return null;
    return getUtilizadores().find((u) => u.id === id) || null;
  }

  function setUtilizadorAtual(id) {
    if (id) {
      localStorage.setItem(STORAGE_KEYS.SESSAO, id);
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSAO);
    }
  }

  function registarUtilizador(nome, email, password) {
    const nomeLimpo = (nome || "").trim();
    const emailLimpo = (email || "").trim().toLowerCase();
    const passLimpa = (password || "").trim();

    if (!nomeLimpo || !emailLimpo || !passLimpa) {
      return { ok: false, erro: "Preenche nome, email e password." };
    }

    if (!emailLimpo.includes("@")) {
      return { ok: false, erro: "Introduz um email válido." };
    }

    const utilizadores = getUtilizadores();
    const existe = utilizadores.some((u) => u.email.toLowerCase() === emailLimpo);
    if (existe) {
      return { ok: false, erro: "Já existe um utilizador registado com este email." };
    }

    const maxId = utilizadores.reduce((max, u) => {
      const n = Number(u.id);
      return Number.isFinite(n) && n > max ? n : max;
    }, 0);

    const novoUser = {
      id: String(maxId + 1),
      nome: nomeLimpo,
      email: emailLimpo,
      password: passLimpa,
      perfil: "NORMAL"
    };

    utilizadores.push(novoUser);
    salvarUtilizadores(utilizadores);
    return { ok: true, utilizador: novoUser };
  }

  function badgeEstado(estado) {
    const norm = estado.toLowerCase();
    let classe = "pendente";
    if (norm === "confirmada" || norm === "disponível" || norm === "disponivel" || norm === "admin") {
      classe = "confirmada";
    }
    if (norm === "cancelada" || norm === "rejeitada" || norm === "indisponível" || norm === "indisponivel") {
      classe = "cancelada";
    }
    return `<span class="badge ${classe}">${estado}</span>`;
  }

  function renderPainelConta(atual) {
    const main = document.querySelector("main");
    if (!main) return;

    let painel = document.getElementById("painel-conta");
    if (!painel) {
      painel = document.createElement("section");
      painel.id = "painel-conta";
      painel.className = "box";
      painel.style.display = "none";
      painel.style.marginBottom = "20px";
      main.prepend(painel);
    }

    if (atual) {
      const reservasDoUser = getReservas().filter((r) => r.utilizadorId === atual.id).length;
      painel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
          <h2 style="margin:0;">O Meu Perfil</h2>
          <button type="button" id="btn-fechar-conta" style="background:#64748b; padding:5px 10px; font-size:0.82rem;">Fechar</button>
        </div>
        <div style="margin-top:10px; font-size:0.95rem;">
          <p><strong>ID:</strong> ${atual.id}</p>
          <p><strong>Nome:</strong> ${atual.nome}</p>
          <p><strong>Email:</strong> ${atual.email}</p>
          <p><strong>Perfil:</strong> ${badgeEstado(atual.perfil)}</p>
          <p><strong>Total de reservas associadas:</strong> ${reservasDoUser}</p>
        </div>
      `;
      document.getElementById("btn-fechar-conta").addEventListener("click", () => {
        painel.style.display = "none";
      });
    } else {
      painel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
          <h2 style="margin:0;">Registar Novo Utilizador</h2>
          <button type="button" id="btn-fechar-conta" style="background:#64748b; padding:5px 10px; font-size:0.82rem;">Fechar</button>
        </div>
        <form id="form-registo" novalidate style="margin-top:12px;">
          <div class="form-grid">
            <div>
              <label for="reg-nome">Nome</label>
              <input id="reg-nome" type="text" placeholder="Ex.: Diogo Santos" />
            </div>
            <div>
              <label for="reg-email">Email</label>
              <input id="reg-email" type="text" inputmode="email" placeholder="diogo@email.pt" />
            </div>
            <div>
              <label for="reg-pass">Password</label>
              <input id="reg-pass" type="password" placeholder="Mínimo 4 caracteres" />
            </div>
          </div>
          <button type="submit" id="btn-criar-conta" style="background:#15803d;">Criar Conta</button>
          <p id="reg-feedback" style="margin-top:8px; font-weight:bold;"></p>
        </form>
      `;

      document.getElementById("btn-fechar-conta").addEventListener("click", () => {
        painel.style.display = "none";
      });

      document.getElementById("form-registo").addEventListener("submit", (e) => {
        e.preventDefault();
        const fb = document.getElementById("reg-feedback");
        const nome = document.getElementById("reg-nome").value;
        const email = document.getElementById("reg-email").value;
        const pass = document.getElementById("reg-pass").value;

        const res = registarUtilizador(nome, email, pass);
        if (!res.ok) {
          fb.style.color = "#b91c1c";
          fb.textContent = res.erro;
          return;
        }

        fb.style.color = "#15803d";
        fb.textContent = "Conta criada com sucesso! A iniciar sessão...";
        setUtilizadorAtual(res.utilizador.id);
        setTimeout(() => location.reload(), 300);
      });
    }
  }

  function renderBarraLogin() {
    const header = document.querySelector("header");
    if (!header) return;

    let barra = document.getElementById("barra-sessao");
    if (!barra) {
      barra = document.createElement("div");
      barra.id = "barra-sessao";
      barra.style.width = "100%";
      barra.style.borderTop = "1px solid rgba(255,255,255,0.2)";
      barra.style.paddingTop = "10px";
      barra.style.marginTop = "4px";
      barra.style.display = "flex";
      barra.style.justifyContent = "space-between";
      barra.style.alignItems = "center";
      barra.style.flexWrap = "wrap";
      barra.style.gap = "8px";
      barra.style.fontSize = "0.9rem";
      header.appendChild(barra);
    }

    const atual = getUtilizadorAtual();
    const utilizadores = getUtilizadores();
    renderPainelConta(atual);

    if (atual) {
      barra.innerHTML = `
        <span>Sessão ativa: <strong>${atual.nome}</strong> (${atual.perfil})</span>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <button type="button" id="btn-ver-perfil" style="background:#2563eb; padding:5px 10px; font-size:0.82rem;">Ver Perfil</button>
          <button type="button" id="btn-logout" style="background:#dc2626; padding:5px 10px; font-size:0.82rem;">Terminar Sessão</button>
          <button type="button" id="btn-reset-demo" style="background:#475569; padding:5px 10px; font-size:0.82rem;">Repor Dados Demo</button>
        </div>
      `;

      document.getElementById("btn-ver-perfil").addEventListener("click", () => {
        const painel = document.getElementById("painel-conta");
        if (painel) {
          painel.style.display = painel.style.display === "none" ? "block" : "none";
        }
      });

      document.getElementById("btn-logout").addEventListener("click", () => {
        setUtilizadorAtual(null);
        location.reload();
      });

      document.getElementById("btn-reset-demo").addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEYS.UTILIZADORES);
        localStorage.removeItem(STORAGE_KEYS.ESPACOS);
        localStorage.removeItem(STORAGE_KEYS.RESERVAS);
        inicializarDados();
        location.reload();
      });
    } else {
      const opcoes = utilizadores
        .map((u) => `<option value="${u.email}">${u.nome} (${u.perfil}) — ${u.email}</option>`)
        .join("");

      barra.innerHTML = `
        <form id="form-login-rapido" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <label for="login-email" style="margin:0; color:#fff;">Entrar como:</label>
          <select id="login-email" style="width:auto; padding:5px 8px; font-size:0.85rem;">
            ${opcoes}
          </select>
          <input id="login-pass" type="password" placeholder="Password (ex: 1234 ou admin123)" style="width:210px; padding:5px 8px; font-size:0.85rem;" />
          <button type="submit" style="background:#16a34a; padding:5px 12px; font-size:0.85rem;">Login</button>
          <button type="button" id="btn-abrir-registo" style="background:#0284c7; padding:5px 12px; font-size:0.85rem;">Registar</button>
          <span id="login-erro" style="color:#fecaca; font-weight:bold;"></span>
        </form>
      `;

      document.getElementById("btn-abrir-registo").addEventListener("click", () => {
        const painel = document.getElementById("painel-conta");
        if (painel) {
          painel.style.display = painel.style.display === "none" ? "block" : "none";
        }
      });

      document.getElementById("form-login-rapido").addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("login-email").value;
        const pass = document.getElementById("login-pass").value;
        const user = getUtilizadores().find((u) => u.email === email && u.password === pass);

        if (!user) {
          document.getElementById("login-erro").textContent = "Password incorreta (dica: 1234 ou admin123).";
          return;
        }

        setUtilizadorAtual(user.id);
        location.reload();
      });
    }
  }

  // Página 1: index.html (Listar + Adicionar, Alterar e Remover espaços para ADMIN)
  function initPaginaEspacos() {
    const grid = document.querySelector(".grid");
    const main = document.querySelector("main");
    if (!grid || !main) return;

    const atual = getUtilizadorAtual();
    const isAdmin = Boolean(atual && atual.perfil === "ADMIN");

    let gestorBox = document.getElementById("gestao-espacos-admin");
    if (isAdmin && !gestorBox) {
      gestorBox = document.createElement("section");
      gestorBox.id = "gestao-espacos-admin";
      gestorBox.className = "box";
      gestorBox.style.marginBottom = "24px";
      gestorBox.innerHTML = `
        <h2 style="margin-bottom:10px;">Gerir Espaços (Administrador)</h2>
        <form id="form-espaco">
          <input id="esp-id" type="hidden" />
          <div class="form-grid">
            <div>
              <label for="esp-nome">Nome do Espaço</label>
              <input id="esp-nome" type="text" placeholder="Ex.: Pavilhão Central" required />
            </div>
            <div>
              <label for="esp-tipo">Tipo</label>
              <input id="esp-tipo" type="text" placeholder="Ex.: Pavilhão" required />
            </div>
            <div>
              <label for="esp-local">Localização</label>
              <input id="esp-local" type="text" placeholder="Ex.: Zona Central" required />
            </div>
            <div>
              <label for="esp-cap">Capacidade</label>
              <input id="esp-cap" type="number" min="1" value="10" required />
            </div>
            <div>
              <label for="esp-estado">Estado</label>
              <select id="esp-estado">
                <option value="Disponível">Disponível</option>
                <option value="Indisponível">Indisponível</option>
              </select>
            </div>
            <div>
              <label for="esp-eq-nome">Equipamento (opcional)</label>
              <input id="esp-eq-nome" type="text" placeholder="Ex.: Tabelas de Basquetebol" />
            </div>
            <div>
              <label for="esp-eq-qtd">Qtd. Equipamento</label>
              <input id="esp-eq-qtd" type="number" min="0" value="2" />
            </div>
            <div>
              <label for="esp-eq-estado">Estado Equipamento</label>
              <input id="esp-eq-estado" type="text" value="Bom" />
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="submit" id="btn-guardar-espaco" style="background:#15803d;">Adicionar Espaço</button>
            <button type="button" id="btn-cancelar-edicao-espaco" style="background:#64748b; display:none;">Cancelar Edição</button>
          </div>
          <p id="esp-feedback" style="margin-top:8px; font-weight:bold;"></p>
        </form>
      `;
      main.insertBefore(gestorBox, grid);
    }

    function renderGridEspacos() {
      const espacos = getEspacos();
      if (espacos.length === 0) {
        grid.innerHTML = `<div class="box"><p>Não existem espaços registados.</p></div>`;
        return;
      }

      grid.innerHTML = espacos
        .map(
          (e) => `
        <div class="card">
          <h3>${e.nome}</h3>
          <p class="meta">${e.tipo} · ${e.localizacao} · Cap.: ${e.capacidade}</p>
          ${badgeEstado(e.estado)}
          <ul class="equipamentos">
            ${
              e.equipamentos && e.equipamentos.length > 0
                ? e.equipamentos.map((eq) => `<li>${eq.nome} (${eq.quantidade}) — ${eq.estado}</li>`).join("")
                : `<li>Sem equipamentos registados</li>`
            }
          </ul>
          ${
            isAdmin
              ? `<div style="margin-top:12px; display:flex; gap:8px;">
                   <button type="button" class="btn-editar-espaco" data-id="${e.id}" style="background:#2563eb; padding:5px 10px; font-size:0.82rem;">Alterar</button>
                   <button type="button" class="rejeitar btn-remover-espaco" data-id="${e.id}" style="padding:5px 10px; font-size:0.82rem;">Remover</button>
                 </div>`
              : ""
          }
        </div>
      `
        )
        .join("");

      if (!isAdmin) return;

      grid.querySelectorAll(".btn-editar-espaco").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.getAttribute("data-id"));
          const esp = getEspacos().find((x) => x.id === id);
          if (!esp) return;

          const eqPrincipal = esp.equipamentos && esp.equipamentos.length > 0 ? esp.equipamentos[0] : null;

          document.getElementById("esp-id").value = String(esp.id);
          document.getElementById("esp-nome").value = esp.nome;
          document.getElementById("esp-tipo").value = esp.tipo;
          document.getElementById("esp-local").value = esp.localizacao;
          document.getElementById("esp-cap").value = String(esp.capacidade);
          document.getElementById("esp-estado").value = esp.estado === "Indisponível" ? "Indisponível" : "Disponível";

          document.getElementById("esp-eq-nome").value = eqPrincipal ? eqPrincipal.nome : "";
          document.getElementById("esp-eq-qtd").value = eqPrincipal ? String(eqPrincipal.quantidade) : "1";
          document.getElementById("esp-eq-estado").value = eqPrincipal ? eqPrincipal.estado : "Bom";

          document.getElementById("btn-guardar-espaco").textContent = "Guardar Alterações";
          document.getElementById("btn-cancelar-edicao-espaco").style.display = "inline-block";
          document.getElementById("esp-nome").focus();
        });
      });

      grid.querySelectorAll(".btn-remover-espaco").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.getAttribute("data-id"));
          const novaLista = getEspacos().filter((x) => x.id !== id);
          salvarEspacos(novaLista);
          renderGridEspacos();
        });
      });
    }

    if (isAdmin) {
      const formEsp = document.getElementById("form-espaco");
      const btnCancelarEd = document.getElementById("btn-cancelar-edicao-espaco");

      function resetFormEspaco() {
        formEsp.reset();
        document.getElementById("esp-id").value = "";
        document.getElementById("esp-cap").value = "10";
        document.getElementById("esp-eq-qtd").value = "2";
        document.getElementById("esp-eq-estado").value = "Bom";
        document.getElementById("btn-guardar-espaco").textContent = "Adicionar Espaço";
        btnCancelarEd.style.display = "none";
      }

      btnCancelarEd.addEventListener("click", () => {
        resetFormEspaco();
        document.getElementById("esp-feedback").textContent = "";
      });

      formEsp.addEventListener("submit", (e) => {
        e.preventDefault();
        const fb = document.getElementById("esp-feedback");
        const idEdit = Number(document.getElementById("esp-id").value || 0);
        const nome = document.getElementById("esp-nome").value.trim();
        const tipo = document.getElementById("esp-tipo").value.trim();
        const localizacao = document.getElementById("esp-local").value.trim();
        const capacidade = Number(document.getElementById("esp-cap").value);
        const estado = document.getElementById("esp-estado").value;
        const eqNome = document.getElementById("esp-eq-nome").value.trim();
        const eqQtdRaw = Number(document.getElementById("esp-eq-qtd").value);
        const eqQtd = Number.isFinite(eqQtdRaw) && eqQtdRaw >= 0 ? eqQtdRaw : 1;
        const eqEstado = document.getElementById("esp-eq-estado").value.trim() || "Bom";

        if (!nome || !tipo || !localizacao || !Number.isFinite(capacidade) || capacidade < 1) {
          fb.style.color = "#b91c1c";
          fb.textContent = "Preenche todos os campos obrigatórios com valores válidos.";
          return;
        }

        const lista = getEspacos();
        const duplicado = lista.some(
          (x) => x.nome.toLowerCase() === nome.toLowerCase() && x.id !== idEdit
        );
        if (duplicado) {
          fb.style.color = "#b91c1c";
          fb.textContent = "Já existe outro espaço com esse nome.";
          return;
        }

        if (idEdit > 0) {
          const alvo = lista.find((x) => x.id === idEdit);
          if (alvo) {
            alvo.nome = nome;
            alvo.tipo = tipo;
            alvo.localizacao = localizacao;
            alvo.capacidade = capacidade;
            alvo.estado = estado;
            alvo.equipamentos = alvo.equipamentos || [];

            if (eqNome) {
              const existente = alvo.equipamentos.find(
                (q) => q.nome.toLowerCase() === eqNome.toLowerCase()
              );
              if (existente) {
                existente.nome = eqNome;
                existente.quantidade = eqQtd;
                existente.estado = eqEstado;
              } else if (alvo.equipamentos.length === 1) {
                alvo.equipamentos[0].nome = eqNome;
                alvo.equipamentos[0].quantidade = eqQtd;
                alvo.equipamentos[0].estado = eqEstado;
              } else {
                const maxEqId = alvo.equipamentos.reduce((m, q) => (q.id > m ? q.id : m), 100);
                alvo.equipamentos.push({
                  id: maxEqId + 1,
                  nome: eqNome,
                  quantidade: eqQtd,
                  estado: eqEstado
                });
              }
            }
          }
          salvarEspacos(lista);
          fb.style.color = "#15803d";
          fb.textContent = `Espaço "${nome}" atualizado com sucesso.`;
        } else {
          const novoId = lista.length > 0 ? Math.max(...lista.map((x) => x.id)) + 1 : 1;
          const equipamentos = eqNome
            ? [{ id: novoId * 100 + 1, nome: eqNome, quantidade: eqQtd, estado: eqEstado }]
            : [];
          lista.push({
            id: novoId,
            nome,
            tipo,
            localizacao,
            capacidade,
            estado,
            equipamentos
          });
          salvarEspacos(lista);
          fb.style.color = "#15803d";
          fb.textContent = `Espaço "${nome}" adicionado com sucesso.`;
        }

        resetFormEspaco();
        renderGridEspacos();
      });
    }

    renderGridEspacos();
  }

  function initPaginaReservas() {
    const form = document.querySelector("main form");
    const tbody = document.querySelector("main table tbody");
    if (!form || !tbody) return;

    const selectEspaco = document.getElementById("espaco");
    const inputData = document.getElementById("data");
    const inputInicio = document.getElementById("inicio");
    const inputFim = document.getElementById("fim");

    const espacos = getEspacos();
    selectEspaco.innerHTML = espacos.map((e) => `<option value="${e.id}">${e.nome}</option>`).join("");

    if (!inputData.value) {
      const amanha = new Date();
      amanha.setDate(amanha.getDate() + 1);
      inputData.value = amanha.toISOString().split("T")[0];
    }

    let msgBox = document.getElementById("reserva-feedback");
    if (!msgBox) {
      msgBox = document.createElement("p");
      msgBox.id = "reserva-feedback";
      msgBox.style.marginTop = "10px";
      msgBox.style.fontWeight = "bold";
      form.appendChild(msgBox);
    }

    function renderTabelaReservas() {
      const atual = getUtilizadorAtual();
      const todas = getReservas();
      const visiveis = atual && atual.perfil !== "ADMIN"
        ? todas.filter((r) => r.utilizadorId === atual.id)
        : todas;

      if (visiveis.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5">Sem reservas registadas para este utilizador.</td></tr>`;
        return;
      }

      tbody.innerHTML = visiveis
        .map(
          (r) => `
        <tr>
          <td>${r.id}</td>
          <td>${r.espacoNome}</td>
          <td>${r.data}</td>
          <td>${r.horaInicio} - ${r.horaFim}</td>
          <td>
            ${badgeEstado(r.estado)}
            ${
              atual && r.utilizadorId === atual.id && r.estado === "Pendente"
                ? `<button type="button" class="rejeitar btn-cancelar-user" data-id="${r.id}" style="margin-left:8px; padding:3px 8px; font-size:0.78rem;">Cancelar</button>`
                : ""
            }
          </td>
        </tr>
      `
        )
        .join("");

      tbody.querySelectorAll(".btn-cancelar-user").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.getAttribute("data-id"));
          const lista = getReservas();
          const item = lista.find((r) => r.id === id);
          if (item) {
            item.estado = "Cancelada";
            salvarReservas(lista);
            renderTabelaReservas();
          }
        });
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      msgBox.style.color = "#b91c1c";

      const atual = getUtilizadorAtual();
      if (!atual) {
        msgBox.textContent = "Faz login no topo da página antes de pedir uma reserva.";
        return;
      }

      const espacoId = Number(selectEspaco.value);
      const espacoObj = getEspacos().find((sp) => sp.id === espacoId);
      const data = inputData.value;
      const horaInicio = inputInicio.value;
      const horaFim = inputFim.value;

      if (!espacoObj) {
        msgBox.textContent = "Espaço selecionado inválido.";
        return;
      }

      if (espacoObj.estado && espacoObj.estado.toLowerCase().includes("indispon")) {
        msgBox.textContent = "Este espaço encontra-se indisponível para reservas.";
        return;
      }

      if (!data || !horaInicio || !horaFim) {
        msgBox.textContent = "Preenche a data, hora de início e hora de fim.";
        return;
      }

      if (horaFim <= horaInicio) {
        msgBox.textContent = "A hora de fim deve ser posterior à hora de início.";
        return;
      }

      const reservas = getReservas();
      const conflito = reservas.some(
        (r) =>
          r.espacoId === espacoId &&
          r.data === data &&
          r.estado !== "Cancelada" &&
          horaInicio < r.horaFim &&
          horaFim > r.horaInicio
      );

      if (conflito) {
        msgBox.textContent = "Conflito: Já existe uma reserva ativa para esse espaço nesse horário.";
        return;
      }

      const novoId = reservas.length > 0 ? Math.max(...reservas.map((r) => r.id)) + 1 : 1;
      reservas.push({
        id: novoId,
        utilizadorId: atual.id,
        utilizadorNome: atual.nome,
        espacoId: espacoObj.id,
        espacoNome: espacoObj.nome,
        data,
        horaInicio,
        horaFim,
        estado: "Pendente"
      });

      salvarReservas(reservas);
      msgBox.style.color = "#15803d";
      msgBox.textContent = `Reserva #${novoId} criada com sucesso (estado: Pendente).`;
      renderTabelaReservas();
    });

    renderTabelaReservas();
  }

  function initPaginaAdmin() {
    const main = document.querySelector("main");
    const tbody = document.querySelector("main table tbody");
    if (!main || !tbody) return;

    const atual = getUtilizadorAtual();
    if (!atual || atual.perfil !== "ADMIN") {
      main.innerHTML = `
        <div class="box">
          <h2>Acesso Restrito</h2>
          <p>Apenas utilizadores com perfil <strong>ADMIN</strong> podem aceder ao painel de administração.</p>
          <p style="margin-top:8px;">Faz login no topo como <strong>Maria Admin</strong> (password: <code>admin123</code>).</p>
        </div>
      `;
      return;
    }

    function renderTabelaAdmin() {
      const reservas = getReservas();
      if (reservas.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6">Não existem reservas registadas.</td></tr>`;
        return;
      }

      tbody.innerHTML = reservas
        .map(
          (r) => `
        <tr>
          <td>${r.id}</td>
          <td>${r.utilizadorNome}</td>
          <td>${r.espacoNome}</td>
          <td>${r.data} · ${r.horaInicio} - ${r.horaFim}</td>
          <td>${badgeEstado(r.estado)}</td>
          <td>
            <button type="button" class="aprovar" data-id="${r.id}">Aprovar</button>
            <button type="button" class="rejeitar" data-id="${r.id}">Rejeitar</button>
          </td>
        </tr>
      `
        )
        .join("");

      tbody.querySelectorAll("button.aprovar").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.getAttribute("data-id"));
          const lista = getReservas();
          const res = lista.find((r) => r.id === id);
          if (res) {
            res.estado = "Confirmada";
            salvarReservas(lista);
            renderTabelaAdmin();
          }
        });
      });

      tbody.querySelectorAll("button.rejeitar").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.getAttribute("data-id"));
          const lista = getReservas();
          const res = lista.find((r) => r.id === id);
          if (res) {
            res.estado = "Cancelada";
            salvarReservas(lista);
            renderTabelaAdmin();
          }
        });
      });
    }

    renderTabelaAdmin();
  }

  document.addEventListener("DOMContentLoaded", () => {
    inicializarDados();
    renderBarraLogin();

    const path = window.location.pathname.toLowerCase();
    if (path.endsWith("admin.html")) {
      initPaginaAdmin();
    } else if (path.endsWith("reservas.html")) {
      initPaginaReservas();
    } else {
      initPaginaEspacos();
    }
  });
})();