import { StoredInquiry, InquiryStats } from '../types/backend';
import { InquiryFormData } from '../../src/types';

class InquiryStore {
  private inquiries: StoredInquiry[] = [];

  public add(
    formData: InquiryFormData,
    metadata?: { clientIp?: string; userAgent?: string }
  ): StoredInquiry {
    const id = `INQ-MANYA-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
    const newInquiry: StoredInquiry = {
      ...formData,
      id,
      createdAt: new Date().toISOString(),
      status: 'new',
      clientIp: metadata?.clientIp,
      userAgent: metadata?.userAgent
    };

    this.inquiries.unshift(newInquiry);
    if (this.inquiries.length > 100) {
      this.inquiries = this.inquiries.slice(0, 100);
    }

    return newInquiry;
  }

  public getAll(): StoredInquiry[] {
    return [...this.inquiries];
  }

  public getStats(): InquiryStats {
    const byService: Record<string, number> = {};
    for (const inq of this.inquiries) {
      const s = inq.serviceRequired || 'Other';
      byService[s] = (byService[s] || 0) + 1;
    }

    return {
      total: this.inquiries.length,
      recentCount: this.inquiries.filter((i) => {
        const diffHours = (Date.now() - new Date(i.createdAt).getTime()) / (1000 * 3600);
        return diffHours <= 48;
      }).length,
      byService
    };
  }
}

export const inquiryStore = new InquiryStore();
