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

const ShoppingListContext = createContext<
  ShoppingCartListContextData | undefined
>(undefined);

export const ShoppingListProvider = ({
  children,
}: ShoppingListProviderProps) => {
  // ÚNICO estado do carrinho. Começa vazio.
  const [shoppingList, setShoppingList] = useState<ListItem[]>([]);
  const [isOrderCompleted, setIsOrderCompleted] = useState(false);
  const [lastOrderTotal, setLastOrderTotal] = useState(0);

  // AO ABRIR O SITE: busca o carrinho no Supabase
  useEffect(() => {
    const loadCart = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('cart_items')
        .select('quantity, product_id, products(*)')
        .eq('user_id', user.id);

      if (!data) return;

      const loaded = data.map((item: any) => ({
        id: item.product_id,
        product: item.products,
        quantity: item.quantity,
        amount: Number((item.quantity * item.products.preco).toFixed(2)),
      }));

      setShoppingList(loaded);
    };

    loadCart();
  }, []);

  // 1. ADICIONAR PRODUTO
  const addProduct = async (product: ProductProps) => {
    setIsOrderCompleted(false);

    const existingItem = shoppingList.find(
      (item) => Number(item.id) === Number(product.id),
    );
    const nextQuantity = existingItem ? existingItem.quantity + 1 : 1;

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

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase
      .from('cart_items')
      .upsert(
        { user_id: user.id, product_id: product.id, quantity: nextQuantity },
        { onConflict: 'user_id,product_id' },
      );
  };

  // 2. REMOVER PRODUTO TOTALMENTE
  const onRemove = async (id: number) => {
    setShoppingList((prevList) =>
      prevList.filter((item) => Number(item.id) !== Number(id)),
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id)
      .eq('product_id', id);
  };

  // 3. DIMINUIR QUANTIDADE
  const onDecrease = async (id: number) => {
    const existingItem = shoppingList.find(
      (item) => Number(item.id) === Number(id),
    );
    if (!existingItem) return;

    const nextQuantity = existingItem.quantity - 1;

    if (nextQuantity <= 0) {
      await onRemove(id);
      return;
    }

    setShoppingList((prevList) =>
      prevList.map((item) => {
        if (Number(item.id) === Number(id)) {
          return {
            ...item,
            quantity: nextQuantity,
            amount: Number((nextQuantity * item.product.preco).toFixed(2)),
          };
        }
        return item;
      }),
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    await supabase
      .from('cart_items')
      .update({ quantity: nextQuantity })
      .eq('user_id', user.id)
      .eq('product_id', id);
  };

  const totalSumAmount = shoppingList.reduce((acc, item) => {
    const itemAmount = item.amount ?? 0;
    return Number((acc + itemAmount).toFixed(2));
  }, 0);

  const totalQtd = shoppingList.reduce((acc, item) => acc + item.quantity, 0);

  // 4. LIMPAR CARRINHO
  const cleanCart = async () => {
    setShoppingList([]);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('cart_items').delete().eq('user_id', user.id);
  };

  // 5. FINALIZAR COMPRA
  const finishOrder = async () => {
    if (totalQtd === 0) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    // PASSO 1: Cria o pedido em `orders` e pega o id dele de volta
    // O `.select().single()` é o truque: sem ele, o Supabase não te devolve o id criado
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({ user_id: user.id, total: totalSumAmount, status: 'concluido' })
      .select()
      .single();
    if (orderError || !order) {
      console.error('Erro ao criar pedido:', orderError);
      return;
    }

    // PASSO 2: Copia cada item da cestinha para `order_items`
    // Usa o `order.id` que acabou de nascer pra ligar tudo

    const itemsToSave = shoppingList.map((item) => ({
      order_id: order.id,
      product_id: item.id,
      quantity: item.quantity,
      preco: item.product.preco,
    }));

    const { error: itemError } = await supabase
      .from('order_items')
      .insert(itemsToSave);

    if (itemError) {
      console.error('Erro ao salvar itens do pedido:', itemError);
      return;
    }

    // PASSO 3: Limpa o carrinho e atualiza o estado de sucesso
    await cleanCart();
    setIsOrderCompleted(true);
    setLastOrderTotal(totalSumAmount);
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
