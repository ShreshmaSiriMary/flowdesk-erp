import { UserRole } from '../types';
export declare function loginUser(email: string, pass: string): Promise<{
    token: string;
    user: {
        id: string;
        name: string;
        email: string;
        role: UserRole;
        status: import("../types").UserStatus;
    };
}>;
export declare function getCurrentUser(userId: string): Promise<any>;
export declare function listAllUsers(): Promise<any[]>;
export declare function createUser(data: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
}): Promise<{
    id: string;
    name: string;
    email: string;
    role: UserRole;
    status: string;
}>;
