import { getPaginationSet, PaginatedResult, PaginationDataSet } from '@/api/http';

export interface AdminRawPaginatedResponse<T> {
    data: T[];
    meta: {
        pagination: {
            total: number;
            count: number;
            per_page: number;
            current_page: number;
            total_pages: number;
        };
    };
}

export function toPaginatedResult<T>(raw: AdminRawPaginatedResponse<T>): PaginatedResult<T> {
    return {
        items: raw.data || [],
        pagination: getPaginationSet(raw.meta.pagination),
    };
}

export type { PaginatedResult, PaginationDataSet };

export interface AdminVersionInfo {
    panel: string;
    latest_panel: string;
    is_latest: boolean;
    latest_daemon: string;
    discord: string;
    donations: string;
}

export interface AdminOverviewNodeSummary {
    id: number;
    uuid: string;
    name: string;
    fqdn: string;
    scheme: string;
    daemon_listen: number;
    maintenance_mode: boolean;
    location: { id: number; short: string; long: string | null } | null;
    servers_count: number;
    memory: number;
    memory_overallocate: number;
    memory_allocated: number;
    disk: number;
    disk_overallocate: number;
    disk_allocated: number;
}

export interface AdminOverviewResponse {
    version: AdminVersionInfo;
    counts: {
        users: number;
        servers: number;
        nodes: number;
        allocations: number;
        allocations_assigned: number;
        locations: number;
        nests: number;
        eggs: number;
        database_hosts: number;
        mounts: number;
    };
    resources: {
        memory: {
            allocated: number;
            total: number;
            total_with_overallocate: number;
            percent: number;
        };
        disk: {
            allocated: number;
            total: number;
            total_with_overallocate: number;
            percent: number;
        };
    };
    nodes: AdminOverviewNodeSummary[];
}

export interface GeneralSettingsData {
    'app:name': string;
    'pterodactyl:auth:2fa_required': number;
    'app:locale': string;
}

export interface GeneralSettingsResponse {
    settings: GeneralSettingsData;
    languages: Record<string, string>;
    version: {
        panel: string;
        latest_panel: string;
        is_latest: boolean;
    };
}

export interface MailSettingsData {
    'mail:mailers:smtp:host': string;
    'mail:mailers:smtp:port': number;
    'mail:mailers:smtp:encryption': 'tls' | 'ssl' | null | '';
    'mail:mailers:smtp:username': string;
    'mail:mailers:smtp:password'?: string;
    'mail:from:address': string;
    'mail:from:name': string;
}

export interface MailSettingsResponse {
    disabled: boolean;
    driver: string;
    settings: MailSettingsData;
    has_password: boolean;
}

export interface AdvancedSettingsData {
    'recaptcha:enabled': 'true' | 'false';
    'recaptcha:secret_key': string;
    'recaptcha:website_key': string;
    'pterodactyl:guzzle:timeout': number;
    'pterodactyl:guzzle:connect_timeout': number;
    'pterodactyl:client_features:allocations:enabled': 'true' | 'false';
    'pterodactyl:client_features:allocations:range_start': number | null;
    'pterodactyl:client_features:allocations:range_end': number | null;
}

export interface AdvancedSettingsResponse {
    show_recaptcha_warning: boolean;
    settings: AdvancedSettingsData;
}

export interface AdminApiKey {
    id: number;
    identifier: string;
    memo: string | null;
    allowed_ips: string[];
    r_servers: number;
    r_nodes: number;
    r_allocations: number;
    r_users: number;
    r_locations: number;
    r_nests: number;
    r_eggs: number;
    r_database_hosts: number;
    r_server_databases: number;
    last_used_at: string | null;
    created_at: string;
    updated_at: string;
    user?: {
        id: number;
        username: string;
        email: string;
    } | null;
}

export interface AdminApiKeysResponse {
    data: AdminApiKey[];
    resources: string[];
    permissions: {
        n: number;
        r: number;
        rw: number;
    };
}

export interface AdminLocation {
    id: number;
    short: string;
    long: string | null;
    nodes_count?: number;
    servers_count?: number;
    nodes?: Array<AdminNode & { servers_count?: number }>;
    created_at?: string;
    updated_at?: string;
}

export interface AdminDatabaseHost {
    id: number;
    name: string;
    host: string;
    port: number;
    username: string;
    max_databases: number | null;
    node_id: number | null;
    databases_count?: number;
    node?: {
        id: number;
        name: string;
        fqdn?: string;
    } | null;
    created_at?: string;
    updated_at?: string;
}

export interface AdminDatabaseRecord {
    id: number;
    server_id: number;
    database_host_id: number;
    database: string;
    username: string;
    remote: string;
    max_connections: number | null;
    created_at?: string;
    updated_at?: string;
    host?: {
        id: number;
        name: string;
        host: string;
        port: number;
    };
    server?: {
        id: number;
        uuid: string;
        name: string;
    };
}

export interface AdminUserServerSummary {
    id: number;
    uuid: string;
    uuidShort: string;
    name: string;
    status: string | null;
    memory: number;
    disk: number;
    cpu: number;
    node?: { id: number; name: string } | null;
    allocation?: { id: number; ip: string; port: number } | null;
}

export interface AdminUser {
    id: number;
    uuid: string;
    external_id: string | null;
    username: string;
    email: string;
    name_first: string;
    name_last: string;
    language: string;
    root_admin: boolean;
    use_totp: boolean;
    gravatar?: boolean;
    servers_count?: number;
    subuser_of_count?: number;
    servers?: AdminUserServerSummary[];
    created_at: string;
    updated_at: string;
}

export interface AdminMount {
    id: number;
    uuid: string;
    name: string;
    description: string | null;
    source: string;
    target: string;
    read_only: boolean;
    user_mountable: boolean;
    eggs_count?: number;
    nodes_count?: number;
    servers_count?: number;
    eggs?: AdminEgg[];
    nodes?: AdminNode[];
    servers?: AdminServer[];
}

export interface AdminNode {
    id: number;
    uuid: string;
    public: boolean;
    name: string;
    description: string | null;
    location_id: number;
    fqdn: string;
    scheme: 'http' | 'https';
    behind_proxy: boolean;
    maintenance_mode: boolean;
    memory: number;
    memory_overallocate: number;
    disk: number;
    disk_overallocate: number;
    upload_size: number;
    daemon_listen: number;
    daemon_sftp: number;
    daemon_base: string;
    created_at?: string;
    updated_at?: string;
    location?: AdminLocation | null;
    servers_count?: number;
    servers_sum_memory?: number | string | null;
    servers_sum_disk?: number | string | null;
    allocations?: AdminAllocation[];
}

export interface AdminNodeStats {
    disk: { value: number; max: number };
    memory: { value: number; max: number };
}

export interface AdminNodeSystemInfo {
    version: string;
    system: {
        type: string;
        arch: string;
        release: string;
        cpus: number;
    };
    raw: Record<string, any>;
}

export interface AdminAllocation {
    id: number;
    node_id: number;
    ip: string;
    ip_alias: string | null;
    port: number;
    server_id: number | null;
    server?: {
        id: number;
        uuid: string;
        name: string;
    } | null;
}

export interface AdminNest {
    id: number;
    uuid: string;
    author: string;
    name: string;
    description: string | null;
    eggs_count?: number;
    servers_count?: number;
    eggs?: AdminEgg[];
    created_at?: string;
    updated_at?: string;
}

export interface AdminEggVariable {
    id: number;
    egg_id: number;
    name: string;
    description: string;
    env_variable: string;
    default_value: string;
    user_viewable: boolean;
    user_editable: boolean;
    rules: string;
    created_at?: string;
    updated_at?: string;
}

export interface AdminEgg {
    id: number;
    uuid: string;
    nest_id: number;
    author: string;
    name: string;
    description: string | null;
    features: string[] | null;
    docker_images: Record<string, string>;
    file_denylist: string[];
    force_outgoing_ip: boolean;
    startup: string;
    config_files: string | null;
    config_startup: string | null;
    config_logs: string | null;
    config_stop: string | null;
    config_from: number | null;
    script_install: string | null;
    script_entry: string | null;
    script_container: string | null;
    copy_script_from: number | null;
    script_is_privileged?: boolean;
    nest?: { id: number; name: string } | null;
    variables?: AdminEggVariable[];
    variables_count?: number;
    servers_count?: number;
    script_from?: AdminEgg | null;
    config_from_egg?: AdminEgg | null;
    created_at?: string;
    updated_at?: string;
}

export interface AdminServerVariable extends AdminEggVariable {
    server_value?: string | null;
}

export interface AdminServer {
    id: number;
    uuid: string;
    uuidShort: string;
    external_id: string | null;
    node_id: number;
    name: string;
    description: string | null;
    status: string | null;
    skip_scripts: boolean;
    owner_id: number;
    memory: number;
    swap: number;
    disk: number;
    io: number;
    cpu: number;
    threads: string | null;
    oom_disabled: boolean;
    allocation_id: number;
    nest_id: number;
    egg_id: number;
    startup: string;
    image: string;
    allocation_limit: number | null;
    database_limit: number | null;
    backup_limit: number | null;
    installed_at: string | null;
    created_at: string;
    updated_at: string;
    node?: AdminNode | null;
    user?: AdminUser | null;
    allocation?: AdminAllocation | null;
    allocations?: AdminAllocation[];
    nest?: AdminNest | null;
    egg?: AdminEgg | null;
    databases?: AdminDatabaseRecord[];
    mounts?: AdminMount[];
    variables?: AdminServerVariable[];
}
