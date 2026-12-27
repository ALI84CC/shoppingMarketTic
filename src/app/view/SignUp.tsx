import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom'; // Garanta o Link aqui
import AuthService from '../services/auth.service';
import Input from '../components/Input';
import Button from '../components/Button';
import Container from '../components/Container';
import { FiArrowLeft } from 'react-icons/fi';
import { supabase } from '../../lib/supabase';

const SignUp = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate('/');
    });
  }, [navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errorMessage) setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (
      !formData.username.trim() ||
      !formData.email.trim() ||
      !formData.password.trim()
    ) {
      setErrorMessage('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    try {
      const res = await AuthService.register(formData);
      if (res) {
        AuthService.setLoggedUser(res as any);
        alert('Cadastro realizado com sucesso!');
        navigate('/');
      }
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao cadastrar. Tente novamente.',
      );
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gray-200 pt-20">
      <Container>
        <div className="mx-auto flex w-full max-w-sm flex-col gap-6 rounded-2xl bg-white p-8 text-center shadow-md">
          <div className="flex items-center justify-start">
            <Link
              to="/"
              className="group flex items-center gap-1.5 text-sm font-medium text-gray-500 transition-colors hover:text-blue-500"
            >
              <FiArrowLeft className="h-4 w-4 transform transition-transform group-hover:-translate-x-1" />
              <span>Voltar para a Loja</span>
            </Link>
          </div>

          <h1 className="text-2xl font-bold text-gray-800">Criar Conta</h1>

          {errorMessage && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-600">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              type="text"
              placeholder="Nome de Usuário"
              value={formData.username}
              name="username"
              onChange={handleChange}
            />
            <Input
              type="text"
              placeholder="Email"
              value={formData.email}
              name="email"
              onChange={handleChange}
            />
            <Input
              type="password"
              placeholder="Password"
              value={formData.password}
              name="password"
              onChange={handleChange}
            />
            <Button
              type="submit"
              className="mt-2 w-full rounded-lg bg-blue-500 py-2.5 font-medium text-white hover:bg-blue-600"
            >
              Cadastrar
            </Button>
          </form>

          <div className="mt-2 text-xs text-gray-500">
            Já tem uma conta?{' '}
            <Link
              to="/login"
              className="font-semibold text-blue-500 hover:underline"
            >
              Faça login aqui
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default SignUp;
