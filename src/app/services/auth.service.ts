import { supabase } from '../../lib/supabase';

export interface SaveLoginUser {
  accessToken: string;
  user: { email: string; username: string; id: number };
}

const AuthService = {
  async autenticate(formData: {
    email: string;
    password: string;
  }): Promise<SaveLoginUser> {
    const cleanEmail = formData.email.trim().toLowerCase();

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', cleanEmail)
      .eq('password', formData.password)
      .single();

    if (error || !data) {
      throw new Error('Usuário ou senha inválidos');
    }

    return {
      accessToken: 'mock-jwt-token',
      user: {
        email: data.email,
        username: data.username,
        id: data.id,
      },
    };
  },

  async register(data: {
    email: string;
    password: string;
    username: string;
  }): Promise<SaveLoginUser> {
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanUsername = data.username.trim();

    const { data: dbUser, error } = await supabase
      .from('users')
      .insert([
        {
          email: cleanEmail,
          password: data.password,
          username: cleanUsername,
        },
      ])
      .select()
      .single();

    if (error) {
      // Se for email duplicado, mostra mensagem mais clara
      if (
        error.message.includes('duplicate') ||
        error.message.includes('unique')
      ) {
        throw new Error('Este email já está cadastrado');
      }
      throw new Error('Erro ao cadastrar. Tente novamente');
    }

    return {
      accessToken: 'mock-jwt-token',
      user: {
        email: dbUser.email,
        username: dbUser.username,
        id: dbUser.id,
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

  cleanLoggedUser() {
    localStorage.removeItem('user');
  },
};

export default AuthService;
