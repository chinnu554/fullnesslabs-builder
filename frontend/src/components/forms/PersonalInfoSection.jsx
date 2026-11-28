import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { mediaService } from '../../services/media.service';
import { extractApiError } from '../../utils/formatters';
import Button from '../ui/Button';
import { Input, Textarea } from '../ui/Input';

export function PersonalInfoSection({ personalInfo, onChange }) {
  const [uploading, setUploading] = useState(false);

  const updateField = (field, value) => {
    onChange({
      ...personalInfo,
      [field]: value,
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const media = await mediaService.upload(file, 'profile');
      updateField('profileImage', media.url);
      toast.success('Profile image uploaded');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to upload image').message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border-subtle bg-bg-secondary p-4">
        {personalInfo.profileImage ? (
          <img
            src={personalInfo.profileImage}
            alt={personalInfo.name || 'Profile'}
            className="h-16 w-16 rounded-xl border border-border-subtle object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-border-subtle bg-bg-card text-xs text-text-secondary">
            Photo
          </div>
        )}
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageUpload}
                className="hidden"
              />
              <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-card px-3 text-xs font-medium text-text-primary hover:bg-zinc-800">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? 'Uploading...' : 'Upload Photo'}
              </span>
            </label>
            {personalInfo.profileImage && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => updateField('profileImage', '')}
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </Button>
            )}
          </div>
          <p className="text-xs text-text-secondary">JPEG, PNG, WEBP or GIF up to 5MB.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="pi-name"
          label="Full Name"
          placeholder="Eswar Rao"
          value={personalInfo.name || ''}
          onChange={(e) => updateField('name', e.target.value)}
        />
        <Input
          id="pi-occupation"
          label="Professional Title"
          placeholder="Full-Stack Engineer"
          value={personalInfo.occupation || ''}
          onChange={(e) => updateField('occupation', e.target.value)}
        />
      </div>

      <Textarea
        id="pi-bio"
        label="About Me"
        placeholder="Write a concise summary about your background, focus areas, and impact..."
        rows={4}
        value={personalInfo.bio || ''}
        onChange={(e) => updateField('bio', e.target.value)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="pi-location"
          label="Location"
          placeholder="Hyderabad, India"
          value={personalInfo.location || ''}
          onChange={(e) => updateField('location', e.target.value)}
        />
        <Input
          id="pi-email"
          label="Public Contact Email"
          type="email"
          placeholder="eswar@example.com"
          value={personalInfo.email || ''}
          onChange={(e) => updateField('email', e.target.value)}
        />
      </div>

      <Input
        id="pi-image-url"
        label="Or Profile Image URL"
        placeholder="https://..."
        value={personalInfo.profileImage || ''}
        onChange={(e) => updateField('profileImage', e.target.value)}
      />
    </div>
  );
}

export default PersonalInfoSection;
