import { v4 as uuidv4 } from 'uuid';
import { Entity, ValidationException, InvalidOperationException } from '@inventory-poc/ddd-building-blocks';
import { SignatureRequestStatus, SignerRole, SignatureMode } from '@inventory-poc/shared-kernel';
import { SignatureRequestId, InspectionId } from '../identifiers';

export interface SignatureProof {
  signerRole: SignerRole;
  signerName: string;
  signerEmail: string;
  signedAt: Date;
  ipAddress: string;
  userAgent: string;
  documentSha256: string;
  signatureImageData: string; // base64
  reservations?: string[];
}

export interface SignerInfo {
  email: string;
  name: string;
  token: string; // UUID
  status: 'PENDING' | 'SIGNED';
  proof: SignatureProof | null;
}

interface SignatureRequestProps {
  inspectionId: InspectionId;
  status: SignatureRequestStatus;
  mode: SignatureMode;
  documentSha256: string;
  pdfStorageKey: string;
  signedPdfStorageKey: string | null;
  agentProof: SignatureProof | null;
  signers: SignerInfo[];
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
  completedAt: Date | null;
  cancelledAt: Date | null;
  cancellationReason: string | null;
}

export class SignatureRequest extends Entity<SignatureRequestId> {
  private readonly _inspectionId: InspectionId;
  private _status: SignatureRequestStatus;
  private readonly _mode: SignatureMode;
  private readonly _documentSha256: string;
  private readonly _pdfStorageKey: string;
  private _signedPdfStorageKey: string | null;
  private _agentProof: SignatureProof | null;
  private readonly _signers: SignerInfo[];
  private readonly _createdAt: Date;
  private _updatedAt: Date;
  private readonly _expiresAt: Date;
  private _completedAt: Date | null;
  private _cancelledAt: Date | null;
  private _cancellationReason: string | null;

  private constructor(id: SignatureRequestId, props: SignatureRequestProps) {
    super(id);
    this._inspectionId = props.inspectionId;
    this._status = props.status;
    this._mode = props.mode;
    this._documentSha256 = props.documentSha256;
    this._pdfStorageKey = props.pdfStorageKey;
    this._signedPdfStorageKey = props.signedPdfStorageKey;
    this._agentProof = props.agentProof;
    this._signers = [...props.signers];
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
    this._expiresAt = props.expiresAt;
    this._completedAt = props.completedAt;
    this._cancelledAt = props.cancelledAt;
    this._cancellationReason = props.cancellationReason;
  }

  static create(
    inspectionId: InspectionId,
    pdfStorageKey: string,
    documentSha256: string,
    mode: SignatureMode,
    signers: { email: string; name: string }[],
    expiresAt: Date,
  ): SignatureRequest {
    if (!pdfStorageKey || pdfStorageKey.trim().length === 0) {
      throw new ValidationException('PDF storage key is required');
    }
    if (!documentSha256 || !/^[a-f0-9]{64}$/.test(documentSha256)) {
      throw new ValidationException('Document SHA-256 must be 64 hex characters');
    }
    if (!signers || signers.length === 0) {
      throw new ValidationException('At least one signer is required');
    }
    if (expiresAt <= new Date()) {
      throw new ValidationException('Expiration date must be in the future');
    }

    const now = new Date();
    const signerInfos: SignerInfo[] = signers.map((s) => ({
      email: s.email,
      name: s.name,
      token: uuidv4(),
      status: 'PENDING',
      proof: null,
    }));

    return new SignatureRequest(SignatureRequestId.create(), {
      inspectionId,
      status: SignatureRequestStatus.PENDING_AGENT,
      mode,
      documentSha256,
      pdfStorageKey: pdfStorageKey.trim(),
      signedPdfStorageKey: null,
      agentProof: null,
      signers: signerInfos,
      createdAt: now,
      updatedAt: now,
      expiresAt,
      completedAt: null,
      cancelledAt: null,
      cancellationReason: null,
    });
  }

  static reconstitute(
    id: SignatureRequestId,
    inspectionId: InspectionId,
    status: SignatureRequestStatus,
    mode: SignatureMode,
    documentSha256: string,
    pdfStorageKey: string,
    signedPdfStorageKey: string | null,
    agentProof: SignatureProof | null,
    signers: SignerInfo[],
    createdAt: Date,
    updatedAt: Date,
    expiresAt: Date,
    completedAt: Date | null,
    cancelledAt: Date | null,
    cancellationReason: string | null,
  ): SignatureRequest {
    return new SignatureRequest(id, {
      inspectionId,
      status,
      mode,
      documentSha256,
      pdfStorageKey,
      signedPdfStorageKey,
      agentProof,
      signers,
      createdAt,
      updatedAt,
      expiresAt,
      completedAt,
      cancelledAt,
      cancellationReason,
    });
  }

  // --- Getters ---

  get inspectionId(): InspectionId {
    return this._inspectionId;
  }

  get status(): SignatureRequestStatus {
    return this._status;
  }

  get mode(): SignatureMode {
    return this._mode;
  }

  get documentSha256(): string {
    return this._documentSha256;
  }

  get pdfStorageKey(): string {
    return this._pdfStorageKey;
  }

  get signedPdfStorageKey(): string | null {
    return this._signedPdfStorageKey;
  }

  get agentProof(): SignatureProof | null {
    return this._agentProof;
  }

  get signers(): readonly SignerInfo[] {
    return this._signers;
  }

  get createdAt(): Date {
    return new Date(this._createdAt.getTime());
  }

  get updatedAt(): Date {
    return new Date(this._updatedAt.getTime());
  }

  get expiresAt(): Date {
    return new Date(this._expiresAt.getTime());
  }

  get completedAt(): Date | null {
    return this._completedAt ? new Date(this._completedAt.getTime()) : null;
  }

  get cancelledAt(): Date | null {
    return this._cancelledAt ? new Date(this._cancelledAt.getTime()) : null;
  }

  get cancellationReason(): string | null {
    return this._cancellationReason;
  }

  // --- Domain behavior ---

  isExpired(): boolean {
    return new Date() > this._expiresAt;
  }

  canSign(): boolean {
    return (
      !this.isExpired() &&
      this._status !== SignatureRequestStatus.COMPLETED &&
      this._status !== SignatureRequestStatus.CANCELLED &&
      this._status !== SignatureRequestStatus.EXPIRED
    );
  }

  signByAgent(proof: SignatureProof): void {
    if (this._status !== SignatureRequestStatus.PENDING_AGENT) {
      throw new InvalidOperationException(
        `Cannot sign as agent: expected status PENDING_AGENT, got ${this._status}`,
      );
    }
    if (this.isExpired()) {
      throw new InvalidOperationException('Cannot sign: signature request has expired');
    }

    this._agentProof = proof;
    this._status = SignatureRequestStatus.PENDING_TENANTS;
    this._updatedAt = new Date();
  }

  signByTenant(token: string, proof: SignatureProof): void {
    if (
      this._status !== SignatureRequestStatus.PENDING_TENANTS &&
      this._status !== SignatureRequestStatus.PARTIALLY_SIGNED
    ) {
      throw new InvalidOperationException(
        `Cannot sign as tenant: expected status PENDING_TENANTS or PARTIALLY_SIGNED, got ${this._status}`,
      );
    }
    if (this.isExpired()) {
      throw new InvalidOperationException('Cannot sign: signature request has expired');
    }

    const signer = this._signers.find((s) => s.token === token);
    if (!signer) {
      throw new ValidationException(`No signer found with token ${token}`);
    }
    if (signer.status === 'SIGNED') {
      throw new InvalidOperationException(`Signer ${signer.email} has already signed`);
    }

    signer.status = 'SIGNED';
    signer.proof = proof;
    this._updatedAt = new Date();

    const allSigned = this._signers.every((s) => s.status === 'SIGNED');
    if (allSigned) {
      this._status = SignatureRequestStatus.COMPLETED;
      this._completedAt = new Date();
    } else {
      this._status = SignatureRequestStatus.PARTIALLY_SIGNED;
    }
    this._updatedAt = new Date();
  }

  setSignedPdfStorageKey(key: string): void {
    if (!key || key.trim().length === 0) {
      throw new ValidationException('Signed PDF storage key cannot be empty');
    }
    this._signedPdfStorageKey = key.trim();
    this._updatedAt = new Date();
  }

  markExpired(): void {
    if (
      this._status === SignatureRequestStatus.COMPLETED ||
      this._status === SignatureRequestStatus.CANCELLED
    ) {
      throw new InvalidOperationException(
        `Cannot mark as expired: request is already ${this._status}`,
      );
    }
    this._status = SignatureRequestStatus.EXPIRED;
    this._updatedAt = new Date();
  }

  cancel(reason?: string): void {
    if (this._status === SignatureRequestStatus.COMPLETED) {
      throw new InvalidOperationException('Cannot cancel a completed signature request');
    }
    if (this._status === SignatureRequestStatus.CANCELLED) {
      return;
    }
    this._status = SignatureRequestStatus.CANCELLED;
    this._cancelledAt = new Date();
    this._cancellationReason = reason ?? null;
    this._updatedAt = new Date();
  }

  getSignerByToken(token: string): SignerInfo | undefined {
    return this._signers.find((s) => s.token === token);
  }

  getPendingSigners(): readonly SignerInfo[] {
    return this._signers.filter((s) => s.status === 'PENDING');
  }

  getSignedSigners(): readonly SignerInfo[] {
    return this._signers.filter((s) => s.status === 'SIGNED');
  }
}
