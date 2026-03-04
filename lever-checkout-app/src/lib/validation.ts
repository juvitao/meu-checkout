/* ─── Lever Checkout — Field Validation ─── */

export function validateEmail(email: string): string | null {
    if (!email.trim()) return "E-mail é obrigatório";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "E-mail inválido";
    return null;
}

export function validateName(name: string): string | null {
    if (!name.trim()) return "Nome é obrigatório";
    if (name.trim().split(" ").length < 2) return "Informe nome e sobrenome";
    return null;
}

export function validateCPF(cpf: string): string | null {
    const digits = cpf.replace(/\D/g, "");
    if (!digits) return "CPF é obrigatório";
    if (digits.length !== 11) return "CPF deve ter 11 dígitos";
    if (/^(\d)\1{10}$/.test(digits)) return "CPF inválido";

    // Validate check digits
    let sum = 0;
    for (let i = 0; i < 9; i++) sum += parseInt(digits[i]) * (10 - i);
    let check = 11 - (sum % 11);
    if (check >= 10) check = 0;
    if (check !== parseInt(digits[9])) return "CPF inválido";

    sum = 0;
    for (let i = 0; i < 10; i++) sum += parseInt(digits[i]) * (11 - i);
    check = 11 - (sum % 11);
    if (check >= 10) check = 0;
    if (check !== parseInt(digits[10])) return "CPF inválido";

    return null;
}

export function validateCNPJ(cnpj: string): string | null {
    const digits = cnpj.replace(/\D/g, "");
    if (!digits) return "CNPJ é obrigatório";
    if (digits.length !== 14) return "CNPJ deve ter 14 dígitos";
    return null;
}

export function validatePhone(phone: string): string | null {
    const digits = phone.replace(/\D/g, "");
    if (!digits) return "Celular é obrigatório";
    if (digits.length < 10 || digits.length > 11) return "Celular inválido";
    return null;
}

export function validateCEP(cep: string): string | null {
    const digits = cep.replace(/\D/g, "");
    if (!digits) return "CEP é obrigatório";
    if (digits.length !== 8) return "CEP deve ter 8 dígitos";
    return null;
}

/* ─── Masks ─── */

export function maskCPF(value: string): string {
    return value
        .replace(/\D/g, "")
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function maskCNPJ(value: string): string {
    return value
        .replace(/\D/g, "")
        .slice(0, 14)
        .replace(/(\d{2})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1/$2")
        .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

export function maskPhone(value: string): string {
    return value
        .replace(/\D/g, "")
        .slice(0, 11)
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{5})(\d{1,4})$/, "$1-$2");
}

export function maskCEP(value: string): string {
    return value
        .replace(/\D/g, "")
        .slice(0, 8)
        .replace(/(\d{5})(\d{1,3})$/, "$1-$2");
}

export function maskCardNumber(value: string): string {
    return value
        .replace(/\D/g, "")
        .slice(0, 16)
        .replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function maskCardExp(value: string): string {
    return value
        .replace(/\D/g, "")
        .slice(0, 4)
        .replace(/(\d{2})(\d)/, "$1/$2");
}
