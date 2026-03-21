export type SubmittalType =
  | "shop_drawings"
  | "product_data"
  | "sample"
  | "mock_up"
  | "test_report"
  | "warranty"
  | "om_manual"
  | "certificate"

export type SubmittalStatus =
  | "pending"
  | "submitted"
  | "under_review"
  | "approved"
  | "approved_as_noted"
  | "revise_resubmit"
  | "rejected"

export interface Project {
  id: string
  user_id: string
  name: string
  address: string | null
  architect_name: string | null
  architect_firm: string | null
  created_at: string
}

export interface Submittal {
  id: string
  project_id: string
  submittal_number: string
  title: string
  submittal_type: SubmittalType
  spec_section: string | null
  trade: string | null
  revision: number
  status: SubmittalStatus
  review_token: string
  reviewer_name: string | null
  review_notes: string | null
  reviewed_at: string | null
  due_date: string | null
  required_on_site: string | null
  created_at: string
}

export interface ProjectWithCounts extends Project {
  submittals: Submittal[]
}

export const SUBMITTAL_TYPE_LABELS: Record<SubmittalType, string> = {
  shop_drawings: "Shop Drawings",
  product_data: "Product Data",
  sample: "Sample",
  mock_up: "Mock-Up",
  test_report: "Test Report",
  warranty: "Warranty",
  om_manual: "O&M Manual",
  certificate: "Certificate",
}

export const SUBMITTAL_STATUS_LABELS: Record<SubmittalStatus, string> = {
  pending: "Pending",
  submitted: "Submitted",
  under_review: "Under Review",
  approved: "Approved",
  approved_as_noted: "Approved as Noted",
  revise_resubmit: "Revise & Resubmit",
  rejected: "Rejected",
}

export const TRADES = [
  "Structural Steel",
  "Concrete",
  "Masonry",
  "Carpentry",
  "Waterproofing",
  "Roofing",
  "Curtain Wall",
  "Glazing",
  "Doors & Hardware",
  "Mechanical",
  "Plumbing",
  "Electrical",
  "Fire Protection",
  "Elevators",
  "Exterior Cladding",
  "Flooring",
  "Ceilings",
  "Painting",
  "Specialties",
  "General",
]
