import { useState } from 'react';
import type { ProductProps } from '../interfaces/Product';
import { useShoppingList } from '../contexts/ShoppingCart';
import Button from './Button';

interface Props {
  product: ProductProps | null;
  onClose: () => void;
}

const ProductModal = ({ product, onClose }: Props) => {
  const { addProduct } = useShoppingList();
  const [qtd, setQtd] = useState(1);

  if (!product) return null;

  const preco = Number(product.preco).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative grid w-full max-w-2xl gap-6 rounded-2xl bg-white p-6 shadow-2xl md:grid-cols-2"
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-4 cursor-pointer text-2xl text-gray-500 hover:text-gray-800"
        >
          ×
        </button>

        <div className="flex h-64 items-center justify-center overflow-hidden rounded-lg bg-gray-50 p-4">
          <img
            src={product.imagem}
            alt={product.nome}
            className="h-full w-full object-contain"
          />
        </div>

        <div className="flex flex-col text-left">
          <h2 className="text-xl font-bold text-gray-800 capitalize">
            {product.nome.replaceAll('-', ' ')}
          </h2>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-500">
            {product.descricao}
          </p>
          <div className="mt-4 text-2xl font-extrabold text-gray-900">
            {preco}
          </div>

          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={() => setQtd(Math.max(1, qtd - 1))}
              className="h-9 w-9 cursor-pointer rounded border hover:bg-gray-100"
            >
              -
            </button>
            <span className="w-6 text-center font-medium">{qtd}</span>
            <button
              onClick={() => setQtd(qtd + 1)}
              className="h-9 w-9 cursor-pointer rounded border hover:bg-gray-100"
            >
              +
            </button>
          </div>

          <Button
            className="mt-4 w-full py-2.5 text-sm font-semibold"
            variant="primary"
            onClick={() => {
              addProduct(product, qtd);
              onClose();
            }}
          >
            Adicionar ao carrinho
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
