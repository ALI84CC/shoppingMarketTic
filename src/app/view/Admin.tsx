import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import ProductService from '../services/product.service';
import { supabase } from '../../lib/supabase';

export default function Admin() {
  const [loggedEmail, setLoggedEmail] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setLoggedEmail(data.session?.user?.email ?? null);
      setChecking(false);
    });
  }, []);

  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [imagem, setImagem] = useState('');
  const [msg, setMsg] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [products, setProducts] = useState<any[]>([]);

  async function carregar() {
    const lista = await ProductService.findAll('');
    setProducts(lista);
  }

  useEffect(() => {
    carregar();
  }, []);

  async function handleDelete(id: number) {
    const confirmou = window.confirm(
      'Tem certeza que deseja excluir este produto?',
    );
    if (!confirmou) return;
    try {
      await ProductService.remove(id);
      setMsg('Produto apagado!');
      carregar();
    } catch (err: any) {
      setMsg('Erro: ' + err.message);
    }
  }

  function handleEditar(p: any) {
    setEditingId(p.id);
    setNome(p.nome);
    setPreco(String(p.preco));
    setDescricao(p.descricao);
    setCategoria(p.categoria);
    setQuantidade(String(p.quantidade));
    setImagem(p.imagem || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSalvar(e: any) {
    e.preventDefault();
    try {
      if (editingId) {
        await ProductService.update(editingId, {
          nome: nome,
          descricao: descricao,
          preco: Number(preco.replace(',', '.')),
          quantidade: Number(quantidade),
          categoria: categoria,
          imagem: imagem,
        });
        setMsg('Produto atualizado!');
        setEditingId(null);
      } else {
        await ProductService.create({
          nome: nome,
          descricao: descricao,
          preco: Number(preco.replace(',', '.')),
          quantidade: Number(quantidade),
          categoria: categoria,
          imagem: imagem,
        });
        setMsg('Produto salvo!');
      }
      setNome('');
      setPreco('');
      setDescricao('');
      setCategoria('');
      setQuantidade('');
      setImagem('');
      carregar();
    } catch (err: any) {
      setMsg('Erro: ' + err.message);
    }
  }

  async function handleImagem(e: any) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await ProductService.uploadImage(file);
      setImagem(url);
      setMsg('Imagem enviada!');
    } catch (err: any) {
      setMsg('Erro na imagem: ' + err.message);
    }
  }

  if (checking) return null;

  if (loggedEmail !== 'alison84cc@gmail.com') {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="mb-6 text-center text-3xl font-bold">Admin</h1>

      <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-2 lg:items-start">
        <div>
          <h2 className="mb-4 text-xl font-bold">Novo produto</h2>
          <form
            onSubmit={handleSalvar}
            className="w-full rounded bg-white p-6 shadow-md"
          >
            <div className="mb-4">
              <label
                htmlFor="nome"
                className="mb-2 block font-bold text-gray-700"
              >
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
              <label
                htmlFor="preco"
                className="mb-2 block font-bold text-gray-700"
              >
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
                type="file"
                id="imagem"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleImagem}
                className="w-full rounded border px-3 py-2"
              />
              {imagem && (
                <img
                  src={imagem}
                  alt="Preview"
                  className="mt-2 h-32 w-32 rounded object-cover"
                />
              )}
              <p className="mt-1 text-xs break-all text-gray-500">{imagem}</p>
            </div>
            <button
              type="submit"
              className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
            >
              {editingId ? 'Atualizar' : 'Salvar'}
            </button>
          </form>
          <p>{msg}</p>
        </div>

        <div>
          <h2 className="mb-4 text-xl font-bold">Produtos cadastrados</h2>
          {products.map((p: any) => (
            <div
              key={p.id}
              className="mb-2 flex items-center justify-between gap-2 rounded bg-white p-3 shadow"
            >
              <span>
                {p.nome} - R$ {p.preco}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEditar(p)}
                  className="rounded bg-green-500 px-4 py-2 text-white hover:bg-green-600"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="rounded bg-red-500 px-4 py-2 text-white hover:bg-red-600"
                >
                  Apagar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
