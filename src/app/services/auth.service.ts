import { supabase } from '../../lib/supabase';

export interface SaveLoginUser {
  accessToken: string;
  user: { email: string; username: string; id: string };
}

const AuthService = {
  async autenticate(formData: {
    email: string;
    password: string;
  }): Promise<SaveLoginUser> {
    const cleanEmail = formData.email.trim().toLowerCase();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: formData.password,
    });

    if (error) {
      const msg = error.message.toLowerCase();

      // Internet lenta / sem conexão, igual seu ERR_CONNECTION_TIMED_OUT
      if (
        error.status === 0 ||
        msg.includes('fetch') ||
        msg.includes('network')
      ) {
        throw new Error(
          'Conexão lenta ou sem internet. Tente novamente em instantes',
        );
      }
      if (msg.includes('email not confirmed')) {
        throw new Error('Confirme seu email antes de entrar');
      }
      if (msg.includes('too many') || error.status === 429) {
        throw new Error('Muitas tentativas. Aguarde um pouco e tente de novo');
      }
      // Só aqui é senha/email errado de verdade
      throw new Error('Usuário ou senha inválidos');
    }

    if (!data.user) {
      throw new Error('Usuário ou senha inválidos');
    }

    return {
      accessToken: data.session?.access_token ?? 'logado',
      user: {
        email: data.user.email ?? cleanEmail,
        username: data.user.email?.split('@')[0] ?? cleanEmail,
        id: data.user.id,
      },
    };
  },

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

  setLoggedUser(data: SaveLoginUser) {
    localStorage.setItem('user', JSON.stringify(data));
  },

  getLoggedUser(): SaveLoginUser | null {
    const data = localStorage.getItem('user');
    if (!data || data === 'undefined' || data === 'null') return null;
    try {
      const parsed = JSON.parse(data);
      return parsed && parsed.user && parsed.user.email ? parsed : null;
    } catch {
      return null;
    }
  },

  async cleanLoggedUser() {
    localStorage.removeItem('user');
    await supabase.auth.signOut();
  },
};

export default AuthService;
