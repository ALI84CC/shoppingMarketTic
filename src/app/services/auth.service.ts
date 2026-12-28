import { supabase } from '../../lib/supabase';

export interface SaveLoginUser {
  accessToken: string;
  user: { email: string; username: string; id: string };
}

const AuthService = {
  async register(data: {
    email: string;
    password: string;
    username: string;
  }): Promise<SaveLoginUser> {
    const cleanEmail = data.email.trim().toLowerCase();

    const { data: authData, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: data.password,
      options: {
        data: {
          username: data.username.trim(),
        },
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();

      if (msg.includes('already')) {
        throw new Error('Este email já está cadastrado');
      }
      if (msg.includes('password')) {
        throw new Error('Senha muito fraca. Use pelo menos 6 caracteres');
      }
      if (error.status === 0 || msg.includes('fetch')) {
        throw new Error(
          'Conexão lenta ou sem internet. Tente novamente em instantes',
        );
      }
      throw new Error('Erro ao cadastrar. Tente novamente');
    }

    if (!authData.user) throw new Error('Erro ao cadastrar');

    if (!authData.session) {
      throw new Error('Cadastro feito. Confirme seu e-mail para entrar.');
    }

    return {
      accessToken: authData.session?.access_token ?? 'logado',
      user: {
        email: cleanEmail,
        username: data.username.trim(),
        id: authData.user.id,
      },
    };
  },
};

export default AuthService;
