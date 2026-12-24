import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import Container from '../components/Container';
import Button from '../components/Button';
import { useNavigate } from 'react-router-dom';

type OrderItem = {
  quantity: number;
  preco: number;
  products: { nome: string } | null;
};

type Order = {
  id: number;
  total: number;
  status: string;
  created_at: string;
  order_items: OrderItem[];
};

const MyOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadOrders = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      // Busca pedidos + itens + nome do produto de uma vez
      const { data } = await supabase
        .from('orders')
        .select(
          'id, total, status, created_at, order_items(quantity, preco, products(nome))',
        )
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (data) setOrders(data as any);
      setLoading(false);
    };
    loadOrders();
  }, []);

  if (loading)
    return <p className="pt-20 text-center">Carregando pedidos...</p>;

  return (
    <main className="flex min-h-[calc(100vh-80px)] w-full justify-center pt-20">
      <Container>
        <div className="flex w-full max-w-2xl flex-col gap-4">
          <h1 className="text-2xl font-bold text-gray-800">Meus Pedidos</h1>

          {orders.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-center shadow-md">
              <p className="mb-4 text-gray-600">Você ainda não tem pedidos.</p>
              <Button onClick={() => navigate('/')}>Ver Produtos</Button>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl bg-white p-6 shadow-md"
              >
                <div className="mb-3 flex justify-between">
                  <span className="font-bold text-gray-800">
                    Pedido #{order.id}
                  </span>
                  <span className="text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString('pt-BR')}
                  </span>
                </div>

                <div className="mb-3 flex flex-col gap-1">
                  {order.order_items.map((item, i) => (
                    <p key={i} className="text-sm text-gray-600">
                      {item.quantity}x {item.products?.nome} - R${' '}
                      {Number(item.preco).toFixed(2)}
                    </p>
                  ))}
                </div>

                <div className="flex justify-between border-t pt-3">
                  <span className="text-xs font-semibold text-gray-400 uppercase">
                    {order.status}
                  </span>
                  <span className="font-bold text-green-600">
                    R$ {Number(order.total).toFixed(2)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </Container>
    </main>
  );
};

export default MyOrders;
