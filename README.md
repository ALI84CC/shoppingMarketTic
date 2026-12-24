# 🛒 Shopping Market — E-Commerce

Aplicação web de mercado e compras online, com carrinho salvo na nuvem, área administrativa e histórico de pedidos.

**🚀 Ver funcionando:** [Clique aqui para acessar a aplicação em produção](https://shopping-market-tic.vercel.app/)

### O que o projeto faz

- Listagem de produtos com filtro por preço
- Busca de produtos no Header, com debounce
- Login e cadastro com Supabase Auth, com mensagens de erro separadas para conexão e senha inválida
- Carrinho de compras salvo no banco (adicionar, remover, alterar quantidade), continua lá ao recarregar a página
- Finalização de compra que gera pedido no banco
- Página Meus Pedidos, com histórico e itens de cada compra, acessível pelo Header
- Área Admin protegida por email, para cadastrar, editar e apagar produtos com confirmação

> Obs: O back-end é o Supabase (Postgres + Auth), com Row Level Security para cada usuário acessar só seus dados.

### Telas do Projeto

<div align="center">
  <img src="assets/dashboard.png" alt="tela principal" width="600" />
</div>

### Tecnologias que usei

- React.js + Vite
- TypeScript
- Tailwind CSS
- TanStack Query para buscar e guardar os dados
- React Router DOM
- Supabase (Auth, Postgres e RLS)

### Como rodar na sua máquina

```bash
git clone https://github.com/ALI84CC/shoppingMarketTic
cd shoppingMarketTic
npm install
npm run dev
```
