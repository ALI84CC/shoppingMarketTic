import { supabase } from '../../lib/supabase';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { ProductProps } from '../interfaces/Product';

interface ShoppingListProviderProps {
  children: ReactNode;
}

export interface ListItem {
  id: number;
  product: ProductProps;
  quantity: number;
  amount: number;
}

export interface ShoppingCartListContextData {
  items: ListItem[];
  totalSumAmount: number;
  totalQtd: number;
  isOrderCompleted: boolean;
  lastOrderTotal: number;
  addProduct: (product: ProductProps) => void;
  onRemove: (id: number) => void;
  onDecrease: (id: number) => void;
  cleanCart: () => void;
  finishOrder: () => void;
  resetOrder: () => void;
}

type ShoppingListItem = {
  id: number;
  product: ProductProps;
  quantity: number;
  amount: number;
};

const ShoppingListContext = createContext<
  ShoppingCartListContextData | undefined
>(undefined);

const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);

useEffect(() => {
  const loadCart = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('cart_items')
      .select('quantity, product_id, products(*)')
      .eq('user_id', user.id);

    if (error) {
      console.log('Erro ao carregar carrinho', error);
      return;
    }

    // Transforma o que veio do banco no formato que seu carrinho já usa
    const loaded = data.map((item: any) => ({
      id: item.product_id,
      product: item.products,
      quantity: item.quantity,
      amount: item.products.preco * item.quantity,
    }));

    setShoppingList(loaded);
  };

  loadCart();
}, []);

const STORAGE_KEY = 'shoppingMarketTic-cart';

export const ShoppingListProvider = ({
  children,
}: ShoppingListProviderProps) => {
  const [shoppingList, setShoppingList] = useState<ListItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      return JSON.parse(saved);
    } catch {
      return [];
    }
  });

  // Atualiza o estado e o localStorage ao mesmo tempo
  const [isOrderCompleted, setIsOrderCompleted] = useState(false);
  const [lastOrderTotal, setLastOrderTotal] = useState(0);

  //Toda vez que shoppingList muda, salva no localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shoppingList));
  }, [shoppingList]);

  // 1. ADICIONAR PRODUTO
  const addProduct = async (product: ProductProps) => {
    setIsOrderCompleted(false);

    // 1. Descobre a quantidade nova antes de salvar
    const existingItem = shoppingList.find(
      (item) => Number(item.id) === Number(product.id),
    );
    const nextQuantity = existingItem ? existingItem.quantity + 1 : 1;

    // 2. Atualiza na tela, igual você já fazia
    setShoppingList((prevList) => {
      if (existingItem) {
        return prevList.map((item) => {
          if (Number(item.id) === Number(product.id)) {
            return {
              ...item,
              quantity: nextQuantity,
              amount: Number((nextQuantity * product.preco).toFixed(2)),
            };
          }
          return item;
        });
      }

      const valorPreco = product?.preco ?? 0;

      return [
        ...prevList,
        {
          id: product.id,
          product: product,
          quantity: 1,
          amount: Number(valorPreco.toFixed(2)),
        },
      ];
    });

    // 3. Salva no Supabase - igual seu product.service.ts faz
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('cart_items')
      .upsert(
        { user_id: user.id, product_id: product.id, quantity: nextQuantity },
        { onConflict: 'user_id,product_id' },
      );

    if (error) console.log('Erro ao salvar carrinho', error);
  };
  // 2. REMOVER PRODUTO TOTALMENTE
  const onRemove = (id: number) => {
    setShoppingList((prevList) =>
      prevList.filter((item) => Number(item.id) !== Number(id)),
    );
  };

  // 3. DIMINUIR QUANTIDADE
  const onDecrease = (id: number) => {
    setShoppingList((prevList) => {
      const existingItem = prevList.find(
        (item) => Number(item.id) === Number(id),
      );

      if (!existingItem) return prevList;

      if (existingItem.quantity <= 1) {
        return prevList.filter((item) => Number(item.id) !== Number(id));
      }

      return prevList.map((item) => {
        if (Number(item.id) === Number(id)) {
          const nextQuantity = item.quantity - 1;
          return {
            ...item,
            quantity: nextQuantity,
            amount: Number((nextQuantity * item.product.preco).toFixed(2)),
          };
        }
        return item;
      });
    });
  };

  const totalSumAmount = shoppingList.reduce((acc, item) => {
    const itemAmount = item.amount ?? 0;
    return Number((acc + itemAmount).toFixed(2));
  }, 0);

  const totalQtd = shoppingList.reduce((acc, item) => acc + item.quantity, 0);

  // 4. LIMPAR CARRINHO
  const cleanCart = () => {
    setShoppingList([]);
  };

  // 5. FINALIZAR COMPRA
  const finishOrder = () => {
    if (totalQtd === 0) return;
    setLastOrderTotal(totalSumAmount); // Salva o valor antes de limpar o carrinho
    setIsOrderCompleted(true);
    cleanCart();
  };

  // 6. RESETAR ESTADO DO CARD DE SUCESSO
  const resetOrder = () => {
    setIsOrderCompleted(false);
    setLastOrderTotal(0);
  };

  return (
    <ShoppingListContext.Provider
      value={{
        items: shoppingList,
        totalSumAmount,
        totalQtd,
        isOrderCompleted,
        lastOrderTotal,
        addProduct,
        onRemove,
        onDecrease,
        cleanCart,
        finishOrder,
        resetOrder,
      }}
    >
      {children}
    </ShoppingListContext.Provider>
  );
};

export const useShoppingList = (): ShoppingCartListContextData => {
  const context = useContext(ShoppingListContext);
  if (!context) {
    throw new Error(
      'useShoppingList must be used within a ShoppingListProvider',
    );
  }
  return context;
};
