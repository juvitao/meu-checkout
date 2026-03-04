/* ─── Lever Checkout — ViaCEP Integration ─── */

export interface ViaCEPResponse {
    cep: string;
    logradouro: string;
    complemento: string;
    bairro: string;
    localidade: string;
    uf: string;
    erro?: boolean;
}

export async function fetchAddress(cep: string): Promise<ViaCEPResponse | null> {
    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8) return null;

    try {
        const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
        if (!res.ok) return null;
        const data: ViaCEPResponse = await res.json();
        if (data.erro) return null;
        return data;
    } catch {
        return null;
    }
}
