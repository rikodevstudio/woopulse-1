import { describe, it, expect } from 'vitest';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const anonKey    = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Simula exatamente o que um atacante faz no DevTools:
// pega a anonKey do bundle/network tab e chama a API diretamente.
async function anonRequest(path: string, options?: RequestInit) {
  return fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...options,
    headers: {
      'apikey': anonKey,
      'Authorization': `Bearer ${anonKey}`,
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
  });
}

describe('Pentest - WooPulse RLS Security', () => {

  it('SELECT anônimo deve retornar vazio (RLS bloqueia leitura sem login)', async () => {
    const res  = await anonRequest('orders?select=*');
    const data = await res.json();
    expect(data).toEqual([]);
  });

  it('INSERT anônimo deve ser rejeitado pelo banco (RLS bloqueia escrita sem login)', async () => {
    const res = await anonRequest('orders', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify({
        client_name: 'HACKER_TEST',
        total_price: 0,
        items_count: 1,
        status: 'En attente',
      }),
    });

    // Supabase retorna 401 ou 403 quando RLS bloqueia INSERT anônimo.
    // Se retornar 200/201, a tabela está desprotegida — crítico!
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  it('DELETE anônimo deve ser rejeitado (RLS bloqueia deleção sem login)', async () => {
    const res = await anonRequest('orders?client_name=eq.HACKER_TEST', {
      method: 'DELETE',
    });
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  it('Deve bloquear tentativas anônimas de DELETAR dados (DELETE Guard)', async () => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    // Tenta deletar o pedido com ID 1 diretamente pela API REST
    const endpoint = `${supabaseUrl}/rest/v1/orders?id=eq.1`;

    const response = await fetch(endpoint, {
      method: 'DELETE',
      headers: {
        'apikey': anonKey,
        'Authorization': `Bearer ${anonKey}`
      }
    });

    // Se o RLS estiver funcionando, ele não deve permitir o status 204/200 de sucesso de deleção
    // Geralmente retorna 401 Unauthorized ou não altera nada
    expect(response.status).not.toBe(204);
  });

});
