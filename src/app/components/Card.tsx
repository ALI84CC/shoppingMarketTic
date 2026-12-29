import Button from './Button';
import type { ProductProps } from '../interfaces/Product.ts';
import { useShoppingList } from '../contexts/ShoppingCart.tsx';

interface CardProps {
  item: ProductProps;
  onClick?: () => void;
}

const Card = ({ item, onClick }: CardProps) => {
  const { addProduct } = useShoppingList();

  const precoFormatado = Number(item.preco).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  return (
    <div
      onClick={onClick}
      className="group flex w-full cursor-pointer flex-col justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl"
    >
      <div className="flex h-40 w-full items-center justify-center overflow-hidden rounded-lg bg-gray-50 p-4">
        <img
          src={item.imagem}
          alt={item.nome}
          className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-110"
        />
      </div>

      {/* 2. Área de Textos padronizada */}
      <div className="mt-3 flex flex-1 flex-col text-left">
        <h3
          title={item.nome}
          className="!text-gray-800! group-hover:!text-blue-600! truncate text-sm font-bold capitalize transition-colors duration-300"
        >
          {item.nome.replaceAll('-', ' ')}
        </h3>

        {/* Altura fixa de 2 linhas (h-8 ou h-9) para alinhar todos os preços */}
        <p className="!text-gray-500! mt-1 line-clamp-2 h-10 text-xs leading-relaxed">
          {item.descricao}
        </p>

        <div className="!text-gray-900! mt-3 text-base font-extrabold">
          {precoFormatado}
        </div>
      </div>

      {/* 3. Botão sempre na base */}
      <Button
        className="mt-3 w-full py-2 text-xs font-semibold tracking-wide"
        variant="primary"
        onClick={(e) => {
          e.stopPropagation();
          addProduct(item);
        }}
      >
        Adicionar ao carrinho
      </Button>
    </div>
  );
};

export default Card;
