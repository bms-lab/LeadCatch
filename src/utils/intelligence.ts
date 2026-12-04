import type { Lead, Quote } from '../types';
import { isOverdue, isDueToday } from './formatters';

export type SalesAction = { leadId: string; reason: string; action: 'followup' | 'quote'; priority: number; estimatedValue: number };

/** Rule-based baseline, not a trained model or a conversion probability. */
export function recommendSalesActions(leads: Lead[], quotes: Quote[]): SalesAction[] {
  const actions: SalesAction[] = [];
  for (const lead of leads) {
    if (lead.status === 'won' || lead.status === 'lost') continue;
    const value = Number.isFinite(lead.estimatedValue) ? Math.max(0, lead.estimatedValue) : 0;
    if (isOverdue(lead.nextFollowUpDate) || isDueToday(lead.nextFollowUpDate)) {
      actions.push({leadId:lead.id, reason:'Scheduled follow-up is due', action:'followup', priority:isOverdue(lead.nextFollowUpDate)?3:2, estimatedValue:value});
    } else if (lead.status === 'new') {
      actions.push({leadId:lead.id, reason:'New inquiry needs first contact', action:'followup', priority:2, estimatedValue:value});
    } else if (!quotes.some(q => q.leadId === lead.id) && lead.status !== 'quote_sent') {
      actions.push({leadId:lead.id, reason:'No linked quote exists', action:'quote', priority:1, estimatedValue:value});
    }
  }
  return actions.sort((a,b)=>b.priority-a.priority || b.estimatedValue-a.estimatedValue || a.leadId.localeCompare(b.leadId));
}
