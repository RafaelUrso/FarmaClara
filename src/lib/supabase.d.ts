import type { SupabaseClient } from '@supabase/supabase-js';
import type { CatalogLoadResult } from '../types/medication';

export declare const isSupabaseConfigured: boolean;
export declare const supabase: SupabaseClient | null;
export declare function fetchCatalogoMedicamentos(): Promise<CatalogLoadResult>;
