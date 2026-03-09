export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    tenantId: string;
    roles: string[];
}

export interface LoginResponse {
    token: string;
    refreshToken: string;
    user: User;
}

export interface ApiError {
    message: string;
    statusCode?: number;
}
