import { describe, expect, it } from 'vitest';
import { modelOf, stockFor, stockNote } from './demand';
import { openLeads } from './insights';
import { leads, messages, vehicles } from './mockData';
import { carMoney } from './profit';
import { decisions, followUpText, quietLead } from './round';

describe('the daily round', () => {
  it('has one decision of each kind at least, and never repeats one', () => {
    expect(new Set(decisions.map(d => d.kind))).toEqual(new Set(['reply', 'lead', 'car', 'buy', 'ad']));
    expect(new Set(decisions.map(d => d.id)).size).toBe(decisions.length);
  });

  it('does not invite any customer to see a car that is not for sale', () => {
    const missing = openLeads.filter(l => !stockFor(l).available);
    expect(missing.length).toBeGreaterThan(0);
    for (const lead of missing) {
      const { alternative } = stockFor(lead);
      expect(followUpText(lead)).toContain(`I do not have a ${lead.vehicleInterest}`);
      expect(followUpText(lead)).toContain(modelOf(alternative!));
      expect(quietLead(lead).detail).toContain('none for sale');
    }
  });

  it('says how many cars there are for the rest', () => {
    for (const lead of openLeads.filter(l => stockFor(l).available)) {
      expect(quietLead(lead).detail).toContain(`You have ${stockFor(lead).available} for sale`);
      expect(followUpText(lead)).not.toBe('');
    }
  });

  it('counts the cars of the model named in the message it quotes', () => {
    const reply = decisions.find(d => d.kind === 'reply')!;
    expect(reply.detail).toContain(reply.lead!.vehicleInterest);
    expect(reply.detail).toContain(stockNote(reply.lead!));
    for (const m of messages) {
      const model = m.subject.match(/20\d\d .*?(?= still|$)/)?.[0];
      if (model) expect(model).toBe(leads.find(l => l.id === m.leadId)!.vehicleInterest);
    }
  });

  it('gives the same advice about a car as the Profit tab', () => {
    const decision = decisions.find(d => d.id.startsWith('move-'))!;
    const car = vehicles.find(v => `move-${v.id}` === decision.id)!;
    const { action, loweredPrice } = carMoney(car);
    expect(action).not.toBe('keep');
    expect(decision.main.label).toContain(action === 'auction' ? 'auction' : `Lower to $${loweredPrice.toLocaleString('en-US')}`);
  });
});
