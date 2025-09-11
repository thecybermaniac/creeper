import { LucideIcon } from 'lucide-react';
import type { Config } from 'ziggy-js';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    ziggy: Config & { location: string };
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}

export interface FormFieldProps {
    fieldType: string;
    formControl?: any;
    name: string;
    label?: string;
    disabled?: boolean;
    placeholder?: string;
    icon?: any;
    radioValues?: { item: string; description?: string; icon?: any }[];
    hideRadioButton?: boolean;
    selectValues?: string[];
    description?: string;
    secured?: boolean;
    className?: string;
    info?: string;
}

export interface NamedColors {
    [key: string]: string;
}

export interface ChatbotModel {
    id: number;
    name: string;
    slug: string;
    avatar_url: string;
    welcome_message: string;
    default_language: string;
    persona: 'friendly' | 'professional' | 'enthusiastic' | 'casual';
    fallback_message: string;
    visibility: string;
    status: 'development' | 'production';
    platforms: {};
    embed_code: string;
    conversations_count: number;
    created_at: any;
    updated_at: any;
    last_trained_at: any;
    theme_settings: string;
    advanced_settings: string;
}

export interface TrainingSheetProps {
    status: boolean;
    sheet: string | null | undefined;
    editting?: boolean;
    data?: any;
}
