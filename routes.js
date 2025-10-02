import express from "express";
import sql from "./database.js";

const routes = express.Router();

// Listar todos os produtos
routes.get("/produtos", async (req, res) => {
  try {
    const produtos = await sql`SELECT * FROM PRODUTO ORDER BY id_produto`;
    res.status(200).json(produtos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// Cadastrar produto
routes.post("/produtos", async (req, res) => {
  const { nome_produto, descricao, preco, quant_estoque, categoria } = req.body;
  if (!nome_produto || preco === undefined || quant_estoque === undefined) {
    return res.status(400).json({ message: "Campos obrigatórios faltando" });
  }
  try {
    const result = await sql`
      INSERT INTO PRODUTO (nome_produto, descricao, preco, quant_estoque, categoria)
      VALUES (${nome_produto}, ${descricao}, ${preco}, ${quant_estoque}, ${categoria})
      RETURNING *`;
    res.status(201).json(result[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// Atualizar produto
routes.put("/produtos/:id", async (req, res) => {
  const { id } = req.params;
  const { nome_produto, descricao, preco, quant_estoque, categoria } = req.body;
  try {
    await sql`
      UPDATE PRODUTO
      SET nome_produto=${nome_produto},
          descricao=${descricao},
          preco=${preco},
          quant_estoque=${quant_estoque},
          categoria=${categoria}
      WHERE id_produto=${id}`;
    res.status(200).json({ message: "Produto atualizado" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// Excluir produto
routes.delete("/produtos/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await sql`DELETE FROM PRODUTO WHERE id_produto=${id}`;
    res.status(200).json({ message: "Produto excluído" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

export default routes;
