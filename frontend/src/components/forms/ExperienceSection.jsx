import { Plus, Trash2 } from 'lucide-react';
import Button from '../ui/Button';
import { Input, Textarea } from '../ui/Input';

const EMPTY_EXP = {
  company: '',
  jobTitle: '',
  employmentType: 'Full-time',
  startDate: '',
  endDate: '',
  description: '',
};

export function ExperienceSection({ experience = [], onChange }) {
  const addEntry = () => {
    onChange([...experience, { ...EMPTY_EXP }]);
  };

  const updateEntry = (index, field, value) => {
    onChange(experience.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)));
  };

  const removeEntry = (index) => {
    onChange(experience.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-text-secondary">Highlight roles, internships, and leadership experience.</p>
        <Button size="sm" variant="secondary" onClick={addEntry}>
          <Plus className="h-4 w-4" />
          Add Experience
        </Button>
      </div>

      {experience.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-subtle p-6 text-center text-sm text-text-secondary">
          No experience entries yet.
        </p>
      ) : (
        <div className="space-y-4">
          {experience.map((exp, idx) => (
            <div key={idx} className="space-y-3 rounded-xl border border-border-subtle bg-bg-secondary p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Role #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeEntry(idx)}
                  aria-label="Remove experience entry"
                  className="text-xs text-status-error hover:underline"
                >
                  <span className="inline-flex items-center gap-1">
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </span>
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Company"
                  placeholder="Fullness Labs"
                  value={exp.company}
                  onChange={(e) => updateEntry(idx, 'company', e.target.value)}
                />
                <Input
                  label="Job Title"
                  placeholder="Senior Engineer"
                  value={exp.jobTitle}
                  onChange={(e) => updateEntry(idx, 'jobTitle', e.target.value)}
                />
                <Input
                  label="Employment Type"
                  placeholder="Full-time"
                  value={exp.employmentType}
                  onChange={(e) => updateEntry(idx, 'employmentType', e.target.value)}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    label="Start Date"
                    placeholder="Jan 2023"
                    value={exp.startDate}
                    onChange={(e) => updateEntry(idx, 'startDate', e.target.value)}
                  />
                  <Input
                    label="End Date"
                    placeholder="Present"
                    value={exp.endDate}
                    onChange={(e) => updateEntry(idx, 'endDate', e.target.value)}
                  />
                </div>
              </div>
              <Textarea
                label="Description"
                rows={3}
                placeholder="Key deliverables, metrics, and architecture highlights..."
                value={exp.description}
                onChange={(e) => updateEntry(idx, 'description', e.target.value)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ExperienceSection;
