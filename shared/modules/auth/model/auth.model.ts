export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  imageUrl: string | null;
}

export interface AuthBranch {
  id: number;
  nameAr: string;
  nameEn: string;
}

/** What the user may do (role, permissions) and where (all branches, or a list). */
export interface AuthAccess {
  role: string;
  permissions: string[];
  /** True: every branch, including ones added later. */
  allBranches: boolean;
  /** The user's branches ordered by id; every current branch when `allBranches`. */
  branches: AuthBranch[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginData extends AuthAccess {
  user: AuthUser;
  tokens: { accessToken: string; refreshToken: string };
}

export interface RefreshTokenData extends AuthAccess {
  accessToken: string;
  /** Null when the backend keeps the current refresh token. */
  refreshToken: string | null;
}

export interface VerifyCodeData {
  email: string;
  token: string;
}

export interface ResetPasswordRequest {
  email: string;
  token: string;
  newPassword: string;
  newPasswordConfirmation: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirmation: string;
}
