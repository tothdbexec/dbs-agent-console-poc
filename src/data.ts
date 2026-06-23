export type Role = 'employee' | 'supervisor'

export type StockItem = {
  id: string
  cuvee: string
  vintage: number
  quantity: number
  unit: 'bouteilles' | 'magnums'
  location: string
  threshold: number
  status: 'ok' | 'warning' | 'critical'
}

export type DocumentItem = {
  id: string
  title: string
  type: string
  date: string
  owner: string
  status: 'classé' | 'à relire' | 'traité'
}

export type ValidationItem = {
  id: string
  title: string
  description: string
  impact: string
  risk: 'bas' | 'modéré' | 'élevé'
  status: 'pending' | 'approved' | 'reviewed'
}

export const stocks: StockItem[] = [
  { id: 'stk-001', cuvee: 'Cuvée Tradition', vintage: 2022, quantity: 1240, unit: 'bouteilles', location: 'Chai A', threshold: 300, status: 'ok' },
  { id: 'stk-002', cuvee: 'Cuvée Prestige', vintage: 2021, quantity: 420, unit: 'bouteilles', location: 'Chai B', threshold: 500, status: 'critical' },
  { id: 'stk-003', cuvee: 'Rosé Été', vintage: 2023, quantity: 2100, unit: 'bouteilles', location: 'Entrepôt Nord', threshold: 600, status: 'ok' },
  { id: 'stk-004', cuvee: 'Blanc Sec', vintage: 2022, quantity: 760, unit: 'bouteilles', location: 'Chai A', threshold: 400, status: 'warning' },
  { id: 'stk-005', cuvee: 'Magnum Réserve', vintage: 2020, quantity: 96, unit: 'magnums', location: 'Cave sécurisée', threshold: 80, status: 'ok' },
]

export const documents: DocumentItem[] = [
  { id: 'doc-001', title: 'Bon de livraison — Entrepôt Nord', type: 'Logistique', date: '2026-06-18', owner: 'Équipe chai', status: 'traité' },
  { id: 'doc-002', title: 'Fiche stock Chai A', type: 'Inventaire', date: '2026-06-20', owner: 'Responsable stocks', status: 'classé' },
  { id: 'doc-003', title: 'Inventaire mensuel — données factices', type: 'Contrôle', date: '2026-06-21', owner: 'Administration', status: 'à relire' },
  { id: 'doc-004', title: 'Rapport anomalie stock Cuvée Prestige', type: 'Alerte', date: '2026-06-22', owner: 'Agent DBS', status: 'à relire' },
]

export const validations: ValidationItem[] = [
  { id: 'val-001', title: 'Réapprovisionnement Cuvée Prestige', description: 'L’agent propose de créer une tâche de réapprovisionnement car le seuil est franchi.', impact: 'Prévenir rupture commerciale sur lot prioritaire.', risk: 'modéré', status: 'pending' },
  { id: 'val-002', title: 'Signalement seuil critique', description: 'Notifier le superviseur stock sur quantité inférieure au seuil.', impact: 'Aucune action externe sans validation.', risk: 'bas', status: 'pending' },
  { id: 'val-003', title: 'Préparation document inventaire', description: 'Générer un brouillon de synthèse inventaire à relire.', impact: 'Document interne factice uniquement.', risk: 'bas', status: 'reviewed' },
  { id: 'val-004', title: 'Correction emplacement stock', description: 'Proposer déplacement logique Chai B → Zone alerte.', impact: 'Action engageante bloquée avant validation.', risk: 'élevé', status: 'pending' },
]
