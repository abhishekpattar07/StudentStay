declare module 'cloudflare:workers' {
  export interface KVNamespaceGetWithMetadataResult<Value, Metadata> {
    value: Value | null;
    metadata: Metadata | null;
  }
  export interface KVNamespace {
    getWithMetadata<Metadata = Record<string, unknown>>(
      key: string,
      type: 'arrayBuffer'
    ): Promise<KVNamespaceGetWithMetadataResult<ArrayBuffer, Metadata>>;
    put(
      key: string,
      value: ArrayBuffer | Uint8Array | string,
      options?: { metadata?: Record<string, unknown>; expirationTtl?: number }
    ): Promise<void>;
    delete(key: string): Promise<void>;
  }
  export const env: {
    IMAGES_KV?: KVNamespace;
    TURNSTILE_SECRET_KEY?: string;
    TURNSTILE_ALLOWED_HOSTNAMES?: string;
    [key: string]: unknown;
  };
}
