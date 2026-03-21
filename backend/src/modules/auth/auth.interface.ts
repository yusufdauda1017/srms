export interface AuthLoginRequest {
  email: string;
  password: string;
}

export interface AuthLoginResponse {
  success: boolean;
  data: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    role: string;
    institution?: {
      id?: string;
      name?: string;
      subdomain?: string;
    } | null;
  };
  token: string;
}

export interface AuthUserResponse {
  success: boolean;
  data: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    role: string;
    institution?: {
      id: string;
      name: string;
      subdomain: string;
      slug: string;
    } | null;
  };
}
