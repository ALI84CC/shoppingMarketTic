import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import ProductService from '../services/product.service';

export default function Admin() {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const email = 'alison84cc@gmail.com';
  const loggedEmail = user?.user?.email || user?.email;

  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [imagem, setImagem] = useState('');
  const [msg, setMsg] = useState('');

  if (!loggedEmail || loggedEmail !== email) {
    return <Navigate to="/login" />;
  }

  async function handleSalvar(e: any) {
    e.preventDefault();
    try {
      await ProductService.create({
        id: Date.now(),
        nome: nome,
        descricao: descricao,
        preco: Number(preco.replace(',', '.')),
        quantidade: Number(quantidade),
        categoria: categoria,
        imagem: imagem,
      });
      setMsg('Produto salvo!');
      setNome('');
      setPreco('');
      setDescricao('');
      setCategoria('');
      setQuantidade('');
      setImagem('');
    } catch (err: any) {
      setMsg('Erro: ' + err.message);
    }
  }
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-100">
      <h1 className="mb-6 text-3xl font-bold">Admin</h1>
      <form
        onSubmit={handleSalvar}
        className="w-full max-w-md rounded bg-white p-6 shadow-md"
      >
        <div className="mb-4">
          <label htmlFor="nome" className="mb-2 block font-bold text-gray-700">
            Nome:
          </label>
          <input
            type="text"
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="w-full rounded border px-3 py-2"
          />
        </div>
        <div className="mb-4">
          <label htmlFor="preco" className="mb-2 block font-bold text-gray-700">
            Preço:
          </label>
          <input
            type="text"
            id="preco"
            value={preco}
            onChange={(e) => setPreco(e.target.value)}
            className="w-full rounded border px-3 py-2"
          />
        </div>
        <div className="mb-4">
          <label
            htmlFor="descricao"
            className="mb-2 block font-bold text-gray-700"
          >
            Descrição:
          </label>
          <textarea
            id="descricao"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            className="w-full rounded border px-3 py-2"
          ></textarea>
        </div>
        <div className="mb-4">
          <label
            htmlFor="categoria"
            className="mb-2 block font-bold text-gray-700"
          >
            Categoria:
          </label>
          <input
            type="text"
            id="categoria"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="w-full rounded border px-3 py-2"
          />
        </div>
        <div className="mb-4">
          <label
            htmlFor="quantidade"
            className="mb-2 block font-bold text-gray-700"
          >
            Quantidade:
          </label>
          <input
            type="text"
            id="quantidade"
            value={quantidade}
            onChange={(e) => setQuantidade(e.target.value)}
            className="w-full rounded border px-3 py-2"
          />
        </div>
        <div className="mb-4">
          <label
            htmlFor="imagem"
            className="mb-2 block font-bold text-gray-700"
          >
            Imagem:
          </label>
          <input
            type="text"
            id="imagem"
            value={imagem}
            onChange={(e) => setImagem(e.target.value)}
            className="w-full rounded border px-3 py-2"
          />
        </div>
        <button
          type="submit"
          className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
        >
          Salvar
        </button>
      </form>
      {msg && <p className="mt-4 text-green-500">{msg}</p>}
    </div>
  );
}
