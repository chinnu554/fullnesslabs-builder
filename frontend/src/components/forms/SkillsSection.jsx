import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Button from '../ui/Button';
import { Input } from '../ui/Input';

export function SkillsSection({ skills = [], onChange }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Frontend');

  const addSkill = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onChange([...skills, { name: trimmed, category: category.trim() || 'General' }]);
    setName('');
  };

  const updateSkill = (index, field, value) => {
    const next = skills.map((item, idx) => (idx === index ? { ...item, [field]: value } : item));
    onChange(next);
  };

  const removeSkill = (index) => {
    onChange(skills.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-5">
      <form onSubmit={addSkill} className="grid gap-3 rounded-xl border border-border-subtle bg-bg-secondary p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Input
          id="new-skill-name"
          label="Skill Name"
          placeholder="React"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          id="new-skill-category"
          label="Category"
          placeholder="Frontend"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <Button type="submit" size="md">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </form>

      {skills.length === 0 ? (
        <p className="text-sm text-text-secondary">No skills added yet. Add skills grouped by category above.</p>
      ) : (
        <div className="space-y-2.5">
          {skills.map((skill, idx) => (
            <div
              key={idx}
              className="grid items-center gap-2 rounded-lg border border-border-subtle bg-bg-secondary p-2.5 sm:grid-cols-[1fr_1fr_auto]"
            >
              <input
                type="text"
                aria-label="Skill name"
                value={skill.name}
                onChange={(e) => updateSkill(idx, 'name', e.target.value)}
                className="rounded-md border border-border-subtle bg-bg-card px-3 py-1.5 text-sm text-text-primary focus:border-accent-primary focus:outline-none"
              />
              <input
                type="text"
                aria-label="Skill category"
                value={skill.category}
                onChange={(e) => updateSkill(idx, 'category', e.target.value)}
                className="rounded-md border border-border-subtle bg-bg-card px-3 py-1.5 text-sm text-text-secondary focus:border-accent-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => removeSkill(idx)}
                aria-label="Remove skill"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-text-secondary hover:bg-status-error/15 hover:text-status-error"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SkillsSection;
