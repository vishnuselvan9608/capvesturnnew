export interface KYCDocument {
  id: string;
  user_id: string;
  document_type: string;
  document_url: string;
  status: 'pending' | 'submitted' | 'verified' | 'rejected';
  submitted_at?: string;
  verified_at?: string;
  rejection_reason?: string;
}

export interface KYCVerification {
  id: string;
  user_id: string;
  status: 'pending' | 'in_review' | 'verified' | 'rejected';
  pan_verified: boolean;
  aadhaar_verified: boolean;
  bank_verified: boolean;
  selfie_verified: boolean;
  verified_by?: string;
  verified_at?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export const kycService = {
  async getKYCStatus(userId: string): Promise<KYCVerification | null> {
    const res = await fetch(`/api/kyc/${userId}`);
    if (!res.ok) throw new Error('Failed to fetch KYC status');
    return res.json();
  },

  async updateKYCStatus(
    userId: string,
    updates: Partial<KYCVerification>
  ): Promise<void> {
    const res = await fetch(`/api/kyc/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...updates, updated_at: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error('Failed to update KYC status');
  },

  async uploadDocument(
    userId: string,
    documentType: string,
    file: File
  ): Promise<string> {
    const formData = new FormData();
    formData.append('userId', userId);
    formData.append('documentType', documentType);
    formData.append('file', file);

    const res = await fetch(`/api/kyc/documents`, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) throw new Error('Failed to upload document');
    const data = await res.json();
    return data.document_url; // backend should return public URL
  },

  async getDocuments(userId: string): Promise<KYCDocument[]> {
    const res = await fetch(`/api/kyc/documents/${userId}`);
    if (!res.ok) throw new Error('Failed to fetch documents');
    return res.json();
  },

  async verifyPAN(userId: string, panNumber: string): Promise<boolean> {
    const res = await fetch(`/api/kyc/verify-pan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, panNumber }),
    });
    if (!res.ok) throw new Error('Failed to verify PAN');
    return true;
  },
};
