import { supabase } from '../../lib/supabase';
import type { ProductProps } from '../interfaces/Product';

const create = async (product: ProductProps) => {
  const { data, error } = await supabase
    .from('products')
    .insert([product])
    .select()
    .single();

  if (error) throw error;
  return data;
};

const findAll = async (type: string): Promise<ProductProps[]> => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('preco', { ascending: true });

  if (error) throw error;
  if (!data) return [];

  // Aqui eu falo pro TS: "confia, isso é ProductProps"
  const products = data as ProductProps[];

  return type === 'desc' ? [...products].reverse() : products;
};

const searchName = async (name: string): Promise<ProductProps[]> => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .ilike('nome', `%${name}%`);

  if (error) throw error;
  return data || [];
};

const ProductService = {
  findAll,
  searchName,
  create,
};
export default ProductService;
