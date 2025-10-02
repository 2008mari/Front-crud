document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#formProduto");
  const mensagem = document.querySelector("#produtoMessage");
  const tabela = document.querySelector("#tabelaProdutos tbody");
  let editarId = null;

  buscarProdutos();

  // Cadastrar / Atualizar
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nome = document.querySelector("#nomeProduto").value.trim();
    const descricao = document.querySelector("#descProduto").value.trim();
    const preco = parseFloat(document.querySelector("#precoProduto").value);
    const quantidade = parseInt(document.querySelector("#qtdeProduto").value);
    const categoria = document.querySelector("#categoriaProduto").value.trim();

    if (!nome || isNaN(preco) || isNaN(quantidade)) {
      mensagem.style.color = "red";
      mensagem.textContent = "Preencha os campos obrigatórios corretamente!";
      return;
    }

    try {
      let res;
      if (editarId) {
        res = await fetch(`http://192.168.1.46:3000/produtos/${editarId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nome_produto: nome,
            descricao,
            preco,
            quant_estoque: quantidade,
            categoria,
          }),
        });
      } else {
        res = await fetch("http://192.168.1.46:3000/produtos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nome_produto: nome,
            descricao,
            preco,
            quant_estoque: quantidade,
            categoria,
          }),
        });
      }

      const data = await res.json().catch(() => null);

      if (res.ok) {
        mensagem.style.color = "green";
        mensagem.textContent = editarId
          ? "Produto atualizado com sucesso!"
          : "Produto cadastrado com sucesso!";
        form.reset();
        editarId = null;
        document.querySelector("#btnCadastrar").textContent = "Cadastrar Produto";
        buscarProdutos();
      } else {
        mensagem.style.color = "red";
        mensagem.textContent = (data && data.message) || "Erro na operação.";
      }
    } catch (err) {
      console.error(err);
      mensagem.style.color = "red";
      mensagem.textContent = "Erro de comunicação com o servidor.";
    }
  });

  // Buscar produtos
  async function buscarProdutos() {
    tabela.innerHTML = "<tr><td colspan='6'>Carregando...</td></tr>";
    try {
      const res = await fetch("http://192.168.1.46:3000/produtos");
      const produtos = await res.json().catch(() => []);

      tabela.innerHTML = "";
      produtos.forEach((prod) => {
        const tr = document.createElement("tr");
        [prod.nome_produto, prod.descricao || "", prod.preco ?? "", prod.quant_estoque ?? "", prod.categoria || ""]
          .forEach((val) => {
            const td = document.createElement("td");
            td.textContent = val;
            tr.appendChild(td);
          });

        const tdAcoes = document.createElement("td");
        const btnEditar = document.createElement("button");
        btnEditar.textContent = "✏️";
        btnEditar.onclick = () => editarProduto(prod.id_produto);

        const btnExcluir = document.createElement("button");
        btnExcluir.textContent = "🗑️";
        btnExcluir.onclick = () => excluirProduto(prod.id_produto);

        tdAcoes.appendChild(btnEditar);
        tdAcoes.appendChild(btnExcluir);
        tr.appendChild(tdAcoes);

        tabela.appendChild(tr);
      });

      if (produtos.length === 0) {
        tabela.innerHTML = "<tr><td colspan='6'>Nenhum produto cadastrado.</td></tr>";
      }
    } catch (err) {
      console.error(err);
      tabela.innerHTML = "<tr><td colspan='6'>Erro ao carregar produtos.</td></tr>";
    }
  }

  // Editar produto
  window.editarProduto = async (id) => {
    try {
      const res = await fetch("http://192.168.1.46:3000/produtos");
      const produtos = await res.json();
      const prod = produtos.find((p) => p.id_produto === id);
      if (!prod) return alert("Produto não encontrado.");

      document.querySelector("#nomeProduto").value = prod.nome_produto;
      document.querySelector("#descProduto").value = prod.descricao || "";
      document.querySelector("#precoProduto").value = prod.preco ?? "";
      document.querySelector("#qtdeProduto").value = prod.quant_estoque ?? "";
      document.querySelector("#categoriaProduto").value = prod.categoria || "";
      document.querySelector("#btnCadastrar").textContent = "Atualizar Produto";
      editarId = id;
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
      alert("Erro ao carregar produto para edição.");
    }
  };

  // Excluir produto
  window.excluirProduto = async (id) => {
    if (!confirm("Deseja realmente excluir este produto?")) return;
    try {
      const res = await fetch(`http://192.168.1.46:3000/produtos/${id}`, { method: "DELETE" });
      if (res.ok) buscarProdutos();
      else alert("Erro ao excluir produto.");
    } catch (err) {
      console.error(err);
      alert("Erro de comunicação com o servidor.");
    }
  };
});
