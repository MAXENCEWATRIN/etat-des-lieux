export enum SignatureRequestStatus {
  PENDING_AGENT = 'PENDING_AGENT',
  AGENT_SIGNED = 'AGENT_SIGNED',
  PENDING_TENANTS = 'PENDING_TENANTS',
  PARTIALLY_SIGNED = 'PARTIALLY_SIGNED',
  COMPLETED = 'COMPLETED',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
}

export enum SignerStatus {
  PENDING = 'PENDING',
  SIGNED = 'SIGNED',
}

export enum SignatureMode {
  REMOTE = 'REMOTE',
  IN_PRESENCE = 'IN_PRESENCE',
}

export interface AgentSignatureInput {
  signatureImageData: string;
  agentName: string;
  agentEmail: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface SignerInput {
  email: string;
  name: string;
}

export interface SendSignatureRequestInput {
  signers: SignerInput[];
  mode: SignatureMode;
  agentSignature: AgentSignatureInput;
}

export interface SignerWithToken {
  email: string;
  name: string;
  token: string;
}

export interface SendSignatureRequestResponse {
  signatureRequestId: string;
  signers: SignerWithToken[];
}

export interface SignerStatusDetail {
  name: string;
  email: string;
  status: string;
  signedAt: string | null;
}

export interface ActiveSignatureRequest {
  id: string;
  status: SignatureRequestStatus;
  mode: SignatureMode;
  agentSigned: boolean;
  signers: SignerStatusDetail[];
  createdAt: string;
  expiresAt: string;
}

export interface SignatureStatusResponse {
  activeRequest: ActiveSignatureRequest | null;
  history: ActiveSignatureRequest[];
}

export interface CancelSignatureInput {
  reason?: string;
}

export interface ResendSignatureLinkInput {
  signerEmail: string;
}

export interface AllSignerStatusItem {
  name: string;
  email: string;
  role: string;
  status: string;
  signedAt?: string;
}

export interface PublicSignatureData {
  signatureRequestId: string;
  inspectionId: string;
  signerName: string;
  signerEmail: string;
  signerStatus: string;
  propertyAddress: string;
  inspectionType: string;
  inspectionDate: string | null;
  pdfViewUrl: string;
  status: SignatureRequestStatus;
  allSignersStatus: AllSignerStatusItem[];
}

export interface SubmitSignatureInput {
  signatureImageData: string;
  signerName: string;
  reservations?: string;
}

export interface SubmitSignatureResponse {
  status: string;
  signedPdfUrl?: string;
}
