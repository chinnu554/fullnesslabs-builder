import { Plus, Trash2 } from 'lucide-react';
import Button from '../ui/Button';
import { Input, Textarea } from '../ui/Input';

const EMPTY_EDU = {
  institution: '',
  degree: '',
  fieldOfStudy: '',
  startYear: '',
  endYear: '',
  description: '',
};

export function EducationSection({ education = [], onChange }) {
  const addEntry = () => {
    onChange([...education, { ...EMPTY_EDU }]);
  };

  const updateEntry = (index, field, value) => {
    onChange(education.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)));
  };

  const removeEntry = (index) => {
    onChange(education.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-text-secondary">Add degrees, bootcamps, or certifications.</p>
        <Button size="sm" variant="secondary" onClick={addEntry}>
          <Plus className="h-4 w-4" />
          Add Education
        </Button>
      </div>

      {education.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-subtle p-6 text-center text-sm text-text-secondary">
          No education entries yet.
        </p>
      ) : (
        <div className="space-y-4">
          {education.map((edu, idx) => (
            <div key={idx} className="space-y-3 rounded-xl border border-border-subtle bg-bg-secondary p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Entry #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeEntry(idx)}
                  aria-label="Remove education entry"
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
                  label="Institution"
                  placeholder="IIT Hyderabad"
                  value={edu.institution}
                  onChange={(e) => updateEntry(idx, 'institution', e.target.value)}
                />
                <Input
                  label="Degree"
                  placeholder="B.Tech"
                  value={edu.degree}
                  onChange={(e) => updateEntry(idx, 'degree', e.target.value)}
                />
                <Input
                  label="Field of Study"
                  placeholder="Computer Science"
                  value={edu.fieldOfStudy}
                  onChange={(e) => updateEntry(idx, 'fieldOfStudy', e.target.value)}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    label="Start Year"
                    placeholder="2018"
                    value={edu.startYear}
                    onChange={(e) => updateEntry(idx, 'startYear', e.target.value)}
                  />
                  <Input
                    label="End Year"
                    placeholder="2022"
                    value={edu.endYear}
                    onChange={(e) => updateEntry(idx, 'endYear', e.target.value)}
                  />
                </div>
              </div>
              <Textarea
                label="Description"
                rows={2}
                placeholder="Coursework, honors, or societies..."
                value={edu.description}
                onChange={(e) => updateEntry(idx, 'description', e.target.value)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EducationSection;
