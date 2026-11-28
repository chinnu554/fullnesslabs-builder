import { Input, Textarea } from '../ui/Input';

export function SocialLinksSection({ socialLinks, onChange }) {
  const updateField = (field, value) => {
    onChange({
      ...socialLinks,
      [field]: value,
    });
  };

  return (
    <div className="space-y-4">
      <Input
        id="sl-github"
        label="GitHub"
        placeholder="https://github.com/username"
        value={socialLinks.github || ''}
        onChange={(e) => updateField('github', e.target.value)}
      />
      <Input
        id="sl-linkedin"
        label="LinkedIn"
        placeholder="https://linkedin.com/in/username"
        value={socialLinks.linkedin || ''}
        onChange={(e) => updateField('linkedin', e.target.value)}
      />
      <Input
        id="sl-twitter"
        label="Twitter / X"
        placeholder="https://x.com/username"
        value={socialLinks.twitter || ''}
        onChange={(e) => updateField('twitter', e.target.value)}
      />
      <Input
        id="sl-instagram"
        label="Instagram"
        placeholder="https://instagram.com/username"
        value={socialLinks.instagram || ''}
        onChange={(e) => updateField('instagram', e.target.value)}
      />
      <Input
        id="sl-website"
        label="Personal Website"
        placeholder="https://example.com"
        value={socialLinks.website || ''}
        onChange={(e) => updateField('website', e.target.value)}
      />
    </div>
  );
}

export function SeoSection({ seo, onChange }) {
  const updateField = (field, value) => {
    onChange({
      ...seo,
      [field]: value,
    });
  };

  return (
    <div className="space-y-4">
      <Input
        id="seo-title"
        label="SEO Page Title"
        placeholder="Eswar Rao — Full-Stack Systems Engineer"
        hint="Recommended under 60 characters."
        value={seo.title || ''}
        onChange={(e) => updateField('title', e.target.value)}
      />
      <Textarea
        id="seo-description"
        label="Meta Description"
        rows={3}
        placeholder="Portfolio, selected engineering projects, and experience of Eswar Rao."
        hint="Recommended 120–160 characters for search previews."
        value={seo.description || ''}
        onChange={(e) => updateField('description', e.target.value)}
      />
    </div>
  );
}
