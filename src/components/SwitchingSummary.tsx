import { projectSwitchingCost } from '../app/baseline.ts';
import { formatMoney } from '../domain/exact.ts';
import type { RecommendationResult } from '../domain/types.ts';

const percentFormat = new Intl.NumberFormat('el-GR', { style: 'percent', maximumFractionDigits: 1 });

export default function SwitchingSummary({ result }: { result: RecommendationResult }) {
  const projection = projectSwitchingCost(result);
  if (!projection) return result.normalized_scenario?.purpose === 'EXISTING_SUPPLY'
    ? <p className="inline-note">Για εκτίμηση εξοικονόμησης χρειάζονται συγκρίσιμες χρεώσεις για το σημερινό πρόγραμμα και την πρόταση.</p>
    : null;

  const { current, candidate, monthlyDifference, annualDifference, percentage, variable } = projection;
  const scale = Math.max(current.annual, candidate.annual, 1);
  const direction = monthlyDifference > 0 ? 'Εκτιμώμενη εξοικονόμηση' : 'Εκτιμώμενη επιπλέον χρέωση';
  return <section className="switching-summary" aria-labelledby="switching-title">
    <h2 id="switching-title">Κόστος αν αλλάξεις πρόγραμμα</h2>
    <div className="switching-impact" data-testid="switching-impact" data-annual-difference={annualDifference}>
      {monthlyDifference === 0 ? <strong>Ίδια εκτιμώμενη χρέωση</strong> : <>
        <span>{direction}</span>
        <strong>{formatMoney(Math.abs(annualDifference))} <small>/ έτος</small></strong>
        <span>{formatMoney(Math.abs(monthlyDifference))} / 30 ημέρες{percentage !== null && ` · ${percentFormat.format(Math.abs(percentage))}`}</span>
      </>}
    </div>
    <figure className="switching-chart">
      <figcaption>Ενδεικτική ετήσια χρέωση ενέργειας και παγίου</figcaption>
      {[{ ...current, label: 'Σημερινό demo', featured: false }, { ...candidate, label: 'Πρόταση', featured: true }].map(plan => (
        <div className={plan.featured ? 'switching-bar featured' : 'switching-bar'} key={plan.label}>
          <div className="switching-bar-label"><span><strong>{plan.label}</strong> · {plan.name}</span><strong>{formatMoney(plan.annual)}</strong></div>
          <div className="switching-bar-track" aria-hidden="true"><div style={{ width: `${100 * plan.annual / scale}%` }} /></div>
          <span className="field-help">{formatMoney(plan.monthly)} / 30 ημέρες</span>
        </div>
      ))}
    </figure>
    <p className="field-help">12 περίοδοι των 30 ημερών, με ίδια κατανάλωση και τιμές demo. Χωρίς ΦΠΑ, λοιπές χρεώσεις και τέλος αποχώρησης.{variable && ' Η μεταβλητή τιμή είναι στιγμιότυπο.'} Η προβολή είναι ενδεικτική.</p>
  </section>;
}
