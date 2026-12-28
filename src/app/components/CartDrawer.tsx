import { Link } from 'react-router-dom';
import { useShoppingList } from '../contexts/ShoppingCart';

const CartDrawer = () => {
  const {
    items,
    totalSumAmount,
    isCartOpen,
    closeCart,
    addProduct,
    onDecrease,
    onRemove,
  } = useShoppingList();

  const formatar = (v: number) =>
    v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <>
      <div
        onClick={closeCart}
        className={`fixed inset-0 z-[60] bg-black/40 transition-opacity duration-300 ${
          isCartOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        className={`fixed top-0 right-0 z-[70] flex h-full w-full max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="text-lg font-bold text-gray-800">Seu carrinho</h2>
          <button
            onClick={closeCart}
            className="cursor-pointer text-2xl text-gray-500 hover:text-gray-800"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <p className="text-sm text-gray-500">Carrinho vazio.</p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="mb-4 flex gap-3 border-b border-gray-100 pb-4"
              >
                <img
                  src={item.product.imagem}
                  alt={item.product.nome}
                  className="h-16 w-16 rounded bg-gray-50 object-contain p-1"
                />
                <div className="flex flex-1 flex-col">
                  <span className="text-sm font-semibold text-gray-800 capitalize">
                    {item.product.nome.replaceAll('-', ' ')}
                  </span>
                  <span className="text-sm font-bold text-green-600">
                    {formatar(item.amount)}
                  </span>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      onClick={() => onDecrease(item.id)}
                      className="h-7 w-7 cursor-pointer rounded border hover:bg-gray-100"
                    >
                      -
                    </button>
                    <span className="text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => addProduct(item.product)}
                      className="h-7 w-7 cursor-pointer rounded border hover:bg-gray-100"
                    >
                      +
                    </button>
                    <button
                      onClick={() => onRemove(item.id)}
                      className="ml-auto cursor-pointer text-xs font-semibold text-red-500 hover:underline"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t p-4">
          <div className="mb-3 flex justify-between text-base font-bold text-gray-800">
            <span>Subtotal</span>
            <span>{formatar(totalSumAmount)}</span>
          </div>
          <Link
            to="/shopping-cart"
            onClick={closeCart}
            className="block w-full rounded-lg bg-blue-500 py-2.5 text-center font-medium text-white hover:bg-blue-600"
          >
            Finalizar compra
          </Link>
          <button
            onClick={closeCart}
            className="mt-2 w-full cursor-pointer py-2 text-sm font-semibold text-gray-600 hover:text-blue-500"
          >
            Continuar comprando
          </button>
        </div>
      </aside>
    </>
  );
};

export default CartDrawer;
