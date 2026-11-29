import { createServerClient } from './supabase/server';
import { sendAdminLeadNotification } from './email';

export interface LeadData {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  budget: string;
  message?: string;
  source?: string;
}

export class LeadAutomation {
  /**
   * Orchestrates the entire workflow when a new lead is created.
   */
  static async handleNewLead(leadId: string, data: LeadData) {
    console.log(`[Automation] Triggering workflow for new lead: ${leadId}`);

    // 1. Log Activity
    await this.logActivity(
      leadId, 
      'pending', 
      'pending', 
      'Lead captured via Website form. Automation workflow triggered.'
    );

    // 2. Notify Admins
    await this.notifyAdmins(data);

    // 3. Prospect confirmation email is dispatched via /api/send-booking-email upon submission
    // 4. Future Architecture: Lead Assignment & Follow-Up
    await this.assignLead(leadId);
    await this.scheduleFollowUp(leadId);
  }

  /**
   * Logs an activity to the consultation_status_history table.
   */
  private static async logActivity(leadId: string, oldStatus: string, newStatus: string, notes: string) {
    const supabase = createServerClient();
    const { error } = await supabase
      .from('consultation_status_history')
      .insert({
        consultation_id: leadId,
        old_status: oldStatus,
        new_status: newStatus,
        notes: notes
      } as any);

    if (error) {
      console.error(`[Automation Error] Failed to log activity for lead ${leadId}:`, error.message);
    }
  }

  /**
   * Dispatches the internal admin notification via Gmail SMTP.
   */
  private static async notifyAdmins(data: LeadData) {
    try {
      const result = await sendAdminLeadNotification({
        name: data.name,
        email: data.email,
        phone: data.phone,
        budget: data.budget,
        projectType: data.projectType,
        message: data.message || '',
      });
      if (!result.success) {
        console.error('[Automation Error] Admin notification email failed:', result.error);
      }
    } catch (err) {
      console.error('[Automation Exception] Failed to dispatch admin notification:', err);
    }
  }

  /**
   * Placeholder: Assigns the lead to a team member.
   */
  private static async assignLead(leadId: string) {
    console.log(`[Automation Architecture] Routing lead ${leadId} to default Admin...`);
    // Future implementation: Query admins, apply round-robin, update `assigned_to` field.
  }

  /**
   * Placeholder: Schedules a follow-up reminder.
   */
  private static async scheduleFollowUp(leadId: string) {
    console.log(`[Automation Architecture] Scheduling 24hr follow-up reminder for lead ${leadId}...`);
    // Future implementation: We log a future-dated task or reminder in the CRM.
    await this.logActivity(
      leadId,
      'pending',
      'pending',
      '[SYSTEM TASK] Automated Follow-up Reminder: Contact this lead within 24 hours.'
    );
  }
}
