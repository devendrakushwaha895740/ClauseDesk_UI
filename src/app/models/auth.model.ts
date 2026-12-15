export interface RegisterRequest {
    fullName : string;
    email : string;
    password:string;
    role?: string;
}

export interface LoginRequest{
    email :string;
    password: string;

}

export interface AuthResponse{
    token: string;
    userId: string;
    fullName: string;
    email: string;
    role: string;
}