import { supabase } from '../../lib/supabase';
import type { ProductProps } from '../interfaces/Product';

const create = async (product: any) => {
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

const remove = async (id: number) => {
  const { error } = await supabase.from('products').delete().eq('id', id);

  if (error) throw error;
};

const update = async (id: number, product: any) => {
  const { data, error } = await supabase
    .from('products')
    .update(product)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

const searchName = async (name: string): Promise<ProductProps[]> => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .ilike('nome', `%${name}%`);

  if (error) throw error;
  return data || [];
};

const uploadImage = async (file: File): Promise<string> => {
  const nomeArquivo = `${Date.now()}-${file.name}`;
  const { error } = await supabase.storage
    .from('produtos')
    .upload(nomeArquivo, file);
  if (error) throw error;
  const { data } = supabase.storage.from('produtos').getPublicUrl(nomeArquivo);
  return data.publicUrl;
};

const ProductService = {
  findAll,
  searchName,
  create,
  remove,
  update,
  uploadImage,
};
export default ProductService;
