// Fonte única de verdade para quem tem acesso à área reservada.
// - jurado: avalia e só vê as suas próprias notas;
// - responsavel: pessoal da EME — gere candidaturas e pagamentos e vê todas as
//   notas, mas não avalia.
// O servidor (Strapi) aplica as mesmas regras; aqui só se decide o que mostrar.
export const JURY_ROLES = ["jurado", "responsavel"]

export const hasJuryAccess = (role?: string | null): boolean =>
  !!role && JURY_ROLES.includes(role.toLowerCase())

export const isJurado = (role?: string | null): boolean => role?.toLowerCase() === "jurado"

export const isResponsavel = (role?: string | null): boolean => role?.toLowerCase() === "responsavel"
